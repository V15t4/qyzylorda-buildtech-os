# Qyzylorda BuildTech OS

A bilingual (Russian/Kazakh) construction oversight workstation built with Vite, React, TypeScript, Tailwind CSS, and Leaflet.

## Run locally

```bash
npm ci
npm run dev
```

## Vision API

Copy `.env.example` to `.env.local` and add a compatible Vision API key. The current browser-only demo reads `VITE_VISION_API_KEY` in the client, so do not use a production secret here. Without a key, image signatures and the local demo-site telemetry feed the offline review path.

## GitHub Pages

Pushes to `main` run the Pages workflow and publish the static build. The deployment intentionally omits API credentials; live Vision calls require a server-side proxy in a production setup.
