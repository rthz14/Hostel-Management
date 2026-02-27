# Hostel Management - Production Deployment Guide (Linux Server)

## Prerequisites

- **Linux Server**: Ubuntu 20.04 LTS or higher
- **Root or sudo access**
- **Domain name** (optional)
- **SSL Certificate** (ACME/Let's Encrypt)

---

## Server Setup

### 1. Update System

```bash
sudo apt update
sudo apt upgrade -y
sudoapt autoremove -y
```

### 2. Install Docker & Docker Compose

```bash
# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Add current user to docker group
sudo usermod -aG docker $USER
newgrp docker

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/download/v2.20.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Verify installations
docker --version
docker-compose --version
```

### 3. Install Git

```bash
sudo apt install -y git
```

### 4. Create Application User

```bash
sudo useradd -m -s /bin/bash hostelops
sudo usermod -aG docker hostelops
```

---

## Application Deployment

### 1. Clone Repository

```bash
sudo mkdir -p /var/www/hostelops
sudo chown hostelops:hostelops /var/www/hostelops
cd /var/www/hostelops

# Clone your repository
git clone <your-repo-url> .
```

### 2. Configure Environment

```bash
# Copy environment template
cp .env.example .env

# Edit environment variables
sudo nano .env
```

**Production .env Configuration:**

```bash
# Backend
NODE_ENV=production
PORT=5000

# MongoDB Atlas (Recommended for production)
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/hostelops?retryWrites=true&w=majority

# JWT Secret (CHANGE THIS!)
JWT_SECRET=generate_a_strong_random_key_here_min_32_chars

# Frontend URL
FRONTEND_URL=https://yourdomain.com

# MongoDB (if using local)
MONGO_USER=admin
MONGO_PASSWORD=$(openssl rand -base64 32)

# Optional: Container registry authentication
DOCKER_USERNAME=your_docker_username
DOCKER_PASSWORD=your_docker_password
```

### 3. Create SSL Certificate (Let's Encrypt)

```bash
# Install Certbot
sudo apt install -y certbot python3-certbot-nginx

# Generate SSL certificate
sudo certbot certonly --standalone -d yourdomain.com -d www.yourdomain.com

# Update nginx.conf with SSL settings
```

**Updated nginx.conf with SSL:**

```nginx
server {
    listen 443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

    # SSL Configuration
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;

    # ... rest of nginx config ...
}

# Redirect HTTP to HTTPS
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    return 301 https://$server_name$request_uri;
}
```

### 4. Update docker-compose.yml for Production

```yaml
version: '3.9'

services:
  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    container_name: hostelops-backend
    ports:
      - "127.0.0.1:5000:5000"  # Only localhost access
    environment:
      NODE_ENV: production
      MONGODB_URI: ${MONGODB_URI}
      JWT_SECRET: ${JWT_SECRET}
    restart: always
    networks:
      - hostelops-prod

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    container_name: hostelops-frontend
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./frontend/nginx.conf:/etc/nginx/conf.d/default.conf
      - /etc/letsencrypt:/etc/letsencrypt  # SSL certificates
    depends_on:
      - backend
    restart: always
    networks:
      - hostelops-prod

networks:
  hostelops-prod:
    driver: bridge
```

---

## Deploy Application

### 1. Build and Start Services

```bash
cd /var/www/hostelops

# Build images
docker-compose build

# Start services
docker-compose up -d

# Verify services are running
docker-compose ps
```

### 2. Monitor Logs

```bash
# View all logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f backend
docker-compose logs -f frontend
```

### 3. Verify Health

```bash
# Check backend health
curl http://localhost:5000/health

# Check frontend (through proxy)
curl http://localhost/health
```

---

## Firewall Configuration

### Configure UFW (Ubuntu Firewall)

```bash
# Enable firewall
sudo ufw enable

# Allow SSH
sudo ufw allow 22/tcp

# Allow HTTP
sudo ufw allow 80/tcp

# Allow HTTPS
sudo ufw allow 443/tcp

# Deny all incoming
sudo ufw default deny incoming
sudo ufw default allow outgoing

# Check status
sudo ufw status
```

### Port Mapping Explanation

```
┌─────────────────────────────────────────┐
│         Internal Services               │
│                                         │
│  Backend (5000)  →  Only localhost     │
│  MongoDB (27017) →  Only host access   │
│  Frontend        →  Port 80/443        │
│                                         │
└─────────────────────────────────────────┘
              ↓
┌─────────────────────────────────────────┐
│         Nginx Reverse Proxy             │
│  Listening on: 80 (HTTP), 443 (HTTPS)  │
│                                         │
│  Routes:                                │
│  /      →  Frontend (React)             │
│  /api   →  Backend (Express)            │
│                                         │
└─────────────────────────────────────────┘
              ↓
┌─────────────────────────────────────────┐
│         Internet Users                  │
│      http://yourdomain.com              │
│     https://yourdomain.com              │
└─────────────────────────────────────────┘
```

---

## Container Networking

```
┌──────────────────────────────────────────────────────┐
│           Docker Network: hostelops-prod             │
├──────────────────────────────────────────────────────┤
│                                                      │
│  ┌─────────────┐    ┌──────────┐    ┌────────────┐ │
│  │  Frontend   │    │ Backend  │    │  MongoDB   │ │
│  │  (nginx)    │───→│(express) │───→│(mongoose)  │ │
│  │  Port 80/443│    │Port 5000 │    │ Port 27017 │ │
│  └─────────────┘    └──────────┘    └────────────┘ │
│        ↓               ↓                    ↓       │
│   /usr/share/      /app/server.js      /data/db    │
│   nginx/html       NODE_ENV=prod                    │
│                                                      │
└──────────────────────────────────────────────────────┘
```

**Container Communication:**
- Frontend (nginx) → Backend via `http://backend:5000`
- Backend → MongoDB via `mongodb://admin:password@mongodb:27017`

---

## CI/CD Pipeline (Optional)

### GitHub Actions Example

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Login to Docker Hub
        uses: docker/login-action@v2
        with:
          username: ${{ secrets.DOCKER_USERNAME }}
          password: ${{ secrets.DOCKER_PASSWORD }}
      
      - name: Build and push
        uses: docker/build-push-action@v4
        with:
          context: ./backend
          push: true
          tags: yourusername/hostelops-backend:latest
      
      - name: SSH into server and deploy
        uses: appleboy/ssh-action@master
        with:
          host: ${{ secrets.SERVER_IP }}
          username: hostelops
          key: ${{ secrets.SSH_KEY }}
          script: |
            cd /var/www/hostelops
            git pull
            docker-compose pull
            docker-compose up -d
```

---

## Maintenance

### Regular Updates

```bash
# Update system packages
sudo apt update && sudo apt upgrade -y

# Update Docker images
docker-compose pull
docker-compose up -d

# Cleanup unused images
docker image prune -a -f
```

### Database Backups

```bash
# Create backup
docker-compose exec mongodb mongodump --authenticationDatabase admin -u admin -p password123 --out /backup/$(date +%Y%m%d_%H%M%S)

# Restore backup
docker-compose exec mongodb mongorestore --authenticationDatabase admin -u admin -p password123 /backup/<timestamp>/
```

### Monitor Containers

```bash
# CPU and Memory usage
docker stats

# View container logs
docker-compose logs --tail=100 -f backend

# Check container health
docker ps
```

### Auto-restart on Failure

Already configured in docker-compose.yml with `restart: always`

---

## SSL Certificate Auto-Renewal

```bash
# Create renewal hook script
sudo nano /etc/letsencrypt/renewal-hooks/post/docker-restart.sh

#!/bin/bash
cd /var/www/hostelops
docker-compose restart frontend

sudo chmod +x /etc/letsencrypt/renewal-hooks/post/docker-restart.sh

# Test renewal process
sudo certbot renew --dry-run
```

---

## Security Best Practices

1. **Change Default Passwords**
   ```bash
   # Update MongoDB credentials
   # Update JWT secret
   ```

2. **Enable Rate Limiting**
   - Configure in nginx.conf
   
3. **Use HTTPS** (Already configured)

4. **Set Resource Limits** in docker-compose.yml:
   ```yaml
   deploy:
     resources:
       limits:
         cpus: '1'
         memory: 512M
   ```

5. **Monitor Logs** for suspicious activity

6. **Regular Backups** of database and code

---

## Troubleshooting

### Services Not Starting

```bash
# Check logs
docker-compose logs

# Check disk space
df -h

# Rebuild containers
docker-compose down -v
docker-compose up -d --build
```

### High Memory Usage

```bash
# Check container stats
docker stats

# Restart services
docker-compose restart
```

### MongoDB Connection Issues

```bash
# Check MongoDB is running
docker-compose ps mongodb

# Check logs
docker-compose logs mongodb

# Verify connection string in .env
```

---

## Monitoring Tools (Optional)

### Prometheus + Grafana

```bash
# Add to docker-compose.yml and configure for metrics
```

### Error Tracking

- Sentry.io integration
- LogRocket for frontend errors

---

## Support & Documentation

- API Documentation: [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)
- Architecture: [ARCHITECTURE.md](./ARCHITECTURE.md)
- Local Setup: [LOCAL_SETUP.md](./LOCAL_SETUP.md)

---

## Rollback Procedure

```bash
# If deployment fails, rollback to last known good version
docker-compose down
git checkout <last-stable-commit>
docker-compose up -d
```

---

**Note:** Always test changes in a staging environment before deploying to production!
