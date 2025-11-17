#!/bin/bash

# ================================================================
# EC2 Initial Setup Script for MERN Stack Deployment
# ================================================================
# This script sets up a fresh Ubuntu EC2 instance with:
# - Docker & Docker Compose
# - Nginx
# - Certbot for SSL
# - Required firewall rules
# 
# Usage: Run this script on your EC2 instance after first login
# bash setup-ec2.sh
# ================================================================

set -e  # Exit on any error

echo "🚀 Starting EC2 setup for MERN Stack deployment..."
echo ""

# ================================================================
# 1. Update System
# ================================================================
echo "📦 Step 1/8: Updating system packages..."
sudo apt update && sudo apt upgrade -y
echo "✅ System updated"
echo ""

# ================================================================
# 2. Install Docker
# ================================================================
echo "🐳 Step 2/8: Installing Docker..."
sudo apt install -y apt-transport-https ca-certificates curl software-properties-common
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /usr/share/keyrings/docker-archive-keyring.gpg
echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/docker-archive-keyring.gpg] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io
sudo systemctl enable docker
sudo systemctl start docker
sudo usermod -aG docker $USER
echo "✅ Docker installed"
echo ""

# ================================================================
# 3. Install Docker Compose
# ================================================================
echo "🔧 Step 3/8: Installing Docker Compose..."
sudo curl -L "https://github.com/docker/compose/releases/download/v2.29.1/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose
docker-compose --version
echo "✅ Docker Compose installed"
echo ""

# ================================================================
# 4. Install Nginx
# ================================================================
echo "🌐 Step 4/8: Installing Nginx..."
sudo apt install -y nginx
sudo systemctl enable nginx
sudo systemctl start nginx
echo "✅ Nginx installed and started"
echo ""

# ================================================================
# 5. Install Certbot for SSL
# ================================================================
echo "🔐 Step 5/8: Installing Certbot for SSL certificates..."
sudo apt install -y certbot python3-certbot-nginx
echo "✅ Certbot installed"
echo ""

# ================================================================
# 6. Configure Firewall (UFW)
# ================================================================
echo "🔥 Step 6/8: Configuring firewall..."
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw --force enable
echo "✅ Firewall configured"
echo ""

# ================================================================
# 7. Create Application Directory
# ================================================================
echo "📁 Step 7/8: Creating application directory..."
mkdir -p ~/app
cd ~/app
echo "✅ Application directory created at ~/app"
echo ""

# ================================================================
# 8. Install GitHub CLI (optional but useful)
# ================================================================
echo "🐙 Step 8/8: Installing GitHub CLI..."
curl -fsSL https://cli.github.com/packages/githubcli-archive-keyring.gpg | sudo dd of=/usr/share/keyrings/githubcli-archive-keyring.gpg
sudo chmod go+r /usr/share/keyrings/githubcli-archive-keyring.gpg
echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/githubcli-archive-keyring.gpg] https://cli.github.com/packages stable main" | sudo tee /etc/apt/sources.list.d/github-cli.list > /dev/null
sudo apt update
sudo apt install -y gh
echo "✅ GitHub CLI installed"
echo ""

# ================================================================
# Setup Complete
# ================================================================
echo "=========================================="
echo "✅ EC2 SETUP COMPLETE!"
echo "=========================================="
echo ""
echo "📋 Next Steps:"
echo ""
echo "1. REBOOT THE SERVER (to apply Docker group changes):"
echo "   sudo reboot"
echo ""
echo "2. After reboot, verify Docker works without sudo:"
echo "   docker ps"
echo ""
echo "3. Set up your environment variables:"
echo "   nano ~/app/.env"
echo ""
echo "4. Copy your nginx configuration:"
echo "   sudo nano /etc/nginx/sites-available/mern-app"
echo ""
echo "5. Enable the nginx site:"
echo "   sudo ln -s /etc/nginx/sites-available/mern-app /etc/nginx/sites-enabled/"
echo "   sudo nginx -t"
echo "   sudo systemctl restart nginx"
echo ""
echo "6. Generate SSL certificates (after DNS is configured):"
echo "   sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com -d api.yourdomain.com"
echo ""
echo "=========================================="
