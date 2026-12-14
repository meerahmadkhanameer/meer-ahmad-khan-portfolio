import { isSmtpConfigured } from '../server/utils/mailer.js';

interface ServerlessRequest {
  method?: string;
}

interface ServerlessResponse {
  status: (code: number) => ServerlessResponse;
  json: (body: unknown) => void;
}

export default function handler(req: ServerlessRequest, res: ServerlessResponse) {
  if (req.method !== 'GET') {
    res.status(405).json({ ok: false, error: 'Method not allowed' });
    return;
  }

  res.status(200).json({
    ok: true,
    service: 'portfolio-api',
    runtime: 'vercel-serverless',
    smtpConfigured: isSmtpConfigured(),
    timestamp: new Date().toISOString(),
  });
}
