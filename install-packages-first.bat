@echo off
echo ================================================
echo PawsGlobal - Install Packages First, Then Mobile
echo ================================================
echo.
echo [Step 1/6] Installing api-client...
cd /d "D:\claude project\pawsglobal\packages\api-client"
call npm install
echo.
echo [Step 2/6] Installing geo-utils...
cd /d "D:\claude project\pawsglobal\packages\geo-utils"
call npm install
echo.
echo [Step 3/6] Installing types...
cd /d "D:\claude project\pawsglobal\packages\types"
call npm install
echo.
echo [Step 4/6] Installing validators...
cd /d "D:\claude project\pawsglobal\packages\validators"
call npm install
echo.
echo [Step 5/6] Installing mobile app...
cd /d "D:\claude project\pawsglobal\apps\mobile"
call npm install
echo.
echo [Step 6/6] Starting Expo...
call npx expo start --clear
