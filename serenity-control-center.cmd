@echo off
setlocal
cd /d "%~dp0"
node scripts\serenity-control-center\control-center.cjs %*
endlocal
