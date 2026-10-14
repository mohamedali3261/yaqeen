@echo off
chcp 65001 >nul
title Yaqeen Islamic Platform - Server
cd /d "%~dp0"

echo ========================================
echo   تشغيل سيرفر منصة يقين...
echo ========================================
echo.

REM 1) التأكد من Node.js
where node >nul 2>nul
if errorlevel 1 (
    echo [خطأ] Node.js غير مثبت على الجهاز!
    echo حمله من: https://nodejs.org
    pause
    exit /b 1
)

REM 2) تثبيت المكتبات أول مرة فقط
if not exist "node_modules" (
    echo [..] أول تشغيل: جاري تثبيت المكتبات...
    call npm install
    if errorlevel 1 (
        echo [خطأ] فشل تثبيت المكتبات!
        pause
        exit /b 1
    )
)

REM 3) تجهيز ملف البيئة لو مش موجود
if not exist ".env.local" (
    if exist ".env.example" (
        copy /y ".env.example" ".env.local" >nul
        echo [تنبيه] تم إنشاء .env.local - ضع مفتاح GEMINI_API_KEY بداخله لو هتستخدم مزايا الذكاء الاصطناعي.
    )
)

echo.
echo الفرونت اند: http://localhost:9090
echo الباك اند:    http://localhost:9091/api/health
echo (الاتنين شغالين في نفس النافذة)
echo اضغط Ctrl+C للإيقاف
echo.

call npm run dev
pause
