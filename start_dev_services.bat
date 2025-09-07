@echo off
setlocal enabledelayedexpansion
echo ==============================================
echo      START DEVELOPMENT SERVICES SCRIPT
echo ==============================================
echo.
echo This will start both Frontend and Backend services
echo Press Ctrl+C to cancel, or any key to continue...
pause > nul

echo.
echo [1/4] Checking if ports are already in use...
echo.

REM Check if our target ports are free
set "ports_in_use="
for %%p in (3000 8081) do (
    for /f "tokens=5" %%a in ('netstat -aon ^| findstr :%%p ^| findstr LISTENING 2^>nul') do (
        if not "%%a"=="0" if not "%%a"=="" (
            echo WARNING: Port %%p is already in use by process %%a
            set "ports_in_use=1"
        )
    )
)

if defined ports_in_use (
    echo.
    echo ERROR: Some ports are already in use!
    echo Please run kill_dev_processes.bat first, then try again.
    echo.
    pause
    exit /b 1
)

echo All target ports (3000, 8081) are free. Proceeding...

echo.
echo [2/4] Starting Backend Service (Port 8081)...
echo.

REM Navigate to backend directory and start the service
cd /d "%~dp0backend"
if not exist "package.json" (
    echo ERROR: Backend package.json not found!
    echo Current directory: %CD%
    pause
    exit /b 1
)

echo Starting backend in new window...
start "Backend Service - Port 8081" cmd /k "echo Starting Backend Service... && npm run dev"

REM Wait a moment for backend to start
echo Waiting 5 seconds for backend to initialize...
timeout /t 5 /nobreak >nul

echo.
echo [3/4] Starting Frontend Service (Port 3000)...
echo.

REM Navigate to frontend directory and start the service
cd /d "%~dp0front"
if not exist "package.json" (
    echo ERROR: Frontend package.json not found!
    echo Current directory: %CD%
    pause
    exit /b 1
)

echo Starting frontend in new window...
start "Frontend Service - Port 3000" cmd /k "echo Starting Frontend Service... && npm run dev"

REM Wait a moment for frontend to start
echo Waiting 3 seconds for frontend to initialize...
timeout /t 3 /nobreak >nul

echo.
echo [4/4] Verifying services are running...
echo.

REM Check if services started successfully
timeout /t 5 /nobreak >nul

echo Checking backend (port 8081):
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :8081 ^| findstr LISTENING 2^>nul') do (
    if not "%%a"=="0" if not "%%a"=="" (
        echo ✅ Backend is running on port 8081 (PID: %%a)
        set "backend_running=1"
    )
)

echo Checking frontend (port 3000):
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :3000 ^| findstr LISTENING 2^>nul') do (
    if not "%%a"=="0" if not "%%a"=="" (
        echo ✅ Frontend is running on port 3000 (PID: %%a)
        set "frontend_running=1"
    )
)

if not defined backend_running (
    echo ❌ Backend may not be running on port 8081
    echo Check the Backend Service window for errors
)

if not defined frontend_running (
    echo ❌ Frontend may not be running on port 3000
    echo Check the Frontend Service window for errors
)

echo.
echo ==============================================
echo             SERVICES STATUS
echo ==============================================
echo.
if defined backend_running if defined frontend_running (
    echo ✅ Both services appear to be running successfully!
    echo.
    echo 🌐 Frontend: http://localhost:3000
    echo 🔧 Backend:  http://localhost:8081
    echo.
    echo 📊 Backend Health: http://localhost:8081/api/health
    echo.
) else (
    echo ⚠️  Some services may have failed to start.
    echo Check the individual service windows for error details.
    echo.
)

echo 💡 Service Windows:
echo    - Backend Service: Check the "Backend Service - Port 8081" window
echo    - Frontend Service: Check the "Frontend Service - Port 3000" window
echo.
echo 🛑 To stop services: Close the service windows or run kill_dev_processes.bat
echo.
echo Script completed. Press any key to exit...
pause > nul

REM Return to original directory
cd /d "%~dp0"
