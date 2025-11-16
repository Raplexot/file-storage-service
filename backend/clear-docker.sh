#!/bin/bash

echo "⚠️  WARNING: This will delete ALL Docker containers, images, and volumes!"
echo "Press Ctrl+C to cancel, or Enter to continue..."
read

echo "🧹 Stopping all containers..."
docker stop $(docker ps -aq) 2>/dev/null || echo "No containers to stop"

echo "🗑️  Removing all containers..."
docker rm $(docker ps -aq) 2>/dev/null || echo "No containers to remove"

echo "🖼️  Removing all images..."
docker rmi $(docker images -q) 2>/dev/null || echo "No images to remove"

echo "💾 Removing all volumes..."
docker volume rm $(docker volume ls -q) 2>/dev/null || echo "No volumes to remove"

echo "🌐 Pruning networks..."
docker network prune -f

echo "🧽 Final cleanup..."
docker system prune -a --volumes -f

echo "✅ Docker cleanup complete!"