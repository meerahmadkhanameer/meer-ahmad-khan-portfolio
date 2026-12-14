import { Router, Request, Response } from 'express';
import rateLimit from 'express-rate-limit';
import { processContactSubmission } from '../utils/contactHandler.js';

export const contactRouter = Router();

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 8,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    ok: false,
    error: 'Too many requests from this IP. Please try again in 15 minutes.',
  },
});

contactRouter.post('/', contactLimiter, async (req: Request, res: Response) => {
  const result = await processContactSubmission(req.body);
  res.status(result.status).json(result.body);
});
