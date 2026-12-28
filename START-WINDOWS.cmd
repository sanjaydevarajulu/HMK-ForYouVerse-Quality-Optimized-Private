@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
 echo Install Node.js 24 LTS first and reopen this launcher.
 pause
 exit /b 1
)
node ops/build.mjs local
if errorlevel 1 (
 pause
 exit /b 1
)
start "" "http://127.0.0.1:3131/play/"
node server/local.mjs
pause
