@echo off
REM ─── Start all FEMS backend services, each in its own terminal window ───
REM Run from the backend/ directory:  npm run dev   (or double-click this file)

cd /d "%~dp0.."

echo Starting FEMS backend services...

start "FEMS api-gateway"          cmd /k "npm run dev:gateway"
start "FEMS auth-service"         cmd /k "npm run dev:auth"
start "FEMS customer-service"     cmd /k "npm run dev:customer"
start "FEMS extinguisher-service" cmd /k "npm run dev:extinguisher"
start "FEMS notification-service" cmd /k "npm run dev:notification"
start "FEMS maintenance-service"  cmd /k "npm run dev:maintenance"
start "FEMS escalation-service"   cmd /k "npm run dev:escalation"
start "FEMS reporting-service"    cmd /k "npm run dev:reporting"

echo.
echo All 8 services launching in separate windows.
echo Gateway:  http://localhost:4000/health
