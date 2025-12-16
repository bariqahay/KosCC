@echo off
REM 🏠 KosCC - Boarding House Management System

echo.
echo ========================================
echo KosCC - Boarding House Management System
echo ========================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Node.js is not installed or not in PATH
    echo Please install Node.js v18+ from https://nodejs.org
    pause
    exit /b 1
)

for /f "tokens=*" %%i in ('node -v') do set NODE_VERSION=%%i
echo ✓ Node.js version: %NODE_VERSION%
echo.

REM Backend Setup
echo [1/2] Setting up Backend...
cd backend

if not exist "node_modules" (
    echo Installing backend dependencies...
    call npm install
)

echo Initializing database...
node init-db.js

if %ERRORLEVEL% EQU 0 (
    echo ✓ Backend setup completed!
) else (
    echo WARNING: Database initialization had issues. Check MySQL connection.
)

echo.

REM Frontend Setup
echo [2/2] Setting up Frontend...
cd ..\frontend

if not exist "node_modules" (
    echo Installing frontend dependencies...
    call npm install
)

echo ✓ Frontend setup completed!

echo.
echo ========================================
echo ✓ Setup Complete!
echo ========================================
echo.
echo To start the application:
echo.
echo Terminal 1 - Start Backend:
echo   cd backend ^&^& npm run dev
echo.
echo Terminal 2 - Start Frontend:
echo   cd frontend ^&^& npm run dev
echo.
echo Then open your browser to: http://localhost:3000
echo.
echo Default Admin Account:
echo   Email: admin@kos.com
echo   Password: admin123
echo.
pause
