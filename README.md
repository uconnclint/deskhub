# DeskHub

A Raspberry Pi 5 touchscreen dashboard for the Waveshare 10.4-inch 1600x720 QLED display. The UI is a split-flap desk appliance: flip clock, weather, sports, news, Google Calendar, and Google Drive photos.

## Local Development

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:4173](http://localhost:4173).

## Configuration

- Everyday settings are saved to `data/settings.json`.
- Defaults live in `data/settings.example.json`.
- Secrets live in `.env.local`.
- Google Calendar and Drive require `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `GOOGLE_REDIRECT_URI`.

After setting Google OAuth credentials, open `/settings` and use **CONNECT GOOGLE**.

## Production

```bash
npm run build
npm start
```

For Raspberry Pi setup, see [docs/raspberry-pi.md](docs/raspberry-pi.md).
