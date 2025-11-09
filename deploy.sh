#!/bin/bash

# Faculty Bridge Deployment Script for AWS EC2
# Run this script on a fresh Ubuntu 22.04 EC2 instance

set -e

echo "🚀 Starting Faculty Bridge deployment..."

# Update system
echo "📦 Updating system packages..."
sudo apt update && sudo apt upgrade -y

# Install Docker
echo "🐳 Installing Docker..."
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker ubuntu
rm get-docker.sh

# Install Docker Compose
echo "🔧 Installing Docker Compose..."
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Install Git
echo "📥 Installing Git..."
sudo apt install git -y

# Clone repository (replace with your actual repo URL)
echo "📂 Cloning repository..."
if [ ! -d "Faculty_project" ]; then
    git clone https://github.com/your-username/Faculty_project.git
fi
cd Faculty_project

# Create environment file
echo "⚙️ Setting up environment..."
if [ ! -f ".env" ]; then
    cp .env.example .env
    echo "📝 Please edit .env file with your production settings:"
    echo "   - Update JWT_SECRET with a secure random string"
    echo "   - Update DB_PASSWORD with a secure password"
    echo "   - Update FRONTEND_URL with your domain/IP"
    echo ""
    echo "Press Enter to continue after editing .env..."
    read -p ""
fi

# Start application
echo "🚀 Starting application..."
docker-compose -f docker-compose.prod.yml up -d --build

# Wait for services to be ready
echo "⏳ Waiting for services to start..."
sleep 30

# Run database migrations and seeds
echo "🗄️ Setting up database..."
docker-compose -f docker-compose.prod.yml exec -T backend npm run migrate
docker-compose -f docker-compose.prod.yml exec -T backend npm run seed

# Check service status
echo "✅ Checking service status..."
docker-compose -f docker-compose.prod.yml ps

# Test health endpoints
echo "🏥 Testing health endpoints..."
if curl -f http://localhost/health > /dev/null 2>&1; then
    echo "✅ Frontend health check passed"
else
    echo "❌ Frontend health check failed"
fi

if curl -f http://localhost:4000/health > /dev/null 2>&1; then
    echo "✅ Backend health check passed"
else
    echo "❌ Backend health check failed"
fi

# Get public IP
PUBLIC_IP=$(curl -s http://checkip.amazonaws.com)

echo ""
echo "🎉 Deployment completed!"
echo ""
echo "📍 Access your application:"
echo "   Frontend: http://$PUBLIC_IP"
echo "   API: http://$PUBLIC_IP:4000"
echo "   Health: http://$PUBLIC_IP:4000/health"
echo ""
echo "👥 Test accounts:"
echo "   Student: alice@example.edu / Student@123"
echo "   Faculty: f001 / Faculty@123"
echo "   Admin: admin / Admin@123"
echo ""
echo "📊 View logs:"
echo "   docker-compose -f docker-compose.prod.yml logs -f"
echo ""
echo "🔄 Update application:"
echo "   git pull && docker-compose -f docker-compose.prod.yml up -d --build"
echo ""

# Optional: Setup basic firewall
read -p "🔒 Do you want to setup basic firewall rules? (y/n): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    sudo ufw allow ssh
    sudo ufw allow 80
    sudo ufw allow 443
    sudo ufw allow 4000
    sudo ufw --force enable
    echo "✅ Firewall configured"
fi

echo "✨ All done! Your Faculty Bridge application is running."