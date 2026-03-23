@echo off
echo Starting Book Recommendation System...

:: Проверка и запуск backend
if not exist "backend\node_modules" (
    echo Installing backend dependencies...
    cd backend
    call npm install
    cd ..
)
start "Backend" cmd /k "cd backend && npm run dev"

:: Проверка и запуск frontend
if not exist "frontend\node_modules" (
    echo Installing frontend dependencies...
    cd frontend
    call npm install
    cd ..
)
start "Frontend" cmd /k "cd frontend && npm run dev"

echo Both servers are starting...
echo Backend will run at http://localhost:5000
echo Frontend will run at http://localhost:5173
pause