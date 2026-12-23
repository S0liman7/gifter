@echo off
setlocal
rem Double-click to run Gifter locally. The browser opens once the site is ready.
cd /d "%~dp0"
title Gifter

rem Use Node from PATH, or the portable copy in C:\Dev\tools\node if PATH has none.
where node >nul 2>nul
if errorlevel 1 (
  if exist "C:\Dev\tools\node\node.exe" (
    set "PATH=C:\Dev\tools\node;%PATH%"
  ) else (
    echo [gifter] Node.js was not found. Install Node 20.9 or newer from https://nodejs.org and try again.
    pause
    exit /b 1
  )
)

if not exist "node_modules\next" (
  echo [gifter] Installing packages ^(first run only^)...
  call npm install
  if errorlevel 1 (
    echo [gifter] npm install failed. See the messages above.
    pause
    exit /b 1
  )
)

node scripts\start.mjs
if errorlevel 1 pause
endlocal
