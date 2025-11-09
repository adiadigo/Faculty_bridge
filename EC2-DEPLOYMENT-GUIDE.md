# Faculty Bridge - AWS EC2 Deployment Guide

## Quick Deployment Steps

### Step 1: Launch EC2 Instance

1. **Go to AWS Console** → EC2 → Launch Instance
2. **Choose AMI**: Ubuntu Server 22.04 LTS (Free tier eligible)
3. **Instance Type**: t2.micro (Free tier eligible)
4. **Key Pair**: Create new or select existing
5. **Security Group**: Create with these rules:
   ```
   SSH (22)     - Your IP only
   HTTP (80)    - 0.0.0.0/0
   HTTPS (443)  - 0.0.0.0/0
   Custom (3000) - 0.0.0.0/0  (Frontend)
   Custom (4000) - 0.0.0.0/0  (Backend API)
   ```
6. **Storage**: 8GB (default) - sufficient for t2.micro
7. **Launch Instance**

### Step 2: Connect to Your Instance

```bash
# Replace with your key file and instance IP
ssh -i your-key.pem ubuntu@YOUR-EC2-PUBLIC-IP
```

### Step 3: Install Dependencies (One-Time Setup)

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker ubuntu

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Install Git
sudo apt install git -y

# Logout and login again for docker group to take effect
exit
```

### Step 4: Deploy Application

```bash
# SSH back into instance
ssh -i your-key.pem ubuntu@YOUR-EC2-PUBLIC-IP

# Clone your repository
git clone https://github.com/YOUR-USERNAME/Faculty_project.git
cd Faculty_project

# Create production environment file
cp .env.example .env
nano .env
```

**Edit .env file with these values:**
```bash
NODE_ENV=production
PORT=4000
JWT_SECRET=your-super-secure-jwt-secret-change-this-in-production
DB_HOST=db
DB_PORT=5432
DB_USER=faculty_user
DB_PASSWORD=secure-database-password-change-this
DB_NAME=faculty_bridge
FRONTEND_URL=http://YOUR-EC2-PUBLIC-IP:3000
```

### Step 5: Start the Application

```bash
# Start in production mode
docker-compose -f docker-compose.prod.yml up -d --build

# Check if containers are running
docker-compose -f docker-compose.prod.yml ps

# View logs to ensure everything started correctly
docker-compose -f docker-compose.prod.yml logs -f
```

### Step 6: Initialize Database

```bash
# Run database migrations and seed data
docker-compose -f docker-compose.prod.yml exec backend npm run migrate
docker-compose -f docker-compose.prod.yml exec backend npm run seed
```

### Step 7: Verify Deployment

**Test the application:**
```bash
# Test backend health
curl http://localhost:4000/health

# Test login API
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"usernameOrEmail":"alice@example.edu","password":"Student@123"}'
```

**Access your application:**
- **Frontend**: `http://YOUR-EC2-PUBLIC-IP:3000`
- **Backend API**: `http://YOUR-EC2-PUBLIC-IP:4000`
- **Health Check**: `http://YOUR-EC2-PUBLIC-IP:4000/health`

## Test Accounts (Pre-seeded)

- **Student**: alice@example.edu / Student@123
- **Faculty**: f001 / Faculty@123
- **Admin**: admin / Admin@123

## Important Commands

### Application Management
```bash
# Stop application
docker-compose -f docker-compose.prod.yml down

# Restart application
docker-compose -f docker-compose.prod.yml restart

# View logs
docker-compose -f docker-compose.prod.yml logs -f backend
docker-compose -f docker-compose.prod.yml logs -f frontend

# Update application (after git pull)
docker-compose -f docker-compose.prod.yml up -d --build
```

### Database Management
```bash
# Backup database
docker-compose -f docker-compose.prod.yml exec db pg_dump -U faculty_user faculty_bridge > backup.sql

# Restore database
docker-compose -f docker-compose.prod.yml exec -T db psql -U faculty_user faculty_bridge < backup.sql

# Access database directly
docker-compose -f docker-compose.prod.yml exec db psql -U faculty_user -d faculty_bridge
```

## Troubleshooting

### Common Issues

**1. Port 3000/4000 not accessible:**
```bash
# Check if containers are running
docker ps

# Check security group allows ports 3000 and 4000
# Verify in AWS Console → EC2 → Security Groups
```

**2. Database connection issues:**
```bash
# Check if database container is healthy
docker-compose -f docker-compose.prod.yml ps

# View database logs
docker-compose -f docker-compose.prod.yml logs db
```

**3. Out of memory on t2.micro:**
```bash
# Add swap space
sudo fallocate -l 1G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile

# Make permanent
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

**4. Frontend build fails:**
```bash
# Check available disk space
df -h

# Clean up Docker if needed
docker system prune -a
```

### Health Checks
```bash
# Check all services
curl http://localhost:3000
curl http://localhost:4000/health

# Check database connectivity
docker-compose -f docker-compose.prod.yml exec db pg_isready -U faculty_user
```

## Security Recommendations

### Basic Security Setup
```bash
# Update system regularly
sudo apt update && sudo apt upgrade -y

# Configure firewall (optional)
sudo ufw allow ssh
sudo ufw allow 80
sudo ufw allow 443
sudo ufw allow 3000
sudo ufw allow 4000
sudo ufw enable
```

### Production Environment Variables
- Change `JWT_SECRET` to a strong random string
- Use a secure database password
- Consider using AWS Secrets Manager for sensitive data

## Monitoring

### View Application Status
```bash
# Check container health
docker-compose -f docker-compose.prod.yml ps

# Monitor resource usage
docker stats

# View system resources
htop  # Install with: sudo apt install htop
```

### Log Management
```bash
# Rotate logs to prevent disk space issues
docker-compose -f docker-compose.prod.yml logs --tail=1000 backend > backend.log
docker-compose -f docker-compose.prod.yml logs --tail=1000 frontend > frontend.log
```

## Cost Optimization

- **Stop instance when not in use** to save costs
- **Use Elastic IP** if you need a static IP (small charge when instance is stopped)
- **Monitor usage** with AWS CloudWatch
- **Set up billing alerts** to avoid unexpected charges

## Scaling Considerations

For production use beyond t2.micro:
- **Upgrade to t2.small or t2.medium** for better performance
- **Use RDS** for managed PostgreSQL database
- **Add Load Balancer** for high availability
- **Use CloudFront** for CDN and better performance

---

## Quick Reference

**Your application URLs:**
- Frontend: `http://YOUR-EC2-PUBLIC-IP:3000`
- Backend: `http://YOUR-EC2-PUBLIC-IP:4000`

**SSH Command:**
```bash
ssh -i your-key.pem ubuntu@YOUR-EC2-PUBLIC-IP
```

**Start Application:**
```bash
cd Faculty_project
docker-compose -f docker-compose.prod.yml up -d --build
```

**Stop Application:**
```bash
docker-compose -f docker-compose.prod.yml down
```