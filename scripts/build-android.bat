@echo off
chcp 65001 >nul
echo ===================================================
echo   بناء تطبيق الأندرويد (Ajenda Android APK)
echo ===================================================
echo.
call npm install
if errorlevel 1 goto :err
call npm run build:native
if errorlevel 1 goto :err
call npm install --no-save @capacitor/core@^7.0.0 @capacitor/cli@^7.0.0 @capacitor/android@^7.0.0
if errorlevel 1 goto :err

if not exist android (
  call npx cap add android
  if errorlevel 1 goto :err
)
call npx cap sync android
if errorlevel 1 goto :err

cd android
call gradlew.bat assembleDebug
if errorlevel 1 goto :err
cd ..

if not exist release mkdir release
copy /Y android\app\build\outputs\apk\debug\app-debug.apk release\Ajenda-Android.apk >nul

echo.
echo [نجاح] تم إنشاء ملف الأندرويد بنجاح:
echo - release\Ajenda-Android.apk
pause
exit /b 0

:err
echo.
echo [خطأ] تأكد من تثبيت Node.js و Java JDK 21 و Android SDK على جهازك.
pause
exit /b 1
