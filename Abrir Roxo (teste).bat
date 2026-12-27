@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo O Node.js nao foi encontrado. Instale em https://nodejs.org e tente de novo.
  pause
  exit /b
)
if not exist node_modules call npm install
if not exist "node_modules\electron\path.txt" (
  echo Baixando o Electron, aguarde alguns minutos...
  node node_modules\electron\install.js
)
if not exist "node_modules\electron\path.txt" (
  echo.
  echo FALHA ao baixar o Electron. Verifique a internet e o antivirus e tente de novo.
  pause
  exit /b
)
echo Abrindo o Roxo...
call npm run app
echo.
echo O app foi encerrado. Se houve erro, ele aparece acima.
pause
