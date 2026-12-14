import { Router, Request, Response } from 'express';
import { buildResumeHtml } from '../utils/resumeTemplate.js';

export const resumeRouter = Router();

resumeRouter.get('/', (req: Request, res: Response) => {
  const isDownload = req.query.download === '1';

  if (isDownload) {
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="Meer-Ahmad-Khan-Resume.html"'
    );
  }
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(buildResumeHtml());
});
