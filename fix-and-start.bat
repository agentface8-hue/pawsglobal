@echo off
cd /d "D:\claude project\pawsglobal"
echo Cleaning up...
if exist pnpm-lock.yaml del pnpm-lock.yaml
echo Installing dependencies with npm...
call npm install
echo.
echo Installation complete! Now starting the mobile app...
cd apps\mobile
call npm run start
