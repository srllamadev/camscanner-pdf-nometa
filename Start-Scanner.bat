@echo off
setlocal
title PDF Scanner

pushd "%~dp0"
if errorlevel 1 goto directory_error

where node.exe >nul 2>nul
if errorlevel 1 goto missing_node
where npm.cmd >nul 2>nul
if errorlevel 1 goto missing_node

node.exe -e "const [major, minor] = process.versions.node.split('.').map(Number); process.exit(major > 22 || (major === 22 && minor >= 14) ? 0 : 1)"
if errorlevel 1 goto unsupported_node

if not exist "node_modules\.bin\vite.cmd" goto install_dependencies
if not exist "node_modules\.bin\tsc.cmd" goto install_dependencies
goto start_scanner

:install_dependencies
echo Installing dependencies. This may take a few minutes...
call npm.cmd ci
if errorlevel 1 goto install_error

:start_scanner
echo Starting PDF Scanner. Keep this window open while using the app.
echo Press Ctrl+C to stop the server.
call npm.cmd run dev -- --open
if errorlevel 1 goto server_error
popd
exit /b 0

:missing_node
echo Node.js and npm were not found. Install Node.js 22.14 or newer from https://nodejs.org/ and try again.
goto failure

:unsupported_node
echo Node.js 22.14 or newer is required. Update Node.js from https://nodejs.org/ and try again.
goto failure

:install_error
echo Dependency installation failed. Check your internet connection and the error above, then try again.
goto failure

:server_error
echo The scanner could not start. Check the error above and try again.
goto failure

:failure
popd
pause
exit /b 1

:directory_error
echo Could not open the project folder.
pause
exit /b 1
