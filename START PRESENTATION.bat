@echo off
title NGI Presentation - keep this window open
cd /d "%~dp0"
set PORT=4174
set URL=http://127.0.0.1:%PORT%

rem First start from the folder: put an "NGI Presentation" icon on the Desktop.
rem (The icon itself starts this file with /shortcut, so it skips this step.)
if /i not "%~1"=="/shortcut" powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0tools\create-desktop-shortcut.ps1" >nul 2>nul

rem Already running? Just open the browser (the system's default one).
netstat -ano | findstr /r /c:":%PORT% .*LISTENING" >nul
if %errorlevel%==0 (
  start "" "%URL%"
  exit /b
)

rem Use the node.exe that ships inside this folder; fall back to an installed one.
set NODE="%~dp0runtime\node.exe"
if not exist %NODE% set NODE=node

echo.
echo   NGI Presentation is starting...
echo   The browser will open by itself.
echo.
echo   KEEP THIS WINDOW OPEN while presenting.
echo   Close it to stop the presentation.
echo.

start "" cmd /c "timeout /t 3 /nobreak >nul & start "" "%URL%""
%NODE% backend\src\server.js

echo.
echo   The presentation stopped. Press any key to close.
pause >nul
