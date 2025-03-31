#!/bin/sh

# Create SSH config directory
mkdir -p ~/.ssh
chmod og= "$ID_RSA"
echo -e "Host *\n\tStrictHostKeyChecking no\n" > ~/.ssh/config

# Kill process running on port 3001
PID=$(lsof -ti :3001) && [ -n "$PID" ] && kill -9 $PID

# Verify SSH connection
ssh -i "$ID_RSA" -o StrictHostKeyChecking=no "$SERVER_USER@$SERVER_IP" "echo 'SSH connection successful'"

# Prepare remote environment: create necessary directories
ssh -i "$ID_RSA" -o StrictHostKeyChecking=no "$SERVER_USER@$SERVER_IP" << 'EOF'
  pm2 delete all || true
  rm -rf ~/app/hired/* ~/app/hired-server/*
  mkdir -p ~/app/hired ~/app/hired-server
EOF

# Copy the environment file
echo "$ENV_FILE" > .env
scp -i "$ID_RSA" -o StrictHostKeyChecking=no .env deployer@$SERVER_IP:~/app/hired-server/.env
scp -i "$ID_RSA" -o StrictHostKeyChecking=no .env deployer@$SERVER_IP:~/app/hired/.env
ssh -i "$ID_RSA" deployer@$SERVER_IP "chmod 600 ~/app/hired-server/.env"
ssh -i "$ID_RSA" deployer@$SERVER_IP "chmod 600 ~/app/hired/.env"
rm -f .env

# Copy the frontend (from hired folder) and backend (from hired-server folder)
scp -i "$ID_RSA" -o StrictHostKeyChecking=no -r hired/* "$SERVER_USER@$SERVER_IP:~/app/hired/"
scp -i "$ID_RSA" -o StrictHostKeyChecking=no -r hired-server/* "$SERVER_USER@$SERVER_IP:~/app/hired-server/"

# Deploy backend: install dependencies and start using PM2
ssh -i "$ID_RSA" -o StrictHostKeyChecking=no "$SERVER_USER@$SERVER_IP" "cd ~/app/hired-server && npm install && pm2 start nodemon --name backend -- start"

# Deploy frontend: install dependencies and start using PM2
ssh -i "$ID_RSA" -o StrictHostKeyChecking=no "$SERVER_USER@$SERVER_IP" "cd ~/app/hired && npm install && pm2 start npm --name frontend -- start && pm2 save"