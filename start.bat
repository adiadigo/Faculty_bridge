@echo off
echo Starting Faculty Bridge...
echo.

REM Check if Docker is running
docker version >nul 2>&1
if %errorlevel% neq 0 (
    echo Error: Docker is not running. Please start Docker Desktop first.
    echo Press any key to exit...
    pause >nul
    exit /b 1
)

echo Docker is running. Starting application...
echo.

REM Start the application
docker-compose up --build

echo.
echo Application stopped.
echo Press any key to exit...
pause >nul