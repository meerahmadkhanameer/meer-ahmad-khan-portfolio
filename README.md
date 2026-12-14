# Meer Ahmad Khan — Developer Portfolio

Full-stack, mobile, and cloud engineering portfolio built with React, TypeScript, Tailwind CSS, Framer Motion, GSAP ScrollTrigger, Lenis, Three.js WebGL shaders, and Vercel-ready Node.js API endpoints.

## Centralized Profile Configuration

All personal identity details, contact links, skills, experience, projects, and verified Credly badges live in one file:

- [`src/data/profile.ts`](./src/data/profile.ts)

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

## Deploying to GitHub & Vercel

1. Push this repository to GitHub (`.env` and `node_modules` are excluded via `.gitignore`).
2. Import the repository in **Vercel** (`vercel.json` automatically configures the Vite `dist/` output and `/api/*` serverless routes).
3. In Vercel **Project Settings → Environment Variables**, add:
   - `SMTP_HOST`
   - `SMTP_PORT`
   - `SMTP_SECURE`
   - `SMTP_USER`
   - `SMTP_PASS`
   - `CONTACT_FROM_EMAIL`
   - `CONTACT_TO_EMAIL` (`meerahmadkhanmeer@gmail.com`)
4. Deploy. All frontend routes and serverless API endpoints (`/api/health`, `/api/contact`, `/api/resume`) run out of the box.
