# EdCubator LMS

An AI-powered learning management system built with React + Vite + TypeScript.

## Features

- 🧠 AI-generated personalised learning paths (via Claude API)
- 🤖 **Edu** — real-time AI mentor chat (powered by Claude)
- 📚 Course & lesson viewer with progress tracking
- 👤 Mentor booking page
- 📊 Progress analytics & activity heatmap
- 🎖️ Certificate tracking
- 📄 Resource library

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure the Anthropic API Key

The app calls the Anthropic API directly from the browser. To enable this you need to set up a proxy or use the Anthropic API with CORS support.

**Option A — Vite proxy (recommended for local dev)**

Add this to `vite.config.ts`:

```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api/anthropic': {
        target: 'https://api.anthropic.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/anthropic/, ''),
        headers: {
          'x-api-key': process.env.ANTHROPIC_API_KEY ?? '',
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
        },
      },
    },
  },
})
```

Then update the fetch URL in `src/App.tsx` → `callAI` function from:
```
https://api.anthropic.com/v1/messages
```
to:
```
/api/anthropic/v1/messages
```

And remove the API key from headers (it will be injected by the proxy).

**Option B — Direct browser access (simplest)**

Add your API key directly in `src/App.tsx` in the `callAI` function headers:
```ts
headers: {
  "Content-Type": "application/json",
  "x-api-key": "YOUR_API_KEY_HERE",
  "anthropic-version": "2023-06-01",
  "anthropic-dangerous-direct-browser-access": "true",
},
```

> ⚠️ Never expose API keys in production. Use a backend proxy for production deployments.

### 3. Run the dev server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

### 4. Build for production

```bash
npm run build
```

## Project Structure

```
edcubator/
├── index.html
├── vite.config.ts
├── tsconfig.json
├── package.json
└── src/
    ├── main.tsx        # React entry point
    └── App.tsx         # All components & logic (single-file architecture)
```

## Demo

Click **"👤 Demo as Ananya"** on the login screen to skip auth and go straight to onboarding.

## Tech Stack

- **React 18** + **TypeScript**
- **Vite 5** (dev server & bundler)
- **Claude API** (claude-sonnet-4-20250514) for AI features
- CSS-in-JS via injected `<style>` tag (no external CSS framework)
- Google Fonts: Syne + DM Sans
