import { z } from 'zod';
import fs from 'node:fs/promises';
import path from 'node:path';
import { dispatchContactEmail } from './mailer.js';

export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Please enter your name (at least 2 characters).')
    .max(100, 'Name must be under 100 characters.'),
  email: z
    .string()
    .trim()
    .email('Please enter a valid email address.')
    .max(160, 'Email must be under 160 characters.'),
  subject: z
    .string()
    .trim()
    .min(3, 'Subject must be at least 3 characters.')
    .max(150, 'Subject must be under 150 characters.'),
  projectType: z.enum([
    'Full-Stack Web App',
    'Mobile App (iOS / Android)',
    'Cloud & DevOps Architecture',
    'UI/UX Design & Prototype',
    'AI & Automation Solution',
    'General / Hiring Inquiry',
  ]),
  message: z
    .string()
    .trim()
    .min(12, 'Please share a bit more detail (at least 12 characters).')
    .max(3000, 'Message must be under 3000 characters.'),
  website: z.string().max(200).optional(),
});

async function appendInquiryLog(record: Record<string, unknown>) {
  // Skip local file writes on read-only serverless runtimes such as Vercel
  if (process.env.VERCEL === '1') return;

  try {
    const dataDir = path.resolve(process.cwd(), 'server', 'data');
    await fs.mkdir(dataDir, { recursive: true });
    const logPath = path.join(dataDir, 'inquiries.log');
    await fs.appendFile(logPath, JSON.stringify(record) + '\n', 'utf8');
  } catch (err) {
    console.warn('[Portfolio Contact API] Could not write local inquiry log:', err);
  }
}

export interface ContactActionResult {
  status: number;
  body: {
    ok: boolean;
    message?: string;
    error?: string;
    deliveryMode?: string;
    fieldErrors?: Record<string, string>;
  };
}

export async function processContactSubmission(rawBody: unknown): Promise<ContactActionResult> {
  const parsed = contactSchema.safeParse(rawBody);

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] || 'form');
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return {
      status: 400,
      body: {
        ok: false,
        error: 'Please check the highlighted fields and try again.',
        fieldErrors,
      },
    };
  }

  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    return {
      status: 200,
      body: {
        ok: true,
        message: 'Thank you for reaching out.',
        deliveryMode: 'filtered',
      },
    };
  }

  const payload = {
    name: parsed.data.name,
    email: parsed.data.email,
    subject: parsed.data.subject,
    projectType: parsed.data.projectType,
    message: parsed.data.message,
  };

  try {
    const result = await dispatchContactEmail(payload);
    await appendInquiryLog({
      ...payload,
      deliveryMode: result.mode,
      receivedAt: new Date().toISOString(),
    });

    return {
      status: 201,
      body: {
        ok: true,
        deliveryMode: result.mode,
        message:
          result.mode === 'smtp'
            ? 'Your message has been sent directly to Meer Ahmad Khan. Expect a response shortly.'
            : 'Your inquiry passed validation and was recorded (configure SMTP_* environment variables for live email delivery).',
      },
    };
  } catch (error) {
    console.error('[Portfolio Contact API] Failed to dispatch inquiry:', error);
    return {
      status: 502,
      body: {
        ok: false,
        error:
          'Unable to deliver your message right now. Please message on WhatsApp (+923058222405) or email meerahmadkhanameer@gmail.com.',
      },
    };
  }
}
