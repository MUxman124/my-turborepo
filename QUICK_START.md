# ⚡ Quick Start - Deploy to AWS in 60 Minutes

## 🎯 What You'll Get
- Next.js frontend + Express backend on AWS EC2
- MongoDB Atlas database (free tier)
- HTTPS with auto-renewing SSL
- Auto-deployment on git push

---

## 📋 Step-by-Step (Copy-Paste Ready)

### 1️⃣ MongoDB Atlas (5 min)
1. Go to: https://www.mongodb.com/cloud/atlas/register
2. Create **FREE** M0 cluster
3. Create user → Save password
4. Network Access → Allow 0.0.0.0/0
5. Copy connection string → Save it!

---

### 2️⃣ AWS EC2 (10 min)
1. Login: https://console.aws.amazon.com/ (Region: **us-east-1**)
2. Launch Instance:
   - Ubuntu 22.04
   - t2.micro
   - Create key pair: "mern-key" → Download .pem
   - Security: Allow ports 22, 80, 443, 3000, 5000
3. Save EC2 Public IP

---

### 3️⃣ Connect to EC2 (2 min)

**Windows:**
```powershell
ssh -i C:\path\to\mern-key.pem ubuntu@YOUR_EC2_IP
```

**Mac/Linux:**
```bash
chmod 400 ~/Downloads/mern-key.pem
ssh -i ~/Downloads/mern-key.pem ubuntu@YOUR_EC2_IP
```

---

### 4️⃣ Setup EC2 (10 min)

Copy-paste these commands:

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
sudo apt install -y docker.io
sudo systemctl enable docker
sudo systemctl start docker
sudo usermod -aG docker $USER

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/download/v2.29.1/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Install Nginx
sudo apt install -y nginx

# Install Certbot
sudo apt install -y certbot python3-certbot-nginx

# Configure firewall
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw --force enable

# Reboot
sudo reboot
```

**Reconnect after 1 minute**

---

### 5️⃣ Deploy App (15 min)

```bash
# Create app directory
mkdir ~/app && cd ~/app

# Clone your repo (replace with yours)
git clone https://github.com/YOUR_USERNAME/YOUR_REPO.git .

# Create environment file
nano .env
```

**Paste this (replace values):**
```bash
MONGODB_URI=mongodb+srv://user:pass@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
MONGODB_DB_NAME=PMS
JWT_ACCESS_SECRET=$(openssl rand -base64 32)
JWT_REFRESH_SECRET=$(openssl rand -base64 32)
ACCESS_TOKEN_EXPIRY=15m
REFRESH_TOKEN_EXPIRY=7d
PORT=5000
NODE_ENV=production
LOG_LEVEL=info
FRONTEND_URL=http://YOUR_EC2_IP:3000
NEXT_PUBLIC_API_URL=http://YOUR_EC2_IP:5000
GITHUB_REPOSITORY_OWNER=YOUR_GITHUB_USERNAME
```

**Save:** `Ctrl+X`, `Y`, `Enter`

**Start apps:**
```bash
# Build and start
docker-compose build
docker-compose up -d

# Check status
docker-compose ps

# Test
curl http://localhost:5000/health
```

---

### 6️⃣ Configure Nginx (5 min)

**If using domain:**
```bash
sudo nano /etc/nginx/sites-available/mern-app
```

**Paste this (replace YOUR_DOMAIN):**
```nginx
server {
    listen 80;
    server_name api.YOUR_DOMAIN.com;
    location / {
        proxy_pass http://localhost:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}

server {
    listen 80;
    server_name YOUR_DOMAIN.com www.YOUR_DOMAIN.com;
    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

**Enable:**
```bash
sudo ln -s /etc/nginx/sites-available/mern-app /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl restart nginx
```

**If NO domain (testing only):**
Access via:
- Frontend: `http://YOUR_EC2_IP:3000`
- Backend: `http://YOUR_EC2_IP:5000`

---

### 7️⃣ SSL/HTTPS (5 min) - Only if you have domain

```bash
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com -d api.yourdomain.com
```

Follow prompts → Choose redirect HTTP to HTTPS

Test: `https://yourdomain.com` 🔒

---

### 8️⃣ GitHub Actions (10 min)

**Create GitHub Personal Access Token:**
1. https://github.com/settings/tokens
2. Generate new token (classic)
3. Scopes: `repo`, `write:packages`, `read:packages`
4. Copy token

**Add GitHub Secrets:**
Go to: `Your Repo → Settings → Secrets → Actions`

Add these 4 secrets:
- `EC2_HOST` = Your EC2 IP
- `EC2_USERNAME` = `ubuntu`
- `EC2_SSH_KEY` = Contents of mern-key.pem file
- `GHCR_TOKEN` = Your GitHub token

**Test:**
```bash
# Make any change
git add .
git commit -m "test deployment"
git push origin main

# Watch: GitHub → Actions tab
```

---

## ✅ You're Live!

- **Frontend:** https://yourdomain.com
- **Backend:** https://api.yourdomain.com
- **Auto-deploy:** Every push to main

---

## 🐛 Problems?

**Apps not running:**
```bash
docker-compose logs
docker-compose up -d
```

**Can't SSH:**
- Check security group allows your IP

**502 Error:**
```bash
docker-compose ps  # Check if running
sudo systemctl status nginx  # Check Nginx
```

**GitHub Actions fails:**
- Verify all 4 secrets are correct

---

## 📚 Full Documentation

- **Complete Guide:** `COMPLETE_DEPLOYMENT_STEPS.md`
- **Checklist:** `DEPLOYMENT_CHECKLIST.md`
- **Troubleshooting:** See full guides

---

## 💡 Next Steps

1. Add custom domain
2. Enable SSL/HTTPS
3. Set up monitoring
4. Optimize for production
5. Add CDN for static assets

**Happy Deploying! 🚀**
