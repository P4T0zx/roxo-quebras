@echo off
cd /d "%~dp0"
if not exist node_modules call npm install
if not exist "node_modules\electron\path.txt" node node_modules\electron\install.js
call npm run dist
echo.
echo Pronto! O instalador esta na pasta "dist".
pause
