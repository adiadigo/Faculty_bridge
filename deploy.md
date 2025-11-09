# AWS EC2 Deployment Guide

This guide walks you through deploying Faculty Bridge on a single AWS EC2 instance.

## Prerequisites

- AWS Account with EC2 access
- Basic knowledge of AWS Console and SSH

## Step 1: Launch EC2 Instance

1. **Launch Instance**:
   - AMI: Ubuntu Server 22.04 LTS
   - Instance Type: t2.micro (or larger for production)
   - Key Pair: Create or use existing key pair
   - Security Group: Create new with the following rules:
     - SSH (22) - Your IP
     - HTTP (80) - 0.0.0.0/0
     - HTTPS (443) - 0.0.0.0/0 (optional)
     - Custom TCP (4000) - 0.0.0.0/0 (for API access)

2. **Storage**: 8GB minimum (20GB recommended)

## Step 2: Connect to Instance

```bash
ssh -i your-key.pem ubuntu@your-ec2-public-ip
```

## Step 3: Install Dependencies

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

# Logout and login again to apply docker group changes
exit
```

## Step 4: Deploy Application

```bash
# SSH back into the instance
ssh -i your-key.pem ubuntu@your-ec2-public-ip

# Clone repository
git clone <your-repo-url>
cd Faculty_project

# Create production environment file
cp .env.example .env

# Edit environment variables
nano .env
```

### Environment Configuration

Update `.env` with production values:

```bash
NODE_ENV=production
PORT=4000
JWT_SECRET=your-super-secure-jwt-secret-here
DB_HOST=db
DB_PORT=5432
DB_USER=faculty_user
DB_PASSWORD=secure-database-password
DB_NAME=faculty_bridge
FRONTEND_URL=http://your-ec2-public-ip
```

## Step 5: Start Application

```bash
# Start in production mode
docker-compose -f docker-compose.prod.yml up -d --build

# Check status
docker-compose -f docker-compose.prod.yml ps

# View logs
docker-compose -f docker-compose.prod.yml logs -f
```

## Step 6: Initialize Database

```bash
# Run migrations and seeds
docker-compose -f docker-compose.prod.yml exec backend npm run migrate
docker-compose -f docker-compose.prod.yml exec backend npm run seed
```

## Step 7: Verify Deployment

1. **Frontend**: Visit `http://your-ec2-public-ip`
2. **API Health**: Visit `http://your-ec2-public-ip:4000/health`
3. **Test Login**: Use provided test accounts

## Step 8: Domain Setup (Optional)

### Using Route 53 and CloudFront

1. **Register Domain** in Route 53
2. **Create CloudFront Distribution**:
   - Origin: Your EC2 public IP
   - Viewer Protocol Policy: Redirect HTTP to HTTPS
3. **Update DNS** in Route 53 to point to CloudFront

### SSL Certificate with Let's Encrypt

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx -y

# Install Nginx (if using reverse proxy)
sudo apt install nginx -y

# Configure Nginx reverse proxy
sudo nano /etc/nginx/sites-available/faculty-bridge
```

Nginx configuration:
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location /api/ {
        proxy_pass http://localhost:4000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/faculty-bridge /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx

# Get SSL certificate
sudo certbot --nginx -d your-domain.com
```

## Monitoring and Maintenance

### View Application Logs
```bash
docker-compose -f docker-compose.prod.yml logs -f backend
docker-compose -f docker-compose.prod.yml logs -f frontend
```

### Update Application
```bash
git pull origin main
docker-compose -f docker-compose.prod.yml down
docker-compose -f docker-compose.prod.yml up -d --build
```

### Backup Database
```bash
docker-compose -f docker-compose.prod.yml exec db pg_dump -U faculty_user faculty_bridge > backup.sql
```

### Restore Database
```bash
docker-compose -f docker-compose.prod.yml exec -T db psql -U faculty_user faculty_bridge < backup.sql
```

## Security Considerations

1. **Firewall**: Use AWS Security Groups to restrict access
2. **SSH Keys**: Use key-based authentication, disable password auth
3. **Updates**: Regularly update system packages
4. **Secrets**: Use AWS Secrets Manager for production secrets
5. **Monitoring**: Set up CloudWatch for monitoring
6. **Backups**: Implement automated database backups

## Troubleshooting

### Common Issues

1. **Port 80 Access Denied**:
   ```bash
   sudo docker-compose -f docker-compose.prod.yml up -d
   ```

2. **Database Connection Issues**:
   - Check if containers are running
   - Verify environment variables
   - Check Docker network connectivity

3. **Memory Issues on t2.micro**:
   - Add swap space:
   ```bash
   sudo fallocate -l 1G /swapfile
   sudo chmod 600 /swapfile
   sudo mkswap /swapfile
   sudo swapon /swapfile
   ```

### Health Checks

```bash
# Check all services
curl http://localhost/health
curl http://localhost:4000/health

# Check database
docker-compose -f docker-compose.prod.yml exec db pg_isready -U faculty_user
```

## Cost Optimization

- Use t2.micro for development (free tier eligible)
- Stop instance when not in use
- Use CloudWatch to monitor usage
- Consider Reserved Instances for production

## Support

For issues and questions:
1. Check application logs
2. Verify all services are running
3. Test API endpoints manually
4. Check security group settings