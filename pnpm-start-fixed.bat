@echo off
echo ================================================
echo PawsGlobal - PNPM Install and Start (FIXED)
echo ================================================
echo.
cd /d "D:\claude project\pawsglobal"
echo [1/3] Installing all dependencies with pnpm...
call pnpm install --no-frozen-lockfile
echo.
echo [2/3] Navigating to mobile app...
cd apps\mobile
echo.
echo [3/3] Starting Expo with cache clear...
call pnpm expo start --clear
