# Meer Ahmad Khan — Developer Portfolio

Full-stack, mobile, and cloud engineering portfolio built with React, TypeScript, Tailwind CSS, Framer Motion, GSAP ScrollTrigger, Lenis, Three.js WebGL graphics, Vercel Web Analytics & Speed Insights, and Node.js serverless endpoints.

- **Live Website (Vercel Production):** https://meer-ahmad-khan-portfolio.vercel.app
- **GitHub Repository:** https://github.com/meerahmadkhanameer/meer-ahmad-khan-portfolio

## Centralized Profile Configuration

All personal identity details, contact links, skills, experience, projects, and verified Credly badges live in one file:

- [`src/data/profile.ts`](./src/data/profile.ts)

## Performance & Hosting Architecture

- **Primary Hosting (Vercel):** Configured with automatic `main` production deployments and branch/PR preview deployments via GitHub integration.
- **Why Vercel instead of GitHub Pages:** GitHub Pages hosts static assets only and cannot execute the Node.js serverless endpoints (`/api/health`, `/api/contact` SMTP/Zod validation, and `/api/resume` HTML resume generator). Vercel serves the optimized Vite static bundle at the edge alongside Serverless Functions and Web Analytics / Speed Insights.
- **Speed Optimizations:** Inlined critical CSS, WebP imagery, chunked GPU `DataTexture` Earth generation, Canvas2D pre-rendered starfield sprites, deferred below-the-fold route/section loading, and immutable asset cache headers in [`vercel.json`](./vercel.json).

## Local Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and set your SMTP credentials for live email forwarding:
   ```bash
   cp .env.example .env
   ```
3. Run both the Vite frontend and Express API server locally:
   ```bash
   npm run dev
   ```

## Deploying & Environment Variables on Vercel

Pushes to `main` automatically deploy to production on Vercel, and feature branches/PRs generate isolated preview deployments (`vercel.json` configures Vite `dist/` output, `/api/*` serverless functions, and cache/security headers).

To enable live SMTP email forwarding for `/api/contact`, add these variables in **Vercel → Project Settings → Environment Variables**:

- `SMTP_HOST`
- `SMTP_PORT`
- `SMTP_SECURE`
- `SMTP_USER`
- `SMTP_PASS`
- `CONTACT_FROM_EMAIL`
- `CONTACT_TO_EMAIL` (`meerahmadkhanmeer@gmail.com`)
