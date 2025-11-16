#!/bin/bash

echo "🚀 Starting File Storage Service..."
echo ""

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    exit 1
fi


echo "✅ Docker and Docker Compose are installed"
echo ""

# Build and start services
echo "📦 Building and starting services..."
sudo docker-compose build
sudo docker-compose up

echo ""
echo "✅ Services started!"
echo ""
echo "🌐 Frontend: http://localhost:3000"
echo "🔌 Backend API: http://localhost:4000/api"
echo "📚 API Docs: http://localhost:4000/api-docs"