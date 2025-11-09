#!/bin/bash

echo "🚀 Starting Faculty Bridge..."
echo

# Check if Docker is running
if ! docker info >/dev/null 2>&1; then
    echo "❌ Error: Docker is not running. Please start Docker first."
    exit 1
fi

echo "✅ Docker is running. Starting application..."
echo

# Start the application
docker-compose up --build

echo
echo "🛑 Application stopped."