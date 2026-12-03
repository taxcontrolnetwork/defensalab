@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
    start "" "%~dp0index.html"
    exit /b 0
)
echo Abriendo DefensaLab en http://localhost:4173
echo Mantenga esta ventana abierta. Para detener el servidor, pulse Ctrl+C.
node server.cjs --open
if errorlevel 1 pause
endlocal
