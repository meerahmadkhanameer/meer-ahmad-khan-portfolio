import { buildResumeHtml } from '../server/utils/resumeTemplate.js';

interface ServerlessRequest {
  method?: string;
  query?: Record<string, string | string[] | undefined>;
}

interface ServerlessResponse {
  status: (code: number) => ServerlessResponse;
  send: (body: string) => void;
  json: (body: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

export default function handler(req: ServerlessRequest, res: ServerlessResponse) {
  if (req.method !== 'GET') {
    res.status(405).json({ ok: false, error: 'Method not allowed' });
    return;
  }

  const isDownload = req.query?.download === '1';

  if (isDownload) {
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="Meer-Ahmad-Khan-Resume.html"'
    );
  }
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.status(200).send(buildResumeHtml());
}
