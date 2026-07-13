# Raspberry Pi 5 Setup

This target is the Waveshare 10.4HP-CAPQLED, 1600x720, HDMI video plus USB touch.

## Display Wiring

1. Connect the Pi 5 micro-HDMI output to the display HDMI input.
2. Connect the display touch USB-C port to a Pi USB port.
3. Power the display with a stable 5V supply. Waveshare lists at least 800mA input current.

## Raspberry Pi OS

Use Raspberry Pi OS Desktop. DeskHub runs Chromium full-screen in kiosk mode, backed by a local Node service.

## Native Resolution

If the display is not automatically detected at 1600x720, add the Waveshare timing block to `/boot/firmware/config.txt`:

```ini
hdmi_group=2
hdmi_mode=87
hdmi_timings=1600 0 80 32 112 720 0 30 3 33 0 0 0 60 0 87000000 0
```

Then reboot.

## Install App

```bash
git clone <your-repo-url> ~/deskhub
cd ~/deskhub
cp .env.example .env.local
npm install
npm run build
```

Edit `.env.local` for Google OAuth and optional sports settings. Edit `data/settings.json` through the on-screen settings page or copy from `data/settings.example.json`.

## systemd Service

Copy the service file and enable it:

```bash
sudo cp deploy/deskhub.service /etc/systemd/system/deskhub.service
sudo systemctl daemon-reload
sudo systemctl enable --now deskhub.service
```

Check logs:

```bash
journalctl -u deskhub.service -f
```

## Chromium Kiosk

Copy the desktop autostart file:

```bash
mkdir -p ~/.config/autostart
cp deploy/deskhub-kiosk.desktop ~/.config/autostart/deskhub-kiosk.desktop
```

Reboot the Pi. Chromium should open to `http://localhost:4173`.

## Brightness

Waveshare documents DDC/CI brightness control with `ddcutil`:

```bash
sudo apt-get install ddcutil -y
sudo ddcutil detect
sudo ddcutil setvcp 10 80
```

The on-screen brightness slider currently stores the desired value in settings; wiring it to `ddcutil` can be added once the Pi confirms the monitor exposes DDC/CI consistently.

## Sources

- [Waveshare 10.4HP-CAPQLED wiki](https://www.waveshare.com/wiki/10.4HP-CAPQLED)
- [Raspberry Pi config.txt documentation](https://www.raspberrypi.com/documentation/computers/config_txt.html)
