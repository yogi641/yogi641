@echo off
echo Starting Career Guidance App...
echo.

echo [1/3] Starting Python ML Server...
cd "machine model"
start /B python ml_server.py
cd ..

timeout /t 3
echo [2/3] Starting Node.js Backend...
cd backend
start /B node server.js
cd ..

timeout /t 3
echo [3/3] Starting Frontend...
start /B npm run dev

echo.
echo All services started!
echo - Python ML Server: http://localhost:8000
echo - Node.js Backend: http://localhost:5001
echo - Frontend: http://localhost:5173
echo.
pause
