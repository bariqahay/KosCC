# Docker Setup Guide - KosCC Boarding House Management System

Panduan lengkap untuk menjalankan aplikasi menggunakan Docker dan Docker Compose.

## 📋 Prerequisites

- **Docker**: Versi 20.10 atau lebih baru
  - [Install Docker Desktop](https://www.docker.com/products/docker-desktop) (Windows/Mac)
  - [Install Docker Engine](https://docs.docker.com/engine/install/) (Linux)
  
- **Docker Compose**: Versi 2.0 atau lebih baru (sudah termasuk di Docker Desktop)

### Verifikasi Instalasi

```bash
docker --version
docker-compose --version
```

---

## 🚀 Quick Start dengan Docker

### 1. Clone/Buka Project

```bash
cd d:\KosCC\boarding-house-app
```

### 2. Build dan Run dengan Docker Compose

```bash
# Build semua images
docker-compose build

# Jalankan semua services
docker-compose up -d
```

### 3. Inisialisasi Database

```bash
# Jalankan database initialization script di dalam container backend
docker-compose exec backend node init-db.js
```

### 4. Akses Aplikasi

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000/api
- **MySQL**: localhost:3306
- **MongoDB**: localhost:27017

### 5. Stop Services

```bash
# Stop semua services
docker-compose down

# Stop dan hapus volumes (termasuk data)
docker-compose down -v
```

---

## 📦 Docker Compose Architecture

### Services yang Tersedia

```yaml
┌─────────────────────────────────────────────┐
│         Frontend (Port 3000)                │
│      React + Vite (Node 18-Alpine)          │
└─────────┬───────────────────────────────────┘
          │
          ↓
┌─────────────────────────────────────────────┐
│         Backend (Port 5000)                 │
│      Express.js (Node 18-Alpine)            │
└────────┬─────────────────────┬──────────────┘
         │                     │
         ↓                     ↓
    ┌─────────┐           ┌─────────┐
    │ MySQL   │           │ MongoDB │
    │ Port    │           │ Port    │
    │ 3306    │           │ 27017   │
    └─────────┘           └─────────┘
```

### Environment Variables

#### Backend Environment (.env di docker-compose.yml)

```plaintext
NODE_ENV=production
PORT=5000
MYSQL_HOST=mysql
MYSQL_PORT=3306
MYSQL_USER=boarding_user
MYSQL_PASSWORD=boarding_pass123
MYSQL_DATABASE=boarding_house_db
MONGODB_URI=mongodb://admin:admin123@mongodb:27017/boarding_house_logs?authSource=admin
JWT_SECRET=your-secret-key-change-in-production
JWT_EXPIRE=7d
```

#### Frontend Environment (.env di frontend)

```plaintext
VITE_API_URL=http://localhost:5000/api
```

---

## 🔧 Docker Commands

### Build Images

```bash
# Build semua images
docker-compose build

# Build dengan no-cache (force rebuild)
docker-compose build --no-cache

# Build specific service
docker-compose build backend
docker-compose build frontend
```

### Run Services

```bash
# Start services (foreground)
docker-compose up

# Start services (background)
docker-compose up -d

# Start specific service
docker-compose up -d mysql
docker-compose up -d mongodb
docker-compose up -d backend
docker-compose up -d frontend
```

### View Logs

```bash
# View logs semua services
docker-compose logs

# Follow logs (streaming)
docker-compose logs -f

# View logs specific service
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f mysql
docker-compose logs -f mongodb

# View last 100 lines
docker-compose logs --tail=100
```

### Execute Commands di Container

```bash
# Database initialization
docker-compose exec backend node init-db.js

# Access backend shell
docker-compose exec backend sh

# Access MySQL shell
docker-compose exec mysql mysql -u boarding_user -p boarding_house_db

# Access MongoDB shell
docker-compose exec mongodb mongosh --username admin --password admin123
```

### Stop/Remove Services

```bash
# Stop services (preserve data)
docker-compose stop

# Restart services
docker-compose restart

# Remove containers (preserve volumes)
docker-compose down

# Remove containers dan volumes (delete all data)
docker-compose down -v

# Remove containers, volumes, dan images
docker-compose down -v --rmi all
```

### Health Check

```bash
# Check service status
docker-compose ps

# Check specific container
docker-compose exec backend curl http://localhost:5000/api/health
```

---

## 🐛 Troubleshooting

### Port Sudah Terpakai

Jika port 3000, 5000, 3306, atau 27017 sudah digunakan:

**Opsi 1**: Stop aplikasi yang menggunakan port tersebut

```bash
# Windows - Cari process di port tertentu
netstat -ano | findstr :5000

# Kill process
taskkill /PID <PID> /F
```

**Opsi 2**: Ubah port di docker-compose.yml

```yaml
ports:
  - "5001:5000"  # Frontend akan mengakses backend di http://localhost:5001
```

### Database Connection Error

```bash
# Periksa apakah MySQL/MongoDB sudah siap
docker-compose logs mysql
docker-compose logs mongodb

# Restart database services
docker-compose restart mysql mongodb

# Jalankan ulang init-db
docker-compose exec backend node init-db.js
```

### Frontend Tidak Bisa Connect ke Backend

1. Cek backend logs:
   ```bash
   docker-compose logs -f backend
   ```

2. Cek VITE_API_URL di frontend container:
   ```bash
   docker-compose exec frontend cat .env
   ```

3. Test API connection dari frontend container:
   ```bash
   docker-compose exec frontend wget -O- http://backend:5000/api/health
   ```

### Memory/Resource Issues

Jika Docker menggunakan terlalu banyak resource, batasi resource di docker-compose.yml:

```yaml
services:
  backend:
    # ... konfigurasi lain
    deploy:
      resources:
        limits:
          cpus: '0.5'
          memory: 512M
        reservations:
          cpus: '0.25'
          memory: 256M
```

---

## 📝 Production Deployment

### Security Best Practices

1. **Change Default Passwords**

```yaml
# docker-compose.yml
mysql:
  environment:
    MYSQL_ROOT_PASSWORD: ${MYSQL_ROOT_PASSWORD}
    MYSQL_PASSWORD: ${MYSQL_PASSWORD}

mongodb:
  environment:
    MONGO_INITDB_ROOT_PASSWORD: ${MONGO_PASSWORD}
```

2. **Use .env File**

Buat `.env` file di root project:

```plaintext
MYSQL_ROOT_PASSWORD=your-secure-password-here
MYSQL_PASSWORD=your-secure-user-password
MONGO_PASSWORD=your-secure-mongo-password
JWT_SECRET=your-very-long-random-secret-key-minimum-32-chars
```

3. **Update docker-compose.yml**

```bash
docker-compose config  # Verify environment variables
```

### Production Configuration

```yaml
version: '3.8'

services:
  mysql:
    restart: always
    environment:
      MYSQL_ROOT_PASSWORD: ${MYSQL_ROOT_PASSWORD}
    volumes:
      - mysql_data:/var/lib/mysql

  mongodb:
    restart: always
    environment:
      MONGO_INITDB_ROOT_PASSWORD: ${MONGO_PASSWORD}
    volumes:
      - mongodb_data:/data/db

  backend:
    restart: always
    environment:
      JWT_SECRET: ${JWT_SECRET}

  frontend:
    restart: always
```

### Deploy to Production Server

```bash
# SSH ke server
ssh user@your-server.com

# Clone repository
git clone <your-repo>
cd boarding-house-app

# Create .env dengan credentials production
nano .env

# Build dan run
docker-compose up -d

# Setup database
docker-compose exec backend node init-db.js

# Check logs
docker-compose logs -f
```

---

## 📊 Monitoring

### View Resource Usage

```bash
# Real-time resource usage
docker stats

# View container details
docker-compose ps

# Inspect specific container
docker-compose exec backend docker ps
```

### Backup Data

```bash
# Backup MySQL
docker-compose exec mysql mysqldump -u boarding_user -p boarding_house_db > backup.sql

# Backup MongoDB
docker-compose exec mongodb mongodump --username admin --password admin123 --out /tmp/mongo-backup

# Copy backup dari container
docker-compose cp mysql:/tmp/backup.sql ./backup.sql
```

---

## 🔄 Updating Application

### Update Backend Code

```bash
# Pull latest code
git pull

# Rebuild backend
docker-compose build backend

# Restart backend
docker-compose up -d backend

# Check logs
docker-compose logs -f backend
```

### Update Dependencies

```bash
# Update npm packages
docker-compose exec backend npm update

# Rebuild
docker-compose build --no-cache backend
docker-compose up -d backend
```

---

## 📱 Testing di Docker

### Login dengan Demo Account

- **Email**: admin@kos.com
- **Password**: admin123

### API Testing

```bash
# Test backend health
curl http://localhost:5000/api/health

# Login endpoint
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@kos.com","password":"admin123"}'
```

---

## 🛑 Completely Remove Docker Setup

```bash
# Stop dan remove semua containers, volumes, dan images
docker-compose down -v --rmi all

# Verify everything removed
docker ps -a
docker images | grep boarding
```

---

## 📚 Additional Resources

- [Docker Documentation](https://docs.docker.com/)
- [Docker Compose Reference](https://docs.docker.com/compose/compose-file/)
- [Docker Best Practices](https://docs.docker.com/develop/dev-best-practices/)
- [Node.js Docker Best Practices](https://nodejs.org/en/docs/guides/nodejs-docker-webapp/)

---

## 💡 Tips & Tricks

### Menggunakan .dockerignore

Sudah ada di backend/ dan frontend/, file ini mengurangi build context size.

### Multi-stage Builds

Dockerfile menggunakan multi-stage builds untuk mengurangi image size:
- Build stage: Compile dengan semua dev dependencies
- Runtime stage: Hanya production dependencies

### Health Checks

Setiap service memiliki health check untuk memastikan service berjalan dengan baik.

### Networks

Semua services terhubung dalam custom network `boarding-network` untuk komunikasi antar container.

---

**Created**: 2024
**Last Updated**: December 2024
**Version**: 1.0.0
