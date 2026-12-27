@echo off
title WORLD CHAT 3D - STOP

echo Menghentikan Cloudflare Tunnel...
taskkill /IM cloudflared-windows-amd64.exe /T /F >nul 2>&1

echo Menghentikan server WORLD CHAT 3D...
powershell -NoProfile -ExecutionPolicy Bypass -Command "$p = Get-CimInstance Win32_Process -Filter \"Name='node.exe'\"; foreach ($x in $p) { if ($x.CommandLine -like '*world-chat-3d*server.js*') { Stop-Process -Id $x.ProcessId -Force -ErrorAction SilentlyContinue } }"

echo.
echo Proses penghentian selesai.
timeout /t 2 /nobreak >nul