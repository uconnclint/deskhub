#!/usr/bin/env bash
set -euo pipefail

APP_DIR="${APP_DIR:-$HOME/deskhub}"
SERVICE_USER="${SERVICE_USER:-$USER}"

echo "Installing DeskHub dependencies"
sudo apt-get update
sudo apt-get install -y chromium ddcutil git

cd "$APP_DIR"
npm install
npm run build

echo "Installing systemd service"
sudo sed "s/User=pi/User=$SERVICE_USER/g; s|WorkingDirectory=/home/pi/deskhub|WorkingDirectory=$APP_DIR|g" \
  deploy/deskhub.service | sudo tee /etc/systemd/system/deskhub.service >/dev/null
sudo systemctl daemon-reload
sudo systemctl enable --now deskhub.service

echo "Installing Chromium autostart"
mkdir -p "$HOME/.config/autostart"
cp deploy/deskhub-kiosk.desktop "$HOME/.config/autostart/deskhub-kiosk.desktop"

echo "DeskHub installed. Reboot when ready."
