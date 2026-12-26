@echo off
setlocal
cd /d "%~dp0"
title Publish SANTech Infinity website

where git >nul 2>&1
if errorlevel 1 (
  echo Git for Windows is not installed or not on PATH.
  pause
  exit /b 1
)

echo.
echo  Publishing SANTech Infinity website to GitHub...
echo  GitHub will build it and update www.santechinfy.com in about 2 minutes (free).
echo.
echo  Changes being published:
git log --oneline origin/main..main 2>nul
if errorlevel 1 git log --oneline -n 10
echo.

git push -u origin main
if errorlevel 1 (
  echo.
  echo  Publish FAILED. Check the message above, then try again.
  pause
  exit /b 1
)

echo.
echo  Done. Follow progress on GitHub under Actions, then open https://www.santechinfy.com
pause
