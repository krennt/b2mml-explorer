#!/bin/bash

# Koyeb Deployment Script for Docker-based Applications
# This script automates the deployment of a Dockerized application to Koyeb
# Usage: ./deploy-to-koyeb.sh <app-name> <service-name> <github-repo> [instance-type]

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

# Check if required arguments are provided
if [ $# -lt 3 ]; then
    print_error "Usage: $0 <app-name> <service-name> <github-repo> [instance-type]"
    print_info "Example: $0 my-app my-service github.com/username/repo free"
    exit 1
fi

APP_NAME=$1
SERVICE_NAME=$2
GITHUB_REPO=$3
INSTANCE_TYPE=${4:-"free"}  # Default to 'free' if not specified
GIT_BRANCH=${5:-"master"}   # Default to 'master' if not specified
PORT=${6:-"8080"}           # Default to 8080 if not specified

print_info "Starting deployment process..."
print_info "App: $APP_NAME"
print_info "Service: $SERVICE_NAME"
print_info "GitHub Repo: $GITHUB_REPO"
print_info "Instance Type: $INSTANCE_TYPE"
print_info "Git Branch: $GIT_BRANCH"
print_info "Port: $PORT"

# Step 1: Check if required tools are installed
print_info "Checking required tools..."

if ! command -v docker &> /dev/null; then
    print_error "Docker is not installed. Please install Docker first."
    exit 1
fi

if ! command -v git &> /dev/null; then
    print_error "Git is not installed. Please install Git first."
    exit 1
fi

if ! command -v koyeb &> /dev/null; then
    print_error "Koyeb CLI is not installed. Please install it first."
    print_info "Install with: curl -fsSL https://cli.koyeb.com/install.sh | sh"
    exit 1
fi

if ! command -v gh &> /dev/null; then
    print_warning "GitHub CLI is not installed. You'll need to push to GitHub manually."
fi

print_info "All required tools are installed ✓"

# Step 2: Check if Dockerfile exists
if [ ! -f "Dockerfile" ]; then
    print_error "Dockerfile not found in current directory"
    exit 1
fi
print_info "Dockerfile found ✓"

# Step 3: Kill any processes using the port
print_info "Checking for processes using port $PORT..."
if lsof -ti:$PORT &> /dev/null; then
    print_warning "Port $PORT is in use. Killing processes..."
    lsof -ti:$PORT | xargs kill -9 2>/dev/null || true
    sleep 2
fi

# Step 4: Clean up existing Docker containers and images
print_info "Cleaning up existing Docker containers..."
docker ps -a --filter "name=$SERVICE_NAME" -q | xargs -r docker stop 2>/dev/null || true
docker ps -a --filter "name=$SERVICE_NAME" -q | xargs -r docker rm 2>/dev/null || true

print_info "Cleaning up old Docker images..."
docker images --filter "reference=$SERVICE_NAME*" -q | xargs -r docker rmi -f 2>/dev/null || true

# Step 5: Start Docker daemon if not running
print_info "Checking Docker daemon..."
if ! docker ps &> /dev/null; then
    print_warning "Docker daemon not running. Starting Docker..."
    open -a Docker
    print_info "Waiting for Docker to start..."
    sleep 15
    
    # Wait for Docker to be ready
    for i in {1..30}; do
        if docker ps &> /dev/null; then
            print_info "Docker is ready ✓"
            break
        fi
        sleep 2
    done
    
    if ! docker ps &> /dev/null; then
        print_error "Docker failed to start"
        exit 1
    fi
fi

# Step 6: Build Docker image locally
print_info "Building Docker image..."
docker build -t $SERVICE_NAME .

# Step 7: Test Docker container locally
print_info "Testing Docker container locally..."
docker run -d -p $PORT:$PORT --name ${SERVICE_NAME}-test $SERVICE_NAME

print_info "Waiting for container to start..."
sleep 5

# Check if container is running
if ! docker ps | grep -q ${SERVICE_NAME}-test; then
    print_error "Container failed to start"
    docker logs ${SERVICE_NAME}-test
    docker rm -f ${SERVICE_NAME}-test 2>/dev/null || true
    exit 1
fi

# Test health endpoint if available
print_info "Testing application health..."
if curl -s http://localhost:$PORT/api/health &> /dev/null; then
    print_info "Health check passed ✓"
else
    print_warning "Health check endpoint not available or failed"
fi

# Clean up test container
print_info "Cleaning up test container..."
docker stop ${SERVICE_NAME}-test
docker rm ${SERVICE_NAME}-test

# Step 8: Initialize Git repository if not already initialized
if [ ! -d ".git" ]; then
    print_info "Initializing Git repository..."
    git init
    
    # Create .gitignore if it doesn't exist
    if [ ! -f ".gitignore" ]; then
        print_info "Creating .gitignore..."
        cat > .gitignore << 'EOF'
# Dependencies
node_modules/
package-lock.json

# Build outputs
dist/
build/
*.tsbuildinfo

# Environment variables
.env
.env.local
.env.*.local

# IDE
.vscode/
.idea/
*.swp
*.swo
*~

# OS
.DS_Store
Thumbs.db

# Logs
logs/
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Testing
coverage/
.nyc_output/

# Temporary files
tmp/
temp/
EOF
    fi
    
    git add .
    git commit -m "Initial commit: $APP_NAME application"
fi

# Step 9: Push to GitHub
print_info "Checking GitHub authentication..."
if command -v gh &> /dev/null && gh auth status &> /dev/null; then
    print_info "GitHub CLI authenticated ✓"
    
    # Extract repo name from GitHub URL
    REPO_NAME=$(echo $GITHUB_REPO | sed 's/.*\///')
    
    # Check if remote already exists
    if git remote get-url origin &> /dev/null; then
        print_info "Git remote already configured"
    else
        print_info "Creating GitHub repository and pushing code..."
        gh repo create $REPO_NAME --public --source=. --remote=origin --push || {
            print_warning "Repository might already exist. Adding remote manually..."
            git remote add origin https://$GITHUB_REPO.git
            git push -u origin $GIT_BRANCH
        }
    fi
    
    # Ensure code is pushed
    git push origin $GIT_BRANCH 2>/dev/null || print_info "Code already up to date on GitHub"
else
    print_warning "GitHub CLI not authenticated. Please push to GitHub manually:"
    print_info "  git remote add origin https://$GITHUB_REPO.git"
    print_info "  git push -u origin $GIT_BRANCH"
    read -p "Press enter once you've pushed to GitHub..."
fi

# Step 10: Deploy to Koyeb
print_info "Checking Koyeb authentication..."
if ! koyeb app list &> /dev/null; then
    print_error "Koyeb CLI not authenticated. Please run: koyeb login"
    exit 1
fi

print_info "Checking if app exists on Koyeb..."
if koyeb app get $APP_NAME &> /dev/null; then
    print_info "App '$APP_NAME' exists"
    
    # Check if service exists
    if koyeb service get $APP_NAME/$SERVICE_NAME &> /dev/null; then
        print_warning "Service '$SERVICE_NAME' already exists. Deleting old service..."
        koyeb service delete $APP_NAME/$SERVICE_NAME
        print_info "Waiting for service deletion..."
        sleep 5
    fi
else
    print_info "Creating new app '$APP_NAME'..."
    koyeb app create $APP_NAME
fi

# Step 11: Create service on Koyeb
print_info "Creating service on Koyeb..."
koyeb service create $SERVICE_NAME \
    --app $APP_NAME \
    --git $GITHUB_REPO \
    --git-branch $GIT_BRANCH \
    --git-builder docker \
    --ports $PORT:http \
    --routes /:$PORT \
    --instance-type $INSTANCE_TYPE \
    --checks $PORT:http:/api/health

print_info "Waiting for deployment to complete..."
sleep 30

# Step 12: Check deployment status
for i in {1..20}; do
    STATUS=$(koyeb service get $APP_NAME/$SERVICE_NAME -o json | grep -o '"status":"[^"]*"' | cut -d'"' -f4 || echo "UNKNOWN")
    
    if [ "$STATUS" = "HEALTHY" ]; then
        print_info "Deployment successful! Service is HEALTHY ✓"
        break
    elif [ "$STATUS" = "UNHEALTHY" ] || [ "$STATUS" = "ERROR" ]; then
        print_error "Deployment failed with status: $STATUS"
        print_info "Check logs with: koyeb service logs $APP_NAME/$SERVICE_NAME"
        exit 1
    else
        print_info "Deployment status: $STATUS (attempt $i/20)"
        sleep 10
    fi
done

# Step 13: Get deployment URL
print_info "Fetching deployment URL..."
DOMAIN=$(koyeb app get $APP_NAME -o json | grep -o '"domains":\["[^"]*"' | cut -d'"' -f4)

if [ -n "$DOMAIN" ]; then
    print_info "=========================================="
    print_info "Deployment Complete! 🎉"
    print_info "=========================================="
    print_info "App URL: https://$DOMAIN"
    print_info "Health Check: https://$DOMAIN/api/health"
    print_info "=========================================="
    
    # Test the live deployment
    print_info "Testing live deployment..."
    if curl -s https://$DOMAIN/api/health | grep -q "ok"; then
        print_info "Live health check passed ✓"
    else
        print_warning "Live health check failed or endpoint not available"
    fi
else
    print_warning "Could not retrieve deployment URL. Check Koyeb dashboard."
fi

print_info "Deployment script completed successfully!"
