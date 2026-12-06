@echo off
chcp 65001 >nul
echo ===================================================
echo   بناء ملف التثبيت لويندوز (Ajenda Windows EXE)
echo ===================================================
echo.
call npm install
if errorlevel 1 goto :err
call npm run build:native
if errorlevel 1 goto :err
call npm install --no-save electron@^35.0.0 electron-builder@^25.1.8
if errorlevel 1 goto :err
call npx electron-builder --win --config electron-builder.json --publish never
if errorlevel 1 goto :err

echo.
echo [نجاح] تم إنشاء الملفات التنفيذية داخل مجلد release\
echo - release\Ajenda-Windows-Setup.exe
echo - release\Ajenda-Windows-Portable.exe
pause
exit /b 0

:err
echo.
echo [خطأ] تأكد من تثبيت Node.js 20+ على جهازك ثم أعد المحاولة.
pause
exit /b 1
