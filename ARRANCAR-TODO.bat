@echo off
setlocal
set "BASE=%~dp0"
set "PY=C:\Users\USUARIO\AppData\Local\Programs\Python\Python315\python.exe"

powershell -NoProfile -Command "foreach ($p in 8001,4173) { $proc=(Get-NetTCPConnection -LocalPort $p -State Listen -ErrorAction SilentlyContinue).OwningProcess; if ($proc) { Stop-Process -Id $proc -Force -ErrorAction SilentlyContinue } }"

start "Ollama Server" cmd /k "ollama serve"
timeout /t 2 /nobreak >nul
start "DefensaLab Offline Agent" cmd /k "cd /d ""%BASE%agent_python"" && ""%PY%"" -m uvicorn offline_agent:app --host 127.0.0.1 --port 8001"
timeout /t 3 /nobreak >nul
start "DefensaLab Web" cmd /k "cd /d ""%BASE%"" && node server.cjs"
endlocal
