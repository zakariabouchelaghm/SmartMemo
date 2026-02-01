@echo off
echo ===================================================
echo          Starting SmartMemo
echo ===================================================
echo.

IF NOT EXIST "node_modules" (
    echo [INFO] Installing dependencies (this may take a minute)...
    call npm install
    if %errorlevel% neq 0 (
        echo [ERROR] Failed to install dependencies. Please install Node.js.
        pause
        exit /b %errorlevel%
    )
    echo [INFO] Dependencies installed!
)

echo [INFO] Launching Application...
call npm run dev

pause
