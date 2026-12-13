@echo off
cd /d "%~dp0"
if not exist node_modules\.bin\vite.cmd (
 call npm ci
 if errorlevel 1 (
  pause
  exit /b 1
 )
)
echo Open http://127.0.0.1:5173 after both servers start.
call npm run dev
pause
