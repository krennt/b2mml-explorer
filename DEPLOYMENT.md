# Koyeb Deployment Guide

This guide documents the automated deployment process for deploying Docker-based applications to Koyeb.

## Quick Start

```bash
# Make the script executable
chmod +x deploy-to-koyeb.sh

# Run the deployment
./deploy-to-koyeb.sh <app-name> <service-name> <github-repo> [instance-type] [git-branch] [port]
```

### Example

```bash
./deploy-to-koyeb.sh b2mml-explorer b2mml-explorer github.com/krennt/b2mml-explorer free master 8080
```

## Parameters

1. **app-name** (required): The name of the Koyeb app
2. **service-name** (required): The name of the service within the app
3. **github-repo** (required): GitHub repository URL (format: github.com/username/repo)
4. **instance-type** (optional): Instance type - defaults to `free` (previously called `nano`)
5. **git-branch** (optional): Git branch to deploy - defaults to `master`
6. **port** (optional): Application port - defaults to `8080`

## Prerequisites

The script will check for these required tools:
- Docker
- Git
- Koyeb CLI (`curl -fsSL https://cli.koyeb.com/install.sh | sh`)
- GitHub CLI (optional but recommended)

## What the Script Does

### 1. Environment Validation
- Checks for required CLI tools
- Verifies Dockerfile exists
- Validates authentication for GitHub and Koyeb

### 2. Local Testing
- Kills any processes using the target port
- Cleans up old Docker containers and images
- Starts Docker daemon if needed
- Builds Docker image locally
- Runs and tests container locally
- Validates health endpoint

### 3. Git Repository Setup
- Initializes Git repository if needed
- Creates .gitignore if missing
- Commits all files
- Pushes to GitHub (creates repo if needed)

### 4. Koyeb Deployment
- Creates or updates Koyeb app
- Deletes existing service if present
- Creates new service with specified configuration
- Monitors deployment status
- Validates live deployment

## Instance Types

As of December 2025, Koyeb uses the following instance type naming:
- **free** (formerly "nano"): Free tier with 512MB RAM, 0.1 vCPU
- Other tiers may be available depending on your account

**Note**: The "hobby" instance type mentioned in earlier documentation is not available in all regions. The script defaults to "free" which works universally.

## Deployment Configuration

The script automatically configures:
- **Builder**: Docker (uses Dockerfile in repo root)
- **Port**: Configurable (default 8080)
- **Protocol**: HTTP
- **Routes**: Root path (/) mapped to specified port
- **Health Check**: `/api/health` endpoint on specified port
- **Auto-deploy**: Enabled on git push

## Troubleshooting

### Port Already in Use
The script automatically kills processes using the target port. If issues persist:
```bash
lsof -ti:8080 | xargs kill -9
```

### Docker Daemon Not Running
The script will attempt to start Docker automatically. If it fails:
```bash
open -a Docker
# Wait 15-30 seconds for Docker to start
```

### Instance Type Not Available
If you get an error about instance type not being available:
- Try using `free` instead of `hobby` or `nano`
- Check Koyeb documentation for available instance types in your region

### GitHub Authentication
If GitHub CLI is not authenticated:
```bash
gh auth login
```

Or push manually:
```bash
git remote add origin https://github.com/username/repo.git
git push -u origin master
```

### Koyeb Authentication
```bash
koyeb login
```

## Manual Deployment Steps

If you prefer to deploy manually, here are the key steps:

1. **Build and test locally**:
```bash
docker build -t myapp .
docker run -d -p 8080:8080 --name myapp-test myapp
curl http://localhost:8080/api/health
docker stop myapp-test && docker rm myapp-test
```

2. **Push to GitHub**:
```bash
git init
git add .
git commit -m "Initial commit"
gh repo create myrepo --public --source=. --remote=origin --push
```

3. **Deploy to Koyeb**:
```bash
koyeb service create myservice \
  --app myapp \
  --git github.com/username/myrepo \
  --git-branch master \
  --git-builder docker \
  --ports 8080:http \
  --routes /:8080 \
  --instance-type free \
  --checks 8080:http:/api/health
```

4. **Monitor deployment**:
```bash
koyeb service get myapp/myservice
koyeb app get myapp
```

## Key Learnings from Deployment

### Docker Builder Configuration
- Use `--git-builder docker` (not `dockerfile`)
- Koyeb automatically detects and uses the Dockerfile in the repo root

### Instance Types
- The `hobby` instance type is not universally available
- Use `free` (formerly `nano`) for the free tier
- Instance type availability varies by region

### Health Checks
- Format: `PORT:http:PATH` (e.g., `8080:http:/api/health`)
- Health checks are crucial for deployment validation
- Grace period can be configured if needed

### Port Configuration
- Format: `PORT:PROTOCOL` (e.g., `8080:http`)
- Supported protocols: `http`, `http2`, `tcp`
- Routes format: `PATH:PORT` (e.g., `/:8080`)

### Deployment Timing
- Initial build: 30-90 seconds
- Status checks: Poll every 10 seconds
- Total deployment: 1-3 minutes typically

## Environment Variables

To add environment variables during deployment:
```bash
koyeb service create myservice \
  --app myapp \
  --git github.com/username/repo \
  --git-builder docker \
  --env PORT=8080 \
  --env NODE_ENV=production
```

## Updating an Existing Service

```bash
koyeb service update myapp/myservice \
  --git github.com/username/repo \
  --git-branch master \
  --git-builder docker
```

## Useful Commands

```bash
# List all apps
koyeb app list

# List services in an app
koyeb service list myapp

# Get service details
koyeb service get myapp/myservice

# View service logs
koyeb service logs myapp/myservice

# Delete a service
koyeb service delete myapp/myservice

# Delete an app
koyeb app delete myapp
```

## Success Criteria

A successful deployment will show:
- ✅ Local Docker build completes
- ✅ Local container runs and passes health check
- ✅ Code pushed to GitHub
- ✅ Koyeb service created
- ✅ Service status: HEALTHY
- ✅ Live URL responds to health check

## Support

For issues with:
- **This script**: Check the troubleshooting section above
- **Koyeb platform**: Visit https://www.koyeb.com/docs
- **Koyeb CLI**: Run `koyeb --help` or `koyeb <command> --help`
