@echo off
title IT Helpdesk Assistant Launcher
echo ========================================================
echo   Starting Enterprise IT Helpdesk AI Assistant
echo ========================================================

echo [1/3] Ingesting knowledge base documents...
python scripts/ingest_documents.py

echo.
echo [2/3] Launching FastAPI Backend Server on http://127.0.0.1:8000...
start "IT Helpdesk - Backend (FastAPI)" cmd /k "python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload"

echo.
echo [3/3] Launching Vite Frontend on http://localhost:5173...
start "IT Helpdesk - Frontend (React + Vite)" cmd /k "cd frontend && npm run dev"

echo.
echo ========================================================
echo   Application is running!
echo   Frontend : http://localhost:5173
echo   Backend  : http://127.0.0.1:8000
echo   API Docs : http://127.0.0.1:8000/docs
echo ========================================================
