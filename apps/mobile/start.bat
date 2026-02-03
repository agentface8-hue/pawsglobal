@echo off
echo ================================================
echo PawsGlobal Mobile - Direct Install (No Monorepo)
echo ================================================
echo.
cd /d "D:\claude project\pawsglobal\apps\mobile"
echo [1/2] Installing mobile app dependencies...
call npm install
echo.
echo [2/2] Starting Expo...
call npx expo start --clear
