"""
إعدادات WSGI للنشر على PythonAnywhere

خطوات النشر:
1. ارفع مجلد juice-shop كاملاً إلى /home/YOUR_USERNAME/
2. غيّر YOUR_USERNAME لاسم المستخدم حقك في بايثون ايفري وير
3. في PythonAnywhere اذهب لـ Web tab
4. اختر Manual configuration + Python 3
5. في Code section حط المسار: /home/YOUR_USERNAME/juice-shop
6. في WSGI file حط المسار: /home/YOUR_USERNAME/juice-shop/wsgi.py
7. في Virtualenv اتركه فاضي إذا ما عندك بيئة افتراضية
8. اضغط Reload وبيشتغل!
"""
import sys
import os

# غيّر YOUR_USERNAME لاسم المستخدم حقك في بايثون ايفري وير
path = '/home/YOUR_USERNAME/juice-shop'
if path not in sys.path:
    sys.path.insert(0, path)

from app import app as application
