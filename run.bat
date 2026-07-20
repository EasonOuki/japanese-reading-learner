@echo off
cd /d "%~dp0"
set "CODEX_PY=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe"
if exist "%CODEX_PY%" (
  "%CODEX_PY%" app.py --open
  goto :end
)
where python >nul 2>nul
if %errorlevel%==0 (
  python app.py --open
  goto :end
)
where py >nul 2>nul
if %errorlevel%==0 (
  py app.py --open
  goto :end
)
echo Python was not found. Please install Python, then run this file again.
:end
echo.
echo If the app stopped or failed to start, press any key to close this window.
pause >nul
