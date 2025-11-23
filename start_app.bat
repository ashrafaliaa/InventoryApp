@echo off
echo Starting Inventory System...

echo Starting Backend Server...
start "Inventory Backend" cmd /k "cd server && node index.js"

echo Starting Frontend Client...
start "Inventory Frontend" cmd /k "cd client && npm run dev"

echo.
echo Servers are starting...
echo Backend: http://localhost:3001
echo Frontend: http://localhost:5173
echo.
echo Please wait a moment for the browser to open or navigate to http://localhost:5173 manually.
pause
