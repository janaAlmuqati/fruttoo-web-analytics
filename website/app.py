"""
Früttö - محل العصيرات الطازجة
تطبيق ويب مبني بـ Flask مع قاعدة بيانات SQLite
يدعم: سلة مشتريات، نموذج طلب، لوحة تحكم أدمن، Google Analytics
جاهز للنشر على PythonAnywhere

الصفحات:
- الرئيسية (index)
- المنيو (menu)
- من نحن (about) - بدون قسم فريق عمل
- التواصل والطلب (contact)
- لوحة تحكم الأدمن (admin)
"""

# ===== استيراد المكتبات المطلوبة =====
from flask import Flask, render_template, request, jsonify, session, redirect, url_for
import sqlite3
import os

# ===== إعداد التطبيق =====
app = Flask(__name__,
    static_folder='static',    # مجلد الملفات الثابتة (CSS, JS, صور)
    template_folder='templates' # مجلد القوالب (HTML)
)
app.secret_key = os.environ.get('SECRET_KEY', os.urandom(24))  # مفتاح التشفير للجلسات - يُقرأ من متغيرات البيئة
app.config['TEMPLATES_AUTO_RELOAD'] = True     # إعادة تحميل القوالب تلقائياً عند التعديل
app.config['SEND_FILE_MAX_AGE_DEFAULT'] = 0    # تعطيل كاش الملفات الثابتة عشان التحديثات تظهر مباشرة

# ===== إعدادات قاعدة البيانات والأدمن =====
DATABASE = 'juice_shop.db'       # ملف قاعدة البيانات SQLite
ADMIN_PASSWORD = os.environ.get('ADMIN_PASSWORD')  # كلمة مرور الأدمن - تُقرأ من متغيرات البيئة (لا تُكتب في الكود)
GA_MEASUREMENT_ID = os.environ.get('GA_MEASUREMENT_ID', '')  # معرّف Google Analytics (اختياري)


@app.context_processor
def inject_ga_id():
    """تمرير معرّف Google Analytics لكل القوالب"""
    return {'ga_measurement_id': GA_MEASUREMENT_ID}


# ===== قائمة المنتجات (المنيو) =====
# كل منتج يحتوي على: اسم، وصف، سعر، صورة، تصنيف، شائع
JUICES = [
    {
        'id': 1,
        'name': 'عصير برتقال طازج',
        'desc': 'برتقال طازج 100% مع الثلج',
        'price': 12,
        'image': 'orange-juice.jpg',
        'category': 'عصيرات طازجة',
        'popular': True,
        'calories': 110,
        'size': '400ml'
    },
    {
        'id': 2,
        'name': 'عصير ليمون بالنعناع',
        'desc': 'ليمون طازج مع نعناع وثلج مجروش',
        'price': 10,
        'image': 'lemon-mint.jpg',
        'category': 'عصيرات طازجة',
        'popular': True
    },
    {
        'id': 3,
        'name': 'عصير مانجو',
        'desc': 'مانجو ناضجة مهروسة مع حليب',
        'price': 15,
        'image': 'mango-juice.jpg',
        'category': 'عصيرات طازجة',
        'popular': True
    },
    {
        'id': 4,
        'name': 'عصير تفاح أخضر',
        'desc': 'تفاح أخضر طازج مع زنجبيل',
        'price': 14,
        'image': 'apple-juice.webp',
        'category': 'عصيرات طازجة',
        'popular': False
    },
    {
        'id': 5,
        'name': 'عصير رمان',
        'desc': 'رمان طازج 100% بلا سكر مضاف',
        'price': 16,
        'image': 'pomegranate-juice.jpg',
        'category': 'عصيرات طازجة',
        'popular': False
    },
    {
        'id': 6,
        'name': 'عصير جريب فروت',
        'desc': 'جريب فروت وردي منعش ومحرق للدهون',
        'price': 13,
        'image': 'grapefruit-juice.jpg',
        'category': 'عصيرات طازجة',
        'popular': False
    },
    {
        'id': 7,
        'name': 'عصير أناناس',
        'desc': 'أناناس طازج بلمسة جوز الهند',
        'price': 14,
        'image': 'pineapple-juice.jpg',
        'category': 'عصيرات طازجة',
        'popular': False
    },
    {
        'id': 8,
        'name': 'عصير جوافة',
        'desc': 'جوافة طازجة بالحليب والقشطة',
        'price': 13,
        'image': 'guava-juice.webp',
        'category': 'عصيرات طازجة',
        'popular': True
    },
    {
        'id': 9,
        'name': 'سموذي أفوكادو',
        'desc': 'أفوكادو طازج مع موز وحليب',
        'price': 18,
        'image': 'avocado-smoothie.jpg',
        'category': 'سموذي',
        'popular': True
    },
    {
        'id': 10,
        'name': 'سموذي توت مشكل',
        'desc': 'فراولة وتوت أزرق مع زبادي',
        'price': 17,
        'image': 'mixed-smoothie.jpg',
        'category': 'سموذي',
        'popular': False
    },
    {
        'id': 11,
        'name': 'عصير توت',
        'desc': 'توت طازج بالليمون والثلج',
        'price': 15,
        'image': 'berry-juice.jpg',
        'category': 'عصيرات طازجة',
        'popular': False
    },
    {
        'id': 12,
        'name': 'سموذي أخضر',
        'desc': 'سبانخ وتفاح وكرفس مع ليمون',
        'price': 16,
        'image': 'green-juice.jpg',
        'category': 'سموذي',
        'popular': False
    },
    {
        'id': 13,
        'name': 'ميلك شيك فانيلا',
        'desc': 'حليب مثلج مع آيس كريم فانيلا',
        'price': 15,
        'image': 'milkshake.jpg',
        'category': 'مشروبات خاصة',
        'popular': False
    },
    {
        'id': 14,
        'name': 'موهيتو',
        'desc': 'ليمون مع نعناع وسبرايت وثلج',
        'price': 14,
        'image': 'mojito.jpg',
        'category': 'مشروبات خاصة',
        'popular': True
    },
    {
        'id': 15,
        'name': 'عصير كرفس',
        'desc': 'كرفس طازج مع تفاح أخضر',
        'price': 12,
        'image': 'celery-juice.jpg',
        'category': 'عصيرات صحية',
        'popular': False
    }
]


def get_db():
    """الاتصال بقاعدة البيانات - يُستخدم في كل عملية"""
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row  # للوصول للبيانات بالأسماء بدل الأرقام
    return conn


def init_db():
    """إنشاء جداول قاعدة البيانات إذا ما كانت موجودة"""
    conn = get_db()
    c = conn.cursor()

    # جدول الطلبات - يخزن بيانات كل طلب من العملاء
    c.execute('''
        CREATE TABLE IF NOT EXISTS orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            phone TEXT NOT NULL,
            email TEXT NOT NULL,
            city TEXT,
            address TEXT,
            items TEXT NOT NULL,
            total REAL NOT NULL,
            notes TEXT,
            status TEXT DEFAULT 'جديد',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')

    # جدول زيارات الصفحات - لتتبع الزيارات مع Google Analytics
    c.execute('''
        CREATE TABLE IF NOT EXISTS page_visits (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            page_name TEXT NOT NULL,
            visitor_ip TEXT,
            visited_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')

    # جدول رسائل التواصل - يخزن رسائل العملاء
    c.execute('''
        CREATE TABLE IF NOT EXISTS messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL,
            subject TEXT,
            message TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')

    conn.commit()
    conn.close()
    print("قاعدة البيانات جاهزة!")


# =============================================
# ===== مسارات الصفحات الرئيسية =====
# =============================================

@app.route('/')
def home():
    """الصفحة الرئيسية - تعرض هيرو والمنتجات الأكثر طلباً"""
    popular_juices = [j for j in JUICES if j['popular']]  # فلترة المنتجات الشائعة
    return render_template('index.html', popular_juices=popular_juices)


@app.route('/menu')
def menu():
    """صفحة المنيو - تعرض كل العصيرات مصنفة"""
    # استخراج التصنيفات الفريدة من قائمة المنتجات
    categories = list(set(j['category'] for j in JUICES))
    return render_template('menu.html', juices=JUICES, categories=categories)


@app.route('/about')
def about():
    """صفحة من نحن - معلومات عن المحل بدون قسم فريق عمل"""
    return render_template('about.html')


@app.route('/contact')
def contact():
    """صفحة التواصل - نموذج إرسال رسالة"""
    return render_template('contact.html')


@app.route('/checkout')
def checkout():
    """صفحة إتمام الطلب - نموذج بيانات العميل مع ملخص السلة"""
    return render_template('checkout.html')


# =============================================
# ===== لوحة تحكم الأدمن =====
# =============================================

@app.route('/admin')
def admin():
    """لوحة تحكم الأدمن - تتطلب تسجيل دخول"""
    # التحقق من جلسة الأدمن
    is_admin = session.get('is_admin', False)
    if not is_admin:
        return render_template('admin.html', is_admin=False)

    # جلب إحصائيات وبيانات من قاعدة البيانات
    conn = get_db()
    c = conn.cursor()

    # كل الطلبات مرتبة من الأحدث للأقدم
    orders = c.execute('SELECT * FROM orders ORDER BY created_at DESC').fetchall()
    # عدد الطلبات الكلي
    total_orders = c.execute('SELECT COUNT(*) FROM orders').fetchone()[0]
    # عدد الزيارات الكلي
    total_visits = c.execute('SELECT COUNT(*) FROM page_visits').fetchone()[0]
    # إجمالي المبيعات
    total_sales = c.execute('SELECT COALESCE(SUM(total), 0) FROM orders').fetchone()[0]
    # رسائل التواصل
    messages = c.execute('SELECT * FROM messages ORDER BY created_at DESC').fetchall()

    conn.close()

    return render_template('admin.html',
        is_admin=True,
        orders=orders,
        total_orders=total_orders,
        total_visits=total_visits,
        total_sales=total_sales,
        messages=messages
    )


# =============================================
# ===== واجهات API =====
# =============================================

@app.route('/track-visit', methods=['POST'])
def track_visit():
    """تسجيل زيارة صفحة - يُستخدم لتتبع الزيارات مع Google Analytics"""
    data = request.get_json()
    conn = get_db()
    conn.execute('INSERT INTO page_visits (page_name, visitor_ip) VALUES (?, ?)',
        (data.get('page', 'unknown'), request.remote_addr))
    conn.commit()
    conn.close()
    return jsonify({'status': 'ok'})


@app.route('/submit-order', methods=['POST'])
def submit_order():
    """استقبال طلب جديد - يتضمن تحقق من جانب الخادم (server-side validation)"""
    # دعم JSON وبيانات النموذج العادية
    if request.is_json:
        data = request.get_json()
    else:
        data = request.form

    name = data.get('name', '').strip()
    phone = data.get('phone', '').strip()
    email = data.get('email', '').strip()
    city = data.get('city', '').strip()
    address = data.get('address', '').strip()
    items = data.get('items', '')
    total = data.get('total', 0)
    notes = data.get('notes', '').strip()

    # ===== تحقق من جانب الخادم (server-side validation) =====
    # التحقق من الاسم - لازم 3 أحرف على الأقل
    if not name or len(name) < 3:
        return jsonify({'success': False, 'error': 'الاسم مطلوب (3 أحرف على الأقل)'})

    # التحقق من رقم الجوال - لازم يبدأ بـ 05 ويتكون من 10 أرقام
    if not phone or not phone.startswith('05') or len(phone) != 10 or not phone.isdigit():
        return jsonify({'success': False, 'error': 'رقم الجوال لازم يبدأ بـ 05 ويتكون من 10 أرقام'})

    # التحقق من الإيميل - لازم يحتوي على @ ونقطة
    if not email or '@' not in email or '.' not in email:
        return jsonify({'success': False, 'error': 'الإيميل غير صحيح'})

    # التحقق من وجود عناصر في الطلب
    if not items:
        return jsonify({'success': False, 'error': 'سلة الطلب فارغة'})

    # التحقق من المبلغ
    try:
        total = float(total)
        if total <= 0:
            return jsonify({'success': False, 'error': 'المبلغ غير صحيح'})
    except (ValueError, TypeError):
        return jsonify({'success': False, 'error': 'المبلغ غير صحيح'})

    # حفظ الطلب في قاعدة البيانات
    try:
        conn = get_db()
        conn.execute(
            'INSERT INTO orders (name, phone, email, city, address, items, total, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            (name, phone, email, city, address, items, total, notes)
        )
        conn.commit()
        conn.close()
        print(f"طلب جديد من {name} - المبلغ: {total} ريال")
        return jsonify({'success': True, 'message': 'تم إرسال طلبك بنجاح!'})
    except Exception as e:
        print(f"خطأ في حفظ الطلب: {e}")
        return jsonify({'success': False, 'error': 'حدث خطأ، حاول مرة ثانية'})


@app.route('/submit-message', methods=['POST'])
def submit_message():
    """استقبال رسالة تواصل جديدة مع تحقق من جانب الخادم"""
    if request.is_json:
        data = request.get_json()
    else:
        data = request.form

    name = data.get('name', '').strip()
    email = data.get('email', '').strip()
    subject = data.get('subject', '').strip()
    message = data.get('message', '').strip()

    # تحقق من جانب الخادم
    if not name or len(name) < 3:
        return jsonify({'success': False, 'error': 'الاسم مطلوب'})
    if not email or '@' not in email:
        return jsonify({'success': False, 'error': 'الإيميل غير صحيح'})
    if not message or len(message) < 10:
        return jsonify({'success': False, 'error': 'الرسالة لازم تكون 10 أحرف على الأقل'})

    try:
        conn = get_db()
        conn.execute('INSERT INTO messages (name, email, subject, message) VALUES (?, ?, ?, ?)',
            (name, email, subject, message))
        conn.commit()
        conn.close()
        print(f"رسالة جديدة من {name}")
        return jsonify({'success': True, 'message': 'تم إرسال رسالتك بنجاح!'})
    except Exception as e:
        print(f"خطأ في حفظ الرسالة: {e}")
        return jsonify({'success': False, 'error': 'حدث خطأ، حاول مرة ثانية'})


# ===== واجهات الأدمن =====

@app.route('/admin-login', methods=['POST'])
def admin_login():
    """تسجيل دخول الأدمن - يتحقق من كلمة المرور"""
    data = request.get_json()
    password = data.get('password', '')

    if ADMIN_PASSWORD and password == ADMIN_PASSWORD:
        session['is_admin'] = True  # حفظ حالة الدخول في الجلسة
        return jsonify({'success': True})
    return jsonify({'success': False, 'error': 'كلمة المرور غير صحيحة'})


@app.route('/admin-logout')
def admin_logout():
    """تسجيل خروج الأدمن - مسح الجلسة"""
    session.pop('is_admin', None)
    return redirect(url_for('admin'))


@app.route('/delete-order/<int:order_id>', methods=['POST'])
def delete_order(order_id):
    """حذف طلب من قاعدة البيانات - للأدمن فقط"""
    # التحقق من صلاحيات الأدمن
    if not session.get('is_admin'):
        return jsonify({'success': False, 'error': 'غير مصرح'}), 403

    conn = get_db()
    conn.execute('DELETE FROM orders WHERE id = ?', (order_id,))
    conn.commit()
    conn.close()
    return redirect(url_for('admin'))


@app.route('/update-order-status/<int:order_id>', methods=['POST'])
def update_order_status(order_id):
    """تحديث حالة الطلب - للأدمن فقط"""
    if not session.get('is_admin'):
        return jsonify({'success': False, 'error': 'غير مصرح'}), 403

    data = request.get_json()
    new_status = data.get('status', 'جديد')

    conn = get_db()
    conn.execute('UPDATE orders SET status = ? WHERE id = ?', (new_status, order_id))
    conn.commit()
    conn.close()
    return jsonify({'success': True})


@app.route('/delete-message/<int:message_id>', methods=['POST'])
def delete_message(message_id):
    """حذف رسالة تواصل - للأدمن فقط"""
    if not session.get('is_admin'):
        return jsonify({'success': False, 'error': 'غير مصرح'}), 403

    conn = get_db()
    conn.execute('DELETE FROM messages WHERE id = ?', (message_id,))
    conn.commit()
    conn.close()
    return redirect(url_for('admin'))


@app.route('/api/stats')
def get_stats():
    """واجهة API للإحصائيات - الزيارات والطلبات"""
    conn = get_db()
    c = conn.cursor()
    return jsonify({
        'total_orders': c.execute('SELECT COUNT(*) FROM orders').fetchone()[0],
        'total_visits': c.execute('SELECT COUNT(*) FROM page_visits').fetchone()[0],
        'total_sales': c.execute('SELECT COALESCE(SUM(total), 0) FROM orders').fetchone()[0]
    })


# ===== تشغيل التطبيق =====
if __name__ == '__main__':
    init_db()  # إنشاء جداول قاعدة البيانات
    app.run(debug=True, host="127.0.0.1", port=8888)
