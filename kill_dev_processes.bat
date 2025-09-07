@echo off
setlocal enabledelayedexpansion
echo ==============================================
echo      KILL DEVELOPMENT PROCESSES SCRIPT
echo ==============================================
echo.
echo WARNING: This will kill Node.js processes except Claude
echo Press Ctrl+C to cancel, or any key to continue...
pause > nul

echo.
echo [1/3] Checking which processes are using target ports...
echo.

REM Check which processes are using our target ports
echo Frontend ports (3000-3005):
for /L %%i in (3000,1,3005) do (
    for /f "tokens=5" %%a in ('netstat -aon ^| findstr :%%i 2^>nul') do (
        if not "%%a"=="0" if not "%%a"=="" (
            echo Port %%i: PID %%a
        )
    )
)

echo.
echo Backend ports (8080-8085):
for /L %%i in (8080,1,8085) do (
    for /f "tokens=5" %%a in ('netstat -aon ^| findstr :%%i 2^>nul') do (
        if not "%%a"=="0" if not "%%a"=="" (
            echo Port %%i: PID %%a
        )
    )
)

echo.
echo [2/3] Killing processes by port usage...
echo.

REM Kill processes using frontend ports (3000-3005)
for /L %%i in (3000,1,3005) do (
    echo Checking port %%i...
    for /f "tokens=5" %%a in ('netstat -aon ^| findstr :%%i ^| findstr LISTENING 2^>nul') do (
        if not "%%a"=="0" if not "%%a"=="" (
            echo   Killing process %%a using port %%i...
            taskkill /PID %%a /F >nul 2>&1
            if !errorlevel! equ 0 (
                echo   SUCCESS: Process %%a killed
            ) else (
                echo   FAILED: Could not kill process %%a ^(may not exist^)
            )
        )
    )
)

REM Kill processes using backend ports (8080-8085) - Improved logic
for /L %%i in (8080,1,8085) do (
    echo Checking backend port %%i...
    set "found_process="
    for /f "tokens=5" %%a in ('netstat -aon ^| findstr :%%i ^| findstr LISTENING 2^>nul') do (
        if not "%%a"=="0" if not "%%a"=="" (
            set "found_process=%%a"
            echo   Found process %%a using port %%i
        )
    )
    
    if defined found_process (
        echo   Killing process !found_process! using port %%i...
        taskkill /PID !found_process! /F >nul 2>&1
        if !errorlevel! equ 0 (
            echo   SUCCESS: Process !found_process! killed
        ) else (
            echo   FAILED: Could not kill process !found_process! ^(may not exist^)
        )
        timeout /t 1 /nobreak >nul
    ) else (
        echo   No process found using port %%i
    )
)

echo.
echo [3/3] Killing remaining Node.js development processes...
echo.

REM Alternative method - kill Node.js processes by command pattern
echo Searching for Node.js development processes...
for /f "tokens=2" %%a in ('tasklist /fi "imagename eq node.exe" /fo csv ^| findstr /v "PID"') do (
    set "pid=%%~a"
    if not "!pid!"=="" if not "!pid!"=="PID" (
        REM Get process command line
        for /f "tokens=*" %%c in ('wmic process where "processid=!pid!" get commandline /value 2^>nul ^| findstr CommandLine') do (
            set "cmdline=%%c"
            set "cmdline=!cmdline:CommandLine=!"
            set "cmdline=!cmdline:~1!"
            
            REM Check if this looks like a development process
            echo !cmdline! | findstr /i "npm start dist/app.js backend frontend" >nul 2>&1
            if !errorlevel! equ 0 (
                REM Safety check - avoid killing Claude
                echo !cmdline! | findstr /i "claude anthropic" >nul 2>&1
                if !errorlevel! neq 0 (
                    echo   Killing Node.js dev process !pid!
                    taskkill /PID !pid! /F >nul 2>&1
                    if !errorlevel! equ 0 (
                        echo   SUCCESS: Process !pid! killed
                    ) else (
                        echo   FAILED: Could not kill process !pid! ^(may not exist^)
                    )
                    timeout /t 1 /nobreak >nul
                ) else (
                    echo   SKIPPED: Process !pid! appears to be Claude ^(protected^)
                )
            )
        )
    )
)

echo.
echo [FINAL] Aggressive cleanup for stubborn Node.js processes...
echo.

REM Final cleanup - kill any remaining Node.js on our specific ports
for /L %%p in (8080,1,8085) do (
    for /f "tokens=5" %%a in ('netstat -aon ^| findstr :%%p ^| findstr LISTENING 2^>nul') do (
        if not "%%a"=="0" if not "%%a"=="" (
            echo   Final cleanup: Killing stubborn process %%a on port %%p
            taskkill /PID %%a /F >nul 2>&1
        )
    )
)

echo.
echo ==============================================
echo               CLEANUP COMPLETE
echo ==============================================
echo.
echo Checking final port status:
netstat -ano | findstr ":3000 :3001 :3002 :3003 :3004 :3005 :8080 :8081 :8082 :8083 :8084 :8085"
echo.
echo Script completed. Ports should now be free.
echo Press any key to exit...
pause > nul