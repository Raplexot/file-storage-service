#!/bin/bash

echo "╔══════════════════════════════════════════════════╗"
echo "║     🧹 Docker Complete Cleanup                   ║"
echo "╚══════════════════════════════════════════════════╝"
echo ""
echo "⚠️  WARNING: This will delete ALL Docker resources:"
echo "   - All containers"
echo "   - All images" 
echo "   - All volumes"
echo "   - All networks"
echo "   - All build cache"
echo ""
echo "Press Ctrl+C to cancel, or Enter to continue..."
read

echo ""
echo "🛑 Stopping all containers..."
sudo docker stop $(sudo docker ps -aq) 2>/dev/null || echo "   No containers to stop"

echo "🗑️  Removing all containers..."
sudo docker rm $(sudo docker ps -aq) 2>/dev/null || echo "   No containers to remove"

echo "🖼️  Removing all images..."
sudo docker rmi $(sudo docker images -q) -f 2>/dev/null || echo "   No images to remove"

echo "💾 Removing all volumes..."
sudo docker volume rm $(sudo docker volume ls -q) 2>/dev/null || echo "   No volumes to remove"

echo "🌐 Pruning networks..."
sudo docker network prune -f

echo "🧹 Final cleanup..."
sudo docker system prune -a --volumes -f

echo ""
echo "╔══════════════════════════════════════════════════╗"
echo "║         ✅ Docker Cleanup Complete!              ║"
echo "╚══════════════════════════════════════════════════╝"
echo ""
echo "You can now run 'sudo ./start.sh' for a fresh installation"