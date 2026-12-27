@echo off
title WORLD CHAT 3D START

echo =================================
echo       WORLD CHAT 3D
echo =================================
echo.

start "WORLD CHAT 3D - NODE" /D "%~dp0" cmd /k "title WORLD CHAT 3D - NODE && npm start"

timeout /t 3 /nobreak >nul

start "WORLD CHAT 3D - CLOUDFLARE" /D "%~dp0" cmd /k "title WORLD CHAT 3D - CLOUDFLARE && node tunnel.js"

exit