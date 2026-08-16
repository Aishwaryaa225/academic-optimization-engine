@echo off
echo ========================================
echo   Development Environment Setup
echo ========================================
echo.

REM Set execution policy for this session
echo Setting PowerShell execution policy...
powershell -Command "Set-ExecutionPolicy RemoteSigned -Scope Process"

REM Add Node.js to PATH if not already there
echo Checking Node.js installation...
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo Node.js not found in PATH
    echo Please ensure Node.js is installed
) else (
    echo Node.js found successfully
)

REM Check npm
echo Checking npm installation...
where npm >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo npm not found in PATH
) else (
    echo npm found successfully
)

REM Set development environment variables
set NODE_ENV=development
set PORT=3001

echo.
echo Environment variables set:
echo - NODE_ENV=%NODE_ENV%
echo - PORT=%PORT%

REM Test basic Node.js functionality
echo.
echo Testing Node.js functionality...
node -e "console.log('Node.js is working!')"

REM Test npm functionality
echo.
echo Testing npm functionality...
npm --version

echo.
echo ========================================
echo   Development Environment Ready!
echo ========================================
echo.
echo You can now run:
echo   npm install sqlite3
echo   node server-fixed.js
echo.
echo Opening development shell...
cmd /k

REM Create a trusted development script
echo Creating trusted development scripts...

REM PowerShell script for development
echo $env:NODE_ENV="development" > dev-setup.ps1
echo $env:PORT="3001" >> dev-setup.ps1
echo Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope Process >> dev-setup.ps1
echo Write-Host "Development environment configured" >> dev-setup.ps1

echo.
echo Development scripts created:
echo - dev-setup.bat (this file)
echo - dev-setup.ps1 (PowerShell version)
echo.
echo To use PowerShell version, run:
echo   powershell -ExecutionPolicy Bypass -File dev-setup.ps1
