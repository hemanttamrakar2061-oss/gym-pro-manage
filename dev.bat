@echo off
setlocal enabledelayedexpansion

:: ── GymPro Nepal dev script (Windows) ─────────────────────────────────────
set "ROOT=%~dp0"
set "BACKEND=%ROOT%backend"
set "FRONTEND=%ROOT%frontend"
set "MODE=%~1"
if "%MODE%"=="" set "MODE=dev"

:: ── check node/npm ─────────────────────────────────────────────────────────
where node >nul 2>&1 || (
    echo [gym] ERROR: Node.js not found. Install from https://nodejs.org
    exit /b 1
)
where npm >nul 2>&1 || (
    echo [gym] ERROR: npm not found.
    exit /b 1
)
for /f "tokens=*" %%v in ('node -e "process.stdout.write(process.versions.node)"') do (
    echo [gym] Node %%v
)

:: ── route to command ───────────────────────────────────────────────────────
if /i "%MODE%"=="install" goto :install
if /i "%MODE%"=="seed"    goto :seed
if /i "%MODE%"=="test"    goto :test
if /i "%MODE%"=="build"   goto :build
if /i "%MODE%"=="stop"    goto :stop
if /i "%MODE%"=="dev"     goto :dev
if /i "%MODE%"=="help"    goto :usage
echo [gym] Unknown command: %MODE%
goto :usage

:: ── find a free TCP port starting from %1 ──────────────────────────────────
:find_free_port
set "_p=%~1"
:_port_loop
netstat -an 2>nul | findstr /r ":%_p% " >nul 2>&1
if not errorlevel 1 (
    set /a "_p+=1"
    goto :_port_loop
)
set "FREE_PORT=%_p%"
goto :eof

:: ── create .env if missing ─────────────────────────────────────────────────
:ensure_env
:: %1 = backend port, %2 = frontend port
if not exist "%BACKEND%\.env" (
    echo [gym] .env not found in backend\ -- creating defaults...
    (
        echo JWT_SECRET=gympro-dev-secret-change-in-production
        echo FRONTEND_URL=http://localhost:%~2
        echo DATABASE_PATH=./src/database/gympro.db
        echo PORT=%~1
    ) > "%BACKEND%\.env"
    echo [gym] Created backend\.env with defaults.
)
goto :eof

:: ── install ────────────────────────────────────────────────────────────────
:install
call :ensure_env 5000 5173
echo [gym] Installing backend dependencies...
pushd "%BACKEND%" && npm install --silent && popd
echo [gym] Installing frontend dependencies...
pushd "%FRONTEND%" && npm install --silent && popd
echo [gym] Dependencies installed.
goto :eof

:: ── seed ───────────────────────────────────────────────────────────────────
:seed
call :install
echo [gym] Seeding database...
pushd "%BACKEND%" && npm run seed && popd
echo [gym] Database seeded.
goto :eof

:: ── test ───────────────────────────────────────────────────────────────────
:test
call :install
echo [gym] Running backend tests...
pushd "%BACKEND%" && npm test && popd
goto :eof

:: ── build ──────────────────────────────────────────────────────────────────
:build
call :install
echo [gym] Building frontend for production...
pushd "%FRONTEND%" && npm run build && popd
echo [gym] Frontend built --^> frontend\dist\
goto :eof

:: ── stop ───────────────────────────────────────────────────────────────────
:stop
echo [gym] Stopping GymPro servers...
taskkill /f /im node.exe >nul 2>&1 && echo [gym] Stopped node processes. || echo [gym] No node processes found.
goto :eof

:: ── dev ────────────────────────────────────────────────────────────────────
:dev
:: find free ports
call :find_free_port 5000
set "BP=%FREE_PORT%"
call :find_free_port 5173
set "FP=%FREE_PORT%"

if not "%BP%"=="5000" echo [gym] Port 5000 in use -- using backend port %BP% instead.
if not "%FP%"=="5173" echo [gym] Port 5173 in use -- using frontend port %FP% instead.

call :ensure_env %BP% %FP%
call :install

echo [gym] Seeding database...
pushd "%BACKEND%" && npm run seed && popd
echo [gym] Database seeded.

echo.
echo [gym] Starting backend on http://localhost:%BP% ...
start "GymPro Backend" /min cmd /c "cd /d "%BACKEND%" && set PORT=%BP% && npm run dev"

echo [gym] Starting frontend on http://localhost:%FP% ...
start "GymPro Frontend" /min cmd /c "cd /d "%FRONTEND%" && set VITE_API_URL=http://localhost:%BP% && set VITE_SOCKET_URL=http://localhost:%BP% && npm run dev -- --port %FP%"

:: wait a moment then open browser
timeout /t 5 /nobreak >nul
echo.
echo [gym] GymPro Nepal is running!
echo.
echo   Frontend:   http://localhost:%FP%
echo   Backend:    http://localhost:%BP%
echo.
echo   Admin:      admin@gympro.com    / Admin@123
echo   Trainer:    trainer1@gympro.com / Trainer@123
echo   Member:     member1@gympro.com  / Member@123
echo.
echo   Close the Backend and Frontend windows to stop, or run:
echo     dev.bat stop
echo.
start http://localhost:%FP%
goto :eof

:: ── usage ──────────────────────────────────────────────────────────────────
:usage
echo.
echo Usage: dev.bat [dev^|build^|seed^|test^|install^|stop]
echo.
echo   dev      Install deps, seed DB, start backend + frontend (default)
echo   build    Install deps, build frontend to dist\
echo   seed     Install deps, seed the database
echo   test     Install deps, run backend tests
echo   install  Install dependencies only
echo   stop     Kill all node.exe processes (stops servers)
echo.
exit /b 0
