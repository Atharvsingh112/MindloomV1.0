#!/bin/bash

# Mindloom Local Development Startup Script
# This script sets up and starts the development server

set -e

echo "🚀 Starting Mindloom Development Server..."
echo ""

# Check if .env.local exists
if [ ! -f .env.local ]; then
    echo "⚠️  .env.local not found. Creating from template..."
    cp .env.example .env.local 2>/dev/null || echo "Please create .env.local with your Supabase and Hugging Face keys"
    echo "📝 Please edit .env.local with your API keys before continuing"
    echo ""
    read -p "Press Enter after you've added your keys to .env.local..."
fi

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
    echo ""
fi

# Check if .env.local has placeholder values
if grep -q "your-project-id\|your-anon-key\|your-huggingface" .env.local 2>/dev/null; then
    echo "⚠️  WARNING: .env.local contains placeholder values!"
    echo "   Please update .env.local with your actual Supabase and Hugging Face keys"
    echo ""
    read -p "Press Enter to continue anyway (server may not work properly)..."
fi

echo "✅ Starting Next.js development server..."
echo "🌐 App will be available at: http://localhost:3000"
echo ""
echo "Press Ctrl+C to stop the server"
echo ""

# Start the development server
npm run dev

