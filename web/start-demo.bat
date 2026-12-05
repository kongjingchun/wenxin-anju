@echo off
cd /d %~dp0
where docker >nul 2>nul
if %ERRORLEVEL%==0 (
  docker info >nul 2>nul
  if %ERRORLEVEL%==0 (
    echo Starting with Docker on http://localhost:8080 ...
    docker compose up --build -d
    start http://localhost:8080
    goto :eof
  )
)

where node >nul 2>nul
if %ERRORLEVEL%==0 (
  if not exist node_modules (
    echo Installing dependencies...
    call npm install
  )
  if not exist dist (
    echo Building...
    call npm run build
  )
  echo Starting preview on http://localhost:4173 ...
  start http://localhost:4173
  call npm run preview
  goto :eof
)

echo Please install Docker Desktop or Node.js first.
pause
