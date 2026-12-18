@echo off
rem torlink-hu indito (Windows). Elso inditaskor telepiti a torlnk-et.
cd /d "%~dp0"
if not exist node_modules\torlnk (
  node scripts\setup.mjs || exit /b 1
)
node server.mjs --open %*
