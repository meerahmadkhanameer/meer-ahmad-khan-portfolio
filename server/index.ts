import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import path from 'node:path';
import fs from 'node:fs';
import { contactRouter } from './routes/contact.js';
import { resumeRouter } from './routes/resume.js';
import { isSmtpConfigured } from './utils/mailer.js';

const app = express();
const PORT = Number(process.env.PORT || 5000);
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

app.use(
  cors({
    origin:
      process.env.NODE_ENV === 'production'
        ? true
        : [CLIENT_ORIGIN, 'http://localhost:5173', 'http://127.0.0.1:5173'],
    methods: ['GET', 'POST'],
  })
);

app.use(express.json({ limit: '64kb' }));

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'portfolio-api',
    smtpConfigured: isSmtpConfigured(),
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/contact', contactRouter);
app.use('/api/resume', resumeRouter);

// Serve built frontend in production when dist/ exists
const distPath = path.resolve(process.cwd(), 'dist');
if (process.env.NODE_ENV === 'production' && fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('[Server Error]', err);
  res.status(500).json({ ok: false, error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(
    `[Portfolio API] Running on http://localhost:${PORT} (SMTP configured: ${isSmtpConfigured()})`
  );
});
