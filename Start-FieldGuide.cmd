@echo off
cd /d "%~dp0"
where node.exe >nul 2>&1
if errorlevel 1 (
 echo Install Node.js 24 LTS or open FieldGuide-7.1.html directly for offline use.
 pause
 exit /b 1
)
start "" /b cmd /c "timeout /t 2 >nul & start http://127.0.0.1:8765/"
node server.mjs
pause
