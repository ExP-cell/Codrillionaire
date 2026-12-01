@echo off
setlocal EnableExtensions

title Codrillion - C Edition Launcher

set "APP_DIR=%~dp0"
if exist "%APP_DIR%package.json" goto :found_app
if exist "%APP_DIR%Codrillion\package.json" set "APP_DIR=%APP_DIR%Codrillion\"
if exist "%APP_DIR%package.json" goto :found_app

echo [ERROR] Could not find package.json in "%APP_DIR%".
pause
exit /b 1

:found_app
where node >nul 2>&1
if %errorlevel% equ 0 goto :found_node

set "NODE_DIR="
if exist "%ProgramFiles%\nodejs\node.exe" set "NODE_DIR=%ProgramFiles%\nodejs"
if not defined NODE_DIR if exist "%ProgramFiles(x86)%\nodejs\node.exe" set "NODE_DIR=%ProgramFiles(x86)%\nodejs"
if not defined NODE_DIR if exist "%LocalAppData%\Programs\nodejs\node.exe" set "NODE_DIR=%LocalAppData%\Programs\nodejs"
if not defined NODE_DIR if exist "%LocalAppData%\Volta\bin\node.exe" set "NODE_DIR=%LocalAppData%\Volta\bin"
if not defined NODE_DIR if exist "%USERPROFILE%\.volta\bin\node.exe" set "NODE_DIR=%USERPROFILE%\.volta\bin"
if not defined NODE_DIR if exist "%AppData%\nvm\current\node.exe" set "NODE_DIR=%AppData%\nvm\current"

if not defined NODE_DIR goto :node_missing
set "PATH=%NODE_DIR%;%PATH%"

:found_node
where npm.cmd >nul 2>&1
if %errorlevel% neq 0 goto :npm_missing

cd /d "%APP_DIR%"

if exist "node_modules" goto :start_app
echo [INFO] Installing dependencies in "%APP_DIR%"...
call npm.cmd install
if %errorlevel% neq 0 goto :install_failed

:start_app
echo [INFO] Starting Codrillion dev server at http://localhost:3000 ...
start "" /b cmd /c "timeout /t 3 /nobreak >nul && start "" http://localhost:3000"
call npm.cmd run dev
if %errorlevel% neq 0 goto :dev_failed
goto :eof

:node_missing
echo [ERROR] Node.js was not found in PATH or standard install locations.
echo Please install Node.js from https://nodejs.org/ and try again.
pause
exit /b 1

:npm_missing
echo [ERROR] npm.cmd was not found. Please reinstall Node.js from https://nodejs.org/.
pause
exit /b 1

:install_failed
echo [ERROR] npm install failed. Check the output above for details.
pause
exit /b 1

:dev_failed
echo [ERROR] The development server exited with an error.
pause
exit /b 1
