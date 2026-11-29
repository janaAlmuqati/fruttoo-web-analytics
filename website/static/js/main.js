/*
==================================================
فريش سيب - محل العصيرات الطازجة
ملف الجافاسكربت الرئيسي

يحتوي على:
- نظام سلة التسوق (إضافة، حذف، تعديل الكمية)
- التحقق من النماذج (client-side validation)
- التنقل بين الصفحات (قائمة الجوال)
- تتبع الزيارات مع Google Analytics
- إدارة لوحة تحكم الأدمن
==================================================
*/

// ===== سلة التسوق =====
// تخزين السلة في localStorage عشان تظل محفوظة حتى بعد إغلاق المتصفح
let cart = JSON.parse(localStorage.getItem('freshSipCart') || '[]');

/**
 * حفظ السلة في localStorage
 * يتم استدعاؤها بعد كل تعديل على السلة
 */
function saveCart() {
    localStorage.setItem('freshSipCart', JSON.stringify(cart));
    updateCartCount();   // تحديث شارة عدد العناصر في الشريط
    updateCartSidebar(); // تحديث محتوى السلة الجانبية
}

/**
 * تحديث شارة عدد العناصر في زر السلة بشريط التنقل
 */
function updateCartCount() {
    const countEl = document.getElementById('cartCount');
    if (countEl) {
        const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
        countEl.textContent = totalItems;
        // إخفاء الشارة إذا كانت السلة فارغة
        countEl.style.display = totalItems > 0 ? 'flex' : 'none';
    }
}

/**
 * إضافة منتج إلى السلة
 * @param {number} id - رقم المنتج
 * @param {string} name - اسم المنتج
 * @param {number} price - سعر المنتج
 * @param {string} image - مسار صورة المنتج
 */
function addToCart(id, name, price, image) {
    // البحث عن المنتج في السلة
    const existing = cart.find(item => item.id === id);

    if (existing) {
        // إذا المنتج موجود، زد الكمية
        existing.qty += 1;
    } else {
        // إذا المنتج جديد، أضفه للسلة
        cart.push({ id, name, price, image, qty: 1 });
    }

    saveCart();
    showToast('تمت الإضافة للسلة! 🛒');

    // تأثير بصري على الزر
    const btn = document.querySelector(`[data-product-id="${id}"]`);
    if (btn) {
        btn.classList.add('added');
        btn.innerHTML = '✓ تمت الإضافة';
        setTimeout(() => {
            btn.classList.remove('added');
            btn.innerHTML = '🛒 أضف للسلة';
        }, 1500);
    }
}

/**
 * حذف منتج من السلة
 * @param {number} id - رقم المنتج
 */
function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    saveCart();
}

/**
 * تعديل كمية منتج في السلة
 * @param {number} id - رقم المنتج
 * @param {string} action - 'increase' أو 'decrease'
 */
function updateQuantity(id, action) {
    const item = cart.find(item => item.id === id);
    if (!item) return;

    if (action === 'increase') {
        item.qty += 1;
    } else if (action === 'decrease') {
        item.qty -= 1;
        // إذا الكمية صارت صفر، احذف المنتج
        if (item.qty <= 0) {
            removeFromCart(id);
            return;
        }
    }

    saveCart();
}

/**
 * حساب المجموع الكلي للسلة
 * @returns {number} المجموع الكلي
 */
function getCartTotal() {
    return cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
}

/**
 * تفريغ السلة بالكامل
 */
function clearCart() {
    cart = [];
    saveCart();
}

/**
 * تحديث محتوى السلة الجانبية
 * تعرض العناصر والأسعار والمجموع
 */
function updateCartSidebar() {
    const itemsContainer = document.getElementById('cartItems');
    const totalEl = document.getElementById('cartTotal');
    const emptyMsg = document.getElementById('cartEmpty');
    const checkoutBtn = document.getElementById('cartCheckoutBtn');

    if (!itemsContainer) return;

    if (cart.length === 0) {
        // السلة فارغة
        itemsContainer.innerHTML = '';
        if (emptyMsg) emptyMsg.style.display = 'block';
        if (totalEl) totalEl.textContent = '0 ريال';
        if (checkoutBtn) checkoutBtn.style.display = 'none';
        return;
    }

    if (emptyMsg) emptyMsg.style.display = 'none';
    if (checkoutBtn) checkoutBtn.style.display = 'flex';

    // بناء عناصر السلة
    let html = '';
    cart.forEach(item => {
        // استخدام الصورة أو رمز تعبيري كبديل
        const imgHtml = item.image
            ? `<img src="/static/images/${item.image}" alt="${item.name}" class="cart-item-img" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
               <div class="cart-item-emoji" style="display:none;">🧃</div>`
            : `<div class="cart-item-emoji">🧃</div>`;

        html += `
            <div class="cart-item">
                ${imgHtml}
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <p>${item.price} ريال</p>
                </div>
                <div class="cart-qty">
                    <button onclick="updateQuantity(${item.id}, 'decrease')">−</button>
                    <span>${item.qty}</span>
                    <button onclick="updateQuantity(${item.id}, 'increase')">+</button>
                </div>
                <button class="cart-item-remove" onclick="removeFromCart(${item.id})">✕</button>
            </div>
        `;
    });

    itemsContainer.innerHTML = html;
    if (totalEl) totalEl.textContent = getCartTotal() + ' ريال';
}

/**
 * فتح السلة الجانبية
 */
function openCart() {
    document.getElementById('cartOverlay')?.classList.add('open');
    document.getElementById('cartSidebar')?.classList.add('open');
    document.body.style.overflow = 'hidden'; // منع التمرير
}

/**
 * إغلاق السلة الجانبية
 */
function closeCart() {
    document.getElementById('cartOverlay')?.classList.remove('open');
    document.getElementById('cartSidebar')?.classList.remove('open');
    document.body.style.overflow = ''; // إرجاع التمرير
}

/**
 * الانتقال لصفحة إتمام الطلب
 */
function goToCheckout() {
    if (cart.length === 0) {
        showToast('السلة فارغة!', 'error');
        return;
    }
    closeCart();
    window.location.href = '/checkout';
}


// ===== التنبيهات (Toast) =====

/**
 * عرض تنبيه مؤقت
 * @param {string} message - نص التنبيه
 * @param {string} type - نوع التنبيه ('success' أو 'error')
 */
function showToast(message, type = 'success') {
    // حذف أي تنبيه موجود
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);

    // إظهار التنبيه
    setTimeout(() => toast.classList.add('show'), 50);

    // إخفاء بعد 3 ثواني
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 350);
    }, 3000);
}


// ===== القائمة المتنقلة (جوال) =====

/**
 * فتح/إغلاق قائمة التنقل في الجوال
 */
function toggleMenu() {
    const navLinks = document.getElementById('navLinks');
    if (navLinks) {
        navLinks.classList.toggle('open');
    }
}

// إغلاق القائمة عند الضغط على رابط
document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', () => {
            const navLinks = document.getElementById('navLinks');
            if (navLinks) navLinks.classList.remove('open');
        });
    });
});


// ===== التحقق من النماذج (Client-side Validation) =====

/**
 * التحقق من حقل الاسم
 * @param {string} name - الاسم
 * @returns {string|null} رسالة الخطأ أو null
 */
function validateName(name) {
    if (!name || name.trim().length < 3) {
        return 'الاسم لازم يكون 3 أحرف على الأقل';
    }
    return null;
}

/**
 * التحقق من رقم الجوال السعودي
 * @param {string} phone - رقم الجوال
 * @returns {string|null} رسالة الخطأ أو null
 */
function validatePhone(phone) {
    if (!phone) return 'رقم الجوال مطلوب';
    if (!phone.startsWith('05')) return 'رقم الجوال لازم يبدأ بـ 05';
    if (phone.length !== 10) return 'رقم الجوال لازم يكون 10 أرقام';
    if (!/^\d+$/.test(phone)) return 'رقم الجوال لازم يكون أرقام فقط';
    return null;
}

/**
 * التحقق من البريد الإلكتروني
 * @param {string} email - البريد الإلكتروني
 * @returns {string|null} رسالة الخطأ أو null
 */
function validateEmail(email) {
    if (!email) return 'الإيميل مطلوب';
    if (!email.includes('@') || !email.includes('.')) return 'الإيميل غير صحيح';
    return null;
}

/**
 * عرض خطأ تحت حقل النموذج
 * @param {string} fieldId - معرّف الحقل
 * @param {string} message - رسالة الخطأ
 */
function showFieldError(fieldId, message) {
    const field = document.getElementById(fieldId);
    const errorEl = document.getElementById(fieldId + 'Error');
    if (field) field.classList.add('error');
    if (errorEl) {
        errorEl.textContent = message;
        errorEl.classList.add('show');
    }
}

/**
 * إزالة خطأ من حقل النموذج
 * @param {string} fieldId - معرّف الحقل
 */
function clearFieldError(fieldId) {
    const field = document.getElementById(fieldId);
    const errorEl = document.getElementById(fieldId + 'Error');
    if (field) field.classList.remove('error');
    if (errorEl) {
        errorEl.textContent = '';
        errorEl.classList.remove('show');
    }
}

/**
 * التحقق من نموذج الطلب
 * @returns {boolean} صحيح إذا كل الحقول صحيحة
 */
function validateOrderForm() {
    let isValid = true;

    // مسح الأخطاء القديمة
    ['orderName', 'orderPhone', 'orderEmail'].forEach(clearFieldError);

    // التحقق من الاسم
    const nameError = validateName(document.getElementById('orderName')?.value);
    if (nameError) {
        showFieldError('orderName', nameError);
        isValid = false;
    }

    // التحقق من الجوال
    const phoneError = validatePhone(document.getElementById('orderPhone')?.value);
    if (phoneError) {
        showFieldError('orderPhone', phoneError);
        isValid = false;
    }

    // التحقق من الإيميل
    const emailError = validateEmail(document.getElementById('orderEmail')?.value);
    if (emailError) {
        showFieldError('orderEmail', emailError);
        isValid = false;
    }

    return isValid;
}

/**
 * التحقق من نموذج التواصل
 * @returns {boolean} صحيح إذا كل الحقول صحيحة
 */
function validateContactForm() {
    let isValid = true;

    // مسح الأخطاء القديمة
    ['contactName', 'contactEmail', 'contactMessage'].forEach(clearFieldError);

    // التحقق من الاسم
    const nameError = validateName(document.getElementById('contactName')?.value);
    if (nameError) {
        showFieldError('contactName', nameError);
        isValid = false;
    }

    // التحقق من الإيميل
    const emailError = validateEmail(document.getElementById('contactEmail')?.value);
    if (emailError) {
        showFieldError('contactEmail', emailError);
        isValid = false;
    }

    // التحقق من الرسالة
    const message = document.getElementById('contactMessage')?.value;
    if (!message || message.trim().length < 10) {
        showFieldError('contactMessage', 'الرسالة لازم تكون 10 أحرف على الأقل');
        isValid = false;
    }

    return isValid;
}


// ===== إرسال الطلبات =====

/**
 * إرسال طلب جديد للخادم
 */
async function submitOrder() {
    // تحقق من جانب العميل
    if (!validateOrderForm()) return;

    // التحقق من السلة
    if (cart.length === 0) {
        showToast('السلة فارغة!', 'error');
        return;
    }

    const orderData = {
        name: document.getElementById('orderName').value.trim(),
        phone: document.getElementById('orderPhone').value.trim(),
        email: document.getElementById('orderEmail').value.trim(),
        city: document.getElementById('orderCity')?.value.trim() || '',
        address: document.getElementById('orderAddress')?.value.trim() || '',
        items: cart.map(item => `${item.name} x${item.qty}`).join(', '),
        total: getCartTotal(),
        notes: document.getElementById('orderNotes')?.value.trim() || ''
    };

    try {
        const response = await fetch('/submit-order', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(orderData)
        });

        const result = await response.json();

        if (result.success) {
            showToast('تم إرسال طلبك بنجاح! 🎉', 'success');
            // إنشاء رسالة واتساب تلقائية
            const itemsText = cart.map(i => `${i.name} ×${i.qty}`).join('، ');
            const total = getCartTotal();
            const name = document.getElementById('orderName')?.value || '';
            const phone = document.getElementById('orderPhone')?.value || '';
            const address = document.getElementById('orderAddress')?.value || '';
            const waMsg = `مرحباً Früttö 🍊 🍊\nطلب جديد:\nالاسم: ${name}\nالجوال: ${phone}\nالعنوان: ${address}\nالطلب: ${itemsText}\nالمجموع: ${total} ريال`;
            clearCart(); // تفريغ السلة
            const formMsg = document.getElementById('formMessage');
            if (formMsg) {
                formMsg.className = 'form-message success';
                formMsg.innerHTML = `✅ تم إرسال طلبك بنجاح!<br><a href="https://wa.me/966532214092?text=${encodeURIComponent(waMsg)}" target="_blank" style="display:inline-block;margin-top:12px;background:#25d366;color:white;padding:10px 24px;border-radius:12px;text-decoration:none;font-weight:700;">تأكيد الطلب عبر واتساب 💬</a>`;
                formMsg.style.display = 'block';
            }
        } else {
            showToast(result.error || 'حدث خطأ', 'error');
            const formMsg = document.getElementById('formMessage');
            if (formMsg) {
                formMsg.className = 'form-message error';
                formMsg.textContent = result.error;
                formMsg.style.display = 'block';
            }
        }
    } catch (error) {
        showToast('خطأ في الاتصال بالخادم', 'error');
        console.error('خطأ:', error);
    }
}

/**
 * إرسال رسالة تواصل
 */
async function submitMessage() {
    // تحقق من جانب العميل
    if (!validateContactForm()) return;

    const messageData = {
        name: document.getElementById('contactName').value.trim(),
        email: document.getElementById('contactEmail').value.trim(),
        subject: document.getElementById('contactSubject')?.value.trim() || '',
        message: document.getElementById('contactMessage').value.trim()
    };

    try {
        const response = await fetch('/submit-message', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(messageData)
        });

        const result = await response.json();

        if (result.success) {
            showToast('تم إرسال رسالتك بنجاح! 📩', 'success');
            // مسح النموذج
            document.getElementById('contactName').value = '';
            document.getElementById('contactEmail').value = '';
            document.getElementById('contactSubject').value = '';
            document.getElementById('contactMessage').value = '';
        } else {
            showToast(result.error || 'حدث خطأ', 'error');
        }
    } catch (error) {
        showToast('خطأ في الاتصال بالخادم', 'error');
        console.error('خطأ:', error);
    }
}


// ===== لوحة تحكم الأدمن =====

/**
 * تسجيل دخول الأدمن
 */
async function adminLogin() {
    const password = document.getElementById('adminPassword')?.value;

    if (!password) {
        showToast('أدخل كلمة المرور', 'error');
        return;
    }

    try {
        const response = await fetch('/admin-login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ password })
        });

        const result = await response.json();

        if (result.success) {
            showToast('تم تسجيل الدخول! 🎉', 'success');
            // إعادة تحميل الصفحة لعرض لوحة التحكم
            setTimeout(() => window.location.reload(), 1000);
        } else {
            showToast(result.error || 'كلمة المرور غير صحيحة', 'error');
        }
    } catch (error) {
        showToast('خطأ في الاتصال', 'error');
    }
}

/**
 * تحديث حالة الطلب
 * @param {number} orderId - رقم الطلب
 * @param {string} status - الحالة الجديدة
 */
async function updateOrderStatus(orderId, status) {
    try {
        const response = await fetch(`/update-order-status/${orderId}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status })
        });

        const result = await response.json();

        if (result.success) {
            showToast('تم تحديث الحالة ✓', 'success');
            setTimeout(() => window.location.reload(), 800);
        }
    } catch (error) {
        showToast('خطأ في التحديث', 'error');
    }
}


// ===== تتبع الزيارات (Google Analytics) =====

/**
 * تسجيل زيارة الصفحة في قاعدة البيانات
 * @param {string} pageName - اسم الصفحة
 */
function trackVisit(pageName) {
    fetch('/track-visit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ page: pageName })
    }).catch(() => {}); // تجاهل الأخطاء
}


// ===== فلترة المنيو =====

/**
 * فلترة منتجات المنيو حسب التصنيف
 * @param {string} category - اسم التصنيف أو 'all' للكل
 */
function filterMenu(category) {
    // تحديث أزرار الفلتر
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.category === category) {
            btn.classList.add('active');
        }
    });

    // إظهار/إخفاء المنتجات
    document.querySelectorAll('.menu-card').forEach(card => {
        if (category === 'all' || card.dataset.category === category) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });

    // إظهار/إخفاء عناوين التصنيفات
    document.querySelectorAll('.category-section').forEach(section => {
        if (category === 'all' || section.dataset.category === category) {
            section.style.display = 'block';
        } else {
            section.style.display = 'none';
        }
    });
}


// ===== التهيئة عند تحميل الصفحة =====
document.addEventListener('DOMContentLoaded', () => {
    // تحديث عدد عناصر السلة
    updateCartCount();
    updateCartSidebar();

    // إغلاق السلة عند الضغط على الخلفية
    document.getElementById('cartOverlay')?.addEventListener('click', closeCart);

    // إزالة أخطاء الحقول عند الكتابة
    document.querySelectorAll('input, textarea').forEach(field => {
        field.addEventListener('input', () => {
            if (field.id) clearFieldError(field.id);
        });
    });

    // تسجيل زيارة الصفحة
    const pageName = document.body.dataset.page || 'unknown';
    trackVisit(pageName);
});
