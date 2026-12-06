@echo off
cd /d "%~dp0"
if exist "%~dp0tools\node\node.exe" (set "NODE=%~dp0tools\node\node.exe") else (set "NODE=node")
echo.
echo   Jardim de Memorias
echo   O jogo vai abrir no navegador em http://127.0.0.1:5173/
echo   Para parar, feche esta janela.
echo.
"%NODE%" node_modules\vite\bin\vite.js --host 127.0.0.1 --open
echo.
echo O servidor parou. Se apareceu algum erro acima, copie e mande para o Claude.
pause
