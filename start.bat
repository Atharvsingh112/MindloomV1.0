@echo off
REM Mindloom Local Development Startup Script for Windows
REM This script sets up and starts the development server

echo 🚀 Starting Mindloom Development Server...
echo.

REM Check if .env.local exists
if not exist .env.local (
    echo ⚠️  .env.local not found. Creating from template...
    copy .env.example .env.local 2>nul
    echo 📝 Please edit .env.local with your Supabase and Hugging Face keys
    echo.
    pause
)

REM Check if node_modules exists
if not exist node_modules (
    echo 📦 Installing dependencies...
    call npm install
    echo.
)

echo ✅ Starting Next.js development server...
echo 🌐 App will be available at: http://localhost:3000
echo.
echo Press Ctrl+C to stop the server
echo.

REM Start the development server
call npm run dev

