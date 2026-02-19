#!/bin/bash
set -e

echo "============================================"
echo "  AccessiScan PRO — EC2 Deployment Script"
echo "  (Amazon Linux 2023)"
echo "============================================"
echo ""

APP_DIR="/home/ec2-user/accessiscan-pro"
WEB_DIR="/var/www/accessiscan"
REPO_URL="https://github.com/anandheritage/accessiscan-pro.git"

# -------------------------------------------
# 1. System packages & Chrome dependencies
# -------------------------------------------
echo "[1/7] Installing system dependencies..."
sudo dnf install -y git nginx \
  alsa-lib atk cups-libs gtk3 libXcomposite libXdamage libXrandr \
  libdrm mesa-libgbm nss pango xdg-utils libXScrnSaver libXtst \
  at-spi2-atk wget curl 2>/dev/null || true

# -------------------------------------------
# 2. Install Google Chrome (stable)
# -------------------------------------------
if ! command -v google-chrome-stable &> /dev/null; then
  echo "[2/7] Installing Google Chrome..."
  cat <<'REPO' | sudo tee /etc/yum.repos.d/google-chrome.repo > /dev/null
[google-chrome]
name=google-chrome
baseurl=https://dl.google.com/linux/chrome/rpm/stable/x86_64
enabled=1
gpgcheck=1
gpgkey=https://dl.google.com/linux/linux_signing_key.pub
REPO
  sudo dnf install -y google-chrome-stable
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

sudo mkdir -p /etc/nginx/conf.d
sudo cp "$APP_DIR/nginx-accessiscan.conf" /etc/nginx/conf.d/accessiscan.conf

sudo nginx -t
sudo systemctl enable nginx
sudo systemctl restart nginx

cd "$APP_DIR"
export PUPPETEER_EXECUTABLE_PATH=/usr/bin/google-chrome-stable
pm2 stop accessiscan-backend 2>/dev/null || true
pm2 delete accessiscan-backend 2>/dev/null || true
pm2 start ecosystem.config.js
pm2 save

# Set up PM2 to start on boot
PM2_STARTUP=$(pm2 startup systemd -u ec2-user --hp /home/ec2-user 2>&1 | grep "sudo" | head -1)
if [ -n "$PM2_STARTUP" ]; then
  eval "$PM2_STARTUP" 2>/dev/null || true
fi

echo ""
echo "============================================"
echo "  Deployment complete!"
echo ""
PUBIP=$(curl -s --connect-timeout 3 http://169.254.169.254/latest/meta-data/public-ipv4 2>/dev/null || echo "52.203.224.72")
echo "  AccessiScan PRO is now running at:"
echo "  http://${PUBIP}:8080"
echo ""
echo "  Backend API:  port 5001 (proxied via Nginx)"
echo "  PM2 status:   pm2 status"
echo "  Nginx logs:   /var/log/nginx/"
echo "============================================"
