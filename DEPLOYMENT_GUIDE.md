# 🚀 Deployment Guide - DewaCloud

Panduan lengkap untuk deploy Boarding House Management System ke DewaCloud.

## 📋 Daftar Isi

- [Prerequisites](#prerequisites)
- [VPS Setup](#vps-setup)
- [Environment Setup](#environment-setup)
- [Application Deployment](#application-deployment)
- [Domain & SSL](#domain--ssl)
- [Reverse Proxy (Nginx)](#reverse-proxy-nginx)
- [Monitoring & Maintenance](#monitoring--maintenance)
- [Troubleshooting](#troubleshooting)

---

## 📦 Prerequisites

### 1. VPS di DewaCloud
- Spesifikasi minimum:
  - **CPU**: 2 Core
  - **RAM**: 4 GB
  - **Storage**: 40 GB SSD
  - **Bandwidth**: Unlimited
- OS: Ubuntu 22.04 LTS (recommended)
- Root access

### 2. Tools Lokal
- Git
- SSH Client (PuTTY untuk Windows, Terminal untuk Mac/Linux)
- Domain name (opsional, tapi recommended)

---

## 🖥️ VPS Setup

### 1. Login ke DewaCloud VPS

**Via SSH (Mac/Linux):**
```bash
ssh root@your_server_ip
```

**Via SSH (Windows dengan PuTTY):**
- Download PuTTY
- Host: `your_server_ip`
- Port: `22`
- Username: `root`

### 2. Update System

```bash
# Update package lists
apt update && apt upgrade -y

# Install basic tools
apt install -y curl wget git build-essential
```

### 3. Install Docker

```bash
# Add Docker repository
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh

# Add current user to docker group
usermod -aG docker $USER

# Verify Docker installation
docker --version
docker-compose --version
```

### 4. Install Docker Compose (if needed)

```bash
# Download latest Docker Compose
curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose

# Make executable
chmod +x /usr/local/bin/docker-compose

# Verify
docker-compose --version
```

### 5. Install Nginx (Reverse Proxy)

```bash
apt install -y nginx

# Enable Nginx
systemctl enable nginx
systemctl start nginx
```

### 6. Install Certbot (SSL Certificate)

```bash
apt install -y certbot python3-certbot-nginx

# Verify
certbot --version
```

---

## 🔧 Environment Setup

### 1. Clone Repository

```bash
# Create app directory
mkdir -p /var/www
cd /var/www

# Clone repository
git clone https://github.com/your-username/boarding-house-app.git
cd boarding-house-app
```

### 2. Create Environment Files

**Backend .env:**
```bash
cat > backend/.env << 'EOF'
PORT=5000
NODE_ENV=production
JWT_SECRET=your-very-long-random-secret-key-minimum-32-characters-change-this

# MySQL Configuration
DB_HOST=mysql
DB_PORT=3306
DB_USER=boarding_user
DB_PASSWORD=your-secure-mysql-password
DB_NAME=boarding_house_db

# MongoDB Configuration
MONGODB_URI=mongodb://admin:your-secure-mongo-password@mongodb:27017/boarding_house_logs?authSource=admin

# JWT Expiry
JWT_EXPIRES_IN=7d

# File Upload
MAX_FILE_SIZE=5000000
EOF
```

### 3. Update docker-compose.yml

Edit `docker-compose.yml` dan update:

```yaml
services:
  mysql:
    environment:
      MYSQL_ROOT_PASSWORD: your-secure-root-password
      MYSQL_USER: boarding_user
      MYSQL_PASSWORD: your-secure-mysql-password
    ports:
      - "127.0.0.1:3306:3306"  # Hanya accessible dari localhost

  mongodb:
    environment:
      MONGO_INITDB_ROOT_PASSWORD: your-secure-mongo-password
    ports:
      - "127.0.0.1:27017:27017"  # Hanya accessible dari localhost

  frontend:
    build:
      args:
        VITE_API_URL: https://your-domain.com/api

  # Tambahkan health checks
  backend:
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:5000/api/health"]
      interval: 30s
      timeout: 10s
      retries: 3
```

### 4. Set Permissions

```bash
# Set proper permissions
chmod 600 backend/.env
chown -R 1000:1000 /var/www/boarding-house-app
```

---

## 🚀 Application Deployment

### 1. Build Docker Images

```bash
cd /var/www/boarding-house-app

# Build images (ini bisa 10-15 menit)
docker-compose build --no-cache

# Verify images created
docker images | grep boarding
```

### 2. Start Services

```bash
# Start all services in background
docker-compose up -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f
```

### 3. Initialize Database

```bash
# Wait untuk MySQL healthy (~30 detik)
sleep 30

# Initialize MySQL
docker-compose exec backend node init-db.js

# Initialize MongoDB
docker-compose exec backend node init-mongodb.js

# Verify
docker-compose logs backend
```

### 4. Test Backend API

```bash
# Test health endpoint
curl http://localhost:5000/api/health

# Test login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@kos.com","password":"admin123"}'
```

---

## 🌐 Domain & SSL

### 1. Point Domain ke VPS

Di registrar domain Anda (Namecheap, GoDaddy, etc):
- **A Record**: `your-domain.com` → `VPS_IP_ADDRESS`
- **CNAME Record**: `www.your-domain.com` → `your-domain.com`

Tunggu 24-48 jam untuk DNS propagation.

### 2. Verify Domain Connection

```bash
# Test dari VPS
curl -I http://your-domain.com

# Atau ping
ping your-domain.com
```

### 3. Get SSL Certificate (Let's Encrypt)

```bash
# Jalankan Certbot
certbot certonly --standalone -d your-domain.com -d www.your-domain.com

# Certificate akan disimpan di:
# /etc/letsencrypt/live/your-domain.com/
```

### 4. Setup Auto-Renewal

```bash
# Enable auto-renewal
certbot renew --dry-run

# Add cron job
(crontab -l; echo "0 3 * * * /usr/bin/certbot renew --quiet") | crontab -
```

---

## 🔄 Reverse Proxy (Nginx)

### 1. Create Nginx Config

```bash
cat > /etc/nginx/sites-available/boarding-house << 'EOF'
upstream backend {
    server 127.0.0.1:5000;
}

upstream frontend {
    server 127.0.0.1:3002;
}

# Redirect HTTP to HTTPS
server {
    listen 80;
    listen [::]:80;
    server_name your-domain.com www.your-domain.com;
    
    return 301 https://$server_name$request_uri;
}

# HTTPS Server
server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name your-domain.com www.your-domain.com;

    # SSL Certificates
    ssl_certificate /etc/letsencrypt/live/your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;

    # SSL Configuration
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;

    # Security headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;

    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_types text/plain text/css text/xml text/javascript 
               application/x-javascript application/xml+rss 
               application/json application/javascript;

    # API Proxy
    location /api/ {
        proxy_pass http://backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # Timeout settings
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    # Frontend
    location / {
        proxy_pass http://frontend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # Static files caching
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Deny access to hidden files
    location ~ /\. {
        deny all;
        access_log off;
        log_not_found off;
    }
}
EOF
```

### 2. Enable Nginx Config

```bash
# Create symlink
ln -s /etc/nginx/sites-available/boarding-house /etc/nginx/sites-enabled/

# Test Nginx config
nginx -t

# Restart Nginx
systemctl restart nginx
```

### 3. Verify Setup

```bash
# Check Nginx status
systemctl status nginx

# View logs
tail -f /var/log/nginx/access.log
tail -f /var/log/nginx/error.log
```

---

## 📊 Monitoring & Maintenance

### 1. Check Application Status

```bash
# View all container status
docker-compose ps

# View logs (realtime)
docker-compose logs -f

# View specific service logs
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f mysql
```

### 2. Monitor System Resources

```bash
# Install htop
apt install -y htop

# View system usage
htop

# Or check Docker stats
docker stats
```

### 3. Backup Database

```bash
# Create backup directory
mkdir -p /backups

# Backup MySQL
docker-compose exec mysql mysqldump -u boarding_user -pboarding_pass123 boarding_house_db > /backups/mysql_$(date +%Y%m%d).sql

# Backup MongoDB
docker-compose exec mongodb mongodump --username admin --password admin123 --out /backups/mongodb_$(date +%Y%m%d)
```

### 4. Setup Automated Backups

```bash
# Create backup script
cat > /usr/local/bin/backup-boarding-house.sh << 'EOF'
#!/bin/bash

BACKUP_DIR="/backups"
DATE=$(date +%Y%m%d_%H%M%S)

# Backup MySQL
cd /var/www/boarding-house-app
docker-compose exec -T mysql mysqldump -u boarding_user -pboarding_pass123 boarding_house_db > $BACKUP_DIR/mysql_$DATE.sql

# Backup MongoDB
docker-compose exec -T mongodb mongodump --username admin --password admin123 --out $BACKUP_DIR/mongodb_$DATE

# Keep only last 7 days
find $BACKUP_DIR -name "mysql_*.sql" -mtime +7 -delete
find $BACKUP_DIR -name "mongodb_*" -mtime +7 -exec rm -rf {} \;

echo "Backup completed at $DATE"
EOF

# Make executable
chmod +x /usr/local/bin/backup-boarding-house.sh

# Add to crontab (daily at 2 AM)
(crontab -l; echo "0 2 * * * /usr/local/bin/backup-boarding-house.sh") | crontab -
```

---

## 🔄 Update Application

### 1. Pull Latest Changes

```bash
cd /var/www/boarding-house-app

# Fetch latest code
git fetch origin
git pull origin main
```

### 2. Rebuild & Restart

```bash
# Rebuild images
docker-compose build --no-cache

# Restart services
docker-compose down
docker-compose up -d

# View logs
docker-compose logs -f
```

### 3. Database Migrations (jika ada)

```bash
# Jika ada perubahan database
docker-compose exec backend npm run migrate
```

---

## 🐛 Troubleshooting

### Container Won't Start

```bash
# Check logs
docker-compose logs

# Rebuild image
docker-compose build --no-cache service_name

# Restart service
docker-compose restart service_name
```

### Database Connection Error

```bash
# Verify MySQL is running
docker-compose logs mysql

# Test MySQL connection
docker-compose exec backend mysql -h mysql -u boarding_user -p boarding_house_db -e "SELECT 1;"

# Restart MySQL
docker-compose restart mysql
```

### Nginx SSL Certificate Error

```bash
# Renew certificate immediately
certbot renew --force-renewal

# Check certificate status
certbot certificates

# Check Nginx config
nginx -t

# Restart Nginx
systemctl restart nginx
```

### Out of Disk Space

```bash
# Check disk usage
df -h

# Clean Docker unused resources
docker system prune -a

# Remove old backups
find /backups -mtime +30 -delete
```

### Port Already in Use

```bash
# Find process using port
lsof -i :5000
lsof -i :3000
lsof -i :3306
lsof -i :27017

# Kill process
kill -9 PID
```

---

## 📈 Performance Optimization

### 1. Enable Caching

Update docker-compose.yml:
```yaml
backend:
  environment:
    NODE_ENV: production
    CACHE_ENABLED: "true"
```

### 2. Database Indexing

```bash
# Optimize MySQL tables
docker-compose exec mysql mysql -u boarding_user -pboarding_pass123 boarding_house_db -e "OPTIMIZE TABLE users, rooms, tenants, payments;"
```

### 3. CDN Setup (Optional)

- Gunakan Cloudflare untuk CDN dan DDoS protection
- Setup di domain registrar Anda

### 4. Load Balancing (If Needed)

Untuk multiple servers, setup:
- Nginx Load Balancer
- Database Replication
- Redis untuk session caching

---

## 🔐 Security Hardening

### 1. Firewall Setup

```bash
# Install UFW
apt install -y ufw

# Allow ports
ufw default deny incoming
ufw default allow outgoing
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp

# Enable firewall
ufw enable
```

### 2. Fail2Ban (Brute Force Protection)

```bash
# Install fail2ban
apt install -y fail2ban

# Enable and start
systemctl enable fail2ban
systemctl start fail2ban
```

### 3. Change Default Credentials

**WAJIB - Jangan skip!**

```bash
# Update backend .env
- JWT_SECRET (change to long random string)
- MYSQL_PASSWORD (change to strong password)
- MONGO_PASSWORD (change to strong password)

# Rebuild
docker-compose build --no-cache
docker-compose restart
```

### 4. Disable Root SSH Login

```bash
# Edit SSH config
nano /etc/ssh/sshd_config

# Change line:
# PermitRootLogin no

# Restart SSH
systemctl restart ssh
```

---

## 📊 Monitoring Tools (Optional)

### 1. Install Portainer (Docker Management UI)

```bash
docker run -d -p 8000:8000 -p 9000:9000 \
  --name=portainer --restart=always \
  -v /var/run/docker.sock:/var/run/docker.sock \
  -v portainer_data:/data \
  portainer/portainer-ce:latest
```

Access di: `http://VPS_IP:9000`

### 2. Install Prometheus + Grafana

Untuk advanced monitoring (optional untuk production)

---

## ✅ Deployment Checklist

- [ ] VPS setup dengan OS terbaru
- [ ] Docker & Docker Compose installed
- [ ] Domain pointed ke VPS IP
- [ ] SSL certificate issued
- [ ] Nginx configured & running
- [ ] Environment variables configured
- [ ] Docker images built
- [ ] Services running (docker-compose ps shows all Up)
- [ ] Database initialized (init-db.js ran successfully)
- [ ] API tested (curl /api/health)
- [ ] Frontend accessible via domain
- [ ] SSL certificate working (https)
- [ ] Firewall configured
- [ ] Backup script setup
- [ ] Default credentials changed
- [ ] Monitoring setup (optional)

---

## 📞 Support & Resources

- DewaCloud: https://dewacloud.com
- Docker Docs: https://docs.docker.com
- Nginx Docs: https://nginx.org/en/docs/
- Let's Encrypt: https://letsencrypt.org

---

**Last Updated**: December 2024
**Version**: 1.0.0
