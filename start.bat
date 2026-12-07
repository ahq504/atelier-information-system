@echo off
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\local-demo.ps1" -Action Start
if errorlevel 1 (
    if not defined ATELIER_NO_PAUSE pause
    exit /b 1
)
exit /b 0
