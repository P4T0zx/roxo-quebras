@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js nao encontrado. Instale em https://nodejs.org e tente de novo.
  pause
  exit /b
)
if not exist "node_modules\express" call npm install --ignore-scripts
if not exist ".env" (
  copy ".env.example" ".env" >nul
  echo Preencha DB_PASS, ADMIN_USER e ADMIN_PASS, salve e feche o Bloco de Notas.
  start /wait notepad ".env"
)
start "Roxo Servidor - nao feche esta janela" cmd /k "node server.js"
echo Aguardando o servidor iniciar...
set n=0
:wait
curl -s -o nul http://localhost:3000/api/me
if not errorlevel 1 goto ok
set /a n+=1
if %n% geq 30 goto fail
timeout /t 1 >nul
goto wait
:fail
echo.
echo O servidor nao iniciou. Veja o erro na janela "Roxo Servidor".
echo Causas comuns: MySQL desligado ou DB_PASS errada no arquivo .env
pause
exit /b
:ok
start msedge --app=http://localhost:3000
