@echo off
echo ================================================
echo PawsGlobal - NPM Installation Script
echo ================================================
echo.
cd /d "D:\claude project\pawsglobal"
echo [1/3] Installing root dependencies...
call npm install
echo.
echo [2/3] Installing mobile app dependencies...
cd apps\mobile
call npm install expo-asset expo-font expo-constants
echo.
echo [3/3] Starting Expo with cache clear...
call npx expo start --clear
