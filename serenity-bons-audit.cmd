@echo off
setlocal
cd /d "%~dp0"

echo Iniciando auditoria Serenity Bons Audit...
echo Nenhuma correcao ou publicacao sera executada.
echo.

if not exist scripts\voucher-audit\node_modules (
  echo Instalando ferramentas isoladas...
  pushd scripts\voucher-audit
  call npm install
  call npm run install-browsers
  popd
)

pushd scripts\voucher-audit
call npm run audit
popd

python scripts\voucher-audit\audit_artifacts.py

echo.
echo Relatorio: scripts\voucher-audit\reports\index.html
endlocal
