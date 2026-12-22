@echo off
title Deploy Abhishek ^& Muskan App to Vercel
echo ========================================================
echo   ABHISHEK ^& MUSKAN LOVE APP -- VERCEL DEPLOY
echo ========================================================
echo.
echo NOTE: Hardcoded tokens were removed in V2.0 for security.
echo Ensure you are logged in with: npx vercel login
echo.
call npx vercel deploy --prod
echo.
pause
