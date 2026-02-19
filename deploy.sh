#!/bin/bash
set -e

echo "============================================"
echo "  AccessiScan PRO — EC2 Deployment Script"
echo "============================================"
echo ""

APP_DIR="/home/ubuntu/accessiscan-pro"
WEB_DIR="/var/www/accessiscan"
REPO_URL="https://github.com/anandheritage/accessiscan-pro.git"

# -------------------------------------------
# 1. System packages & Chrome dependencies
# -------------------------------------------
echo "[1/7] Installing system dependencies..."
sudo apt-get update -qq
sudo apt-get install -y -qq \
  curl wget gnupg ca-certificates \
  fonts-liberation libappindicator3-1 libasound2 libatk-bridge2.0-0 \
  libatk1.0-0 libcups2 libdbus-1-3 libdrm2 libgbm1 libgtk-3-0 \
  libnspr4 libnss3 libx11-xcb1 libxcomposite1 libxdamage1 \
  libxrandr2 xdg-utils libxss1 libxtst6 lsb-release \
  nginx 2>/dev/null || true

# -------------------------------------------
# 2. Install Google Chrome (stable)
# -------------------------------------------
if ! command -v google-chrome-stable &> /dev/null; then
  echo "[2/7] Installing Google Chrome..."
  wget -q -O /tmp/chrome.deb https://dl.google.com/linux/direct/google-chrome-stable_current_amd64.deb
  sudo dpkg -i /tmp/chrome.deb || sudo apt-get install -f -y -qq
  rm /tmp/chrome.deb
else
  echo "[2/7] Google Chrome already installed: $(google-chrome-stable --version)"
fi

# -------------------------------------------
# 3. Install Node.js 20 via nvm
# -------------------------------------------
export NVM_DIR="$HOME/.nvm"
if [ ! -d "$NVM_DIR" ]; then
  echo "[3/7] Installing nvm & Node.js 20..."
  curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash
fi
[ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh"
nvm install 20 2>/dev/null || true
nvm use 20
echo "  Node: $(node -v)  npm: $(npm -v)"

# -------------------------------------------
# 4. Install PM2 globally
# -------------------------------------------
if ! command -v pm2 &> /dev/null; then
  echo "[4/7] Installing PM2..."
  npm install -g pm2
else
  echo "[4/7] PM2 already installed: $(pm2 -v)"
fi

# -------------------------------------------
# 5. Clone or update the repo
# -------------------------------------------
echo "[5/7] Setting up application code..."
if [ -d "$APP_DIR" ]; then
  echo "  Pulling latest changes..."
  cd "$APP_DIR"
  git pull origin main
else
  echo "  Cloning repository..."
  git clone "$REPO_URL" "$APP_DIR"
  cd "$APP_DIR"
fi

# -------------------------------------------
# 6. Install deps & build
# -------------------------------------------
echo "[6/7] Installing dependencies and building..."

echo "  Backend: npm install..."
cd "$APP_DIR/backend"
npm install --production

echo "  Frontend: npm install + build..."
cd "$APP_DIR/frontend"
npm install
npm run build

echo "  Copying frontend build to $WEB_DIR..."
sudo mkdir -p "$WEB_DIR"
sudo rm -rf "$WEB_DIR"/*
sudo cp -r "$APP_DIR/frontend/dist/"* "$WEB_DIR/"

# -------------------------------------------
# 7. Configure Nginx & start services
# -------------------------------------------
echo "[7/7] Configuring Nginx and starting services..."

sudo cp "$APP_DIR/nginx-accessiscan.conf" /etc/nginx/sites-available/accessiscan
sudo ln -sf /etc/nginx/sites-available/accessiscan /etc/nginx/sites-enabled/accessiscan

sudo nginx -t
sudo systemctl reload nginx
sudo systemctl enable nginx

cd "$APP_DIR"
export PUPPETEER_EXECUTABLE_PATH=/usr/bin/google-chrome-stable
pm2 stop accessiscan-backend 2>/dev/null || true
pm2 delete accessiscan-backend 2>/dev/null || true
pm2 start ecosystem.config.js
pm2 save
pm2 startup systemd -u ubuntu --hp /home/ubuntu 2>/dev/null | tail -1 | sudo bash 2>/dev/null || true

echo ""
echo "============================================"
echo "  Deployment complete!"
echo ""
echo "  AccessiScan PRO is now running at:"
echo "  http://$(curl -s http://169.254.169.254/latest/meta-data/public-ipv4):8080"
echo ""
echo "  Backend API:  port 5001 (proxied via Nginx)"
echo "  PM2 status:   pm2 status"
echo "  Nginx logs:   /var/log/nginx/"
echo "============================================"
