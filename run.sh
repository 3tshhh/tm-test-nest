#!/bin/bash

# Ticket Master - Startup Script

export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"

echo "Installing dependencies..."
npm install

echo "Checking Redis..."
if ! command -v redis-server &> /dev/null; then
    echo "Redis not found. Install Redis or ensure it's running."
    echo "On macOS: brew install redis && brew services start redis"
    echo "On Linux: sudo apt install redis-server"
fi

echo "Starting development server..."
npm run start:dev
