@echo off
echo ================================================
echo Restoring PawsGlobal to PNPM Setup
echo ================================================
echo.
cd /d "D:\claude project\pawsglobal"
echo [1/5] Cleaning up...
if exist node_modules rmdir /s /q node_modules
if exist apps\mobile\node_modules rmdir /s /q apps\mobile\node_modules
if exist apps\mobile\.expo rmdir /s /q apps\mobile\.expo
echo.
echo [2/5] Restoring .npmrc for pnpm...
echo shamefully-hoist=true > .npmrc
echo node-linker=hoisted >> .npmrc
echo.
echo [3/5] Installing with pnpm...
call pnpm install
echo.
echo [4/5] Installing expo-asset explicitly...
cd apps\mobile
call pnpm add expo-asset expo-font expo-constants
echo.
echo [5/5] Starting Expo...
call pnpm start
