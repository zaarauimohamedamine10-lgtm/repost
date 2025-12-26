#!/bin/bash

echo "🚀 Starting E-Commerce Platform Development Servers..."
echo ""
echo "Frontend: http://localhost:3080"
echo "Backend:  http://localhost:8000"
echo ""

# Check if concurrent is installed
if ! command -v concurrently &> /dev/null; then
    echo "📦 Installing concurrently..."
    npm install -D concurrently
fi

# Start both servers
npm run dev:all
