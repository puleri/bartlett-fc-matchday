# Bartlett FC Matchday

Frontend MVP for the "Inside Bartlett FC" matchday platform, built with Next.js, TypeScript, and Tailwind CSS.

## Getting Started

Install dependencies, then run the local development server:

```bash
npm install
npm run dev
```

Open `http://localhost:3000` to view the app.

## Production configuration

Set `NEXT_PUBLIC_SITE_URL` to the public HTTPS origin before deploying so canonical, Open Graph,
and Twitter preview URLs point to the production site:

```bash
NEXT_PUBLIC_SITE_URL=https://matchday.example.com
```

Vercel deployments fall back to `VERCEL_PROJECT_PRODUCTION_URL` automatically. The app discovers
the active RATS season at runtime and keeps the most recent verified schedule/table in browser
storage for graceful upstream outages.

## Scripts

```bash
npm run dev
npm run lint
npm run build
```

## Routes

- `/` - next match, complete schedule, and live standings
- `/opengraph-image` - generated social sharing preview
