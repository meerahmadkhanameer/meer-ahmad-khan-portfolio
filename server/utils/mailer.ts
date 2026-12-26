import nodemailer from 'nodemailer';

export interface ContactPayload {
  name: string;
  email: string;
  subject: string;
  projectType: string;
  message: string;
}

export interface EmailDispatchResult {
  mode: 'smtp' | 'dev-log';
  messageId?: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function isSmtpConfigured(): boolean {
  return Boolean(
    process.env.SMTP_HOST &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASS &&
      (process.env.CONTACT_TO_EMAIL || 'meerahmadkhanameer@gmail.com')
  );
}

export async function dispatchContactEmail(
  payload: ContactPayload
): Promise<EmailDispatchResult> {
  const recipient = process.env.CONTACT_TO_EMAIL || 'meerahmadkhanameer@gmail.com';

  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.info('[Portfolio Contact API] SMTP not configured; logged validated inquiry:', {
      name: payload.name,
      email: payload.email,
      projectType: payload.projectType,
      subject: payload.subject,
      receivedAt: new Date().toISOString(),
    });
    return { mode: 'dev-log' };
  }

  const port = Number(process.env.SMTP_PORT || 587);
  const secure = process.env.SMTP_SECURE === 'true' || port === 465;

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  const safeName = escapeHtml(payload.name);
  const safeEmail = escapeHtml(payload.email);
  const safeSubject = escapeHtml(payload.subject);
  const safeProjectType = escapeHtml(payload.projectType);
  const safeMessage = escapeHtml(payload.message).replace(/\n/g, '<br />');

  const info = await transporter.sendMail({
    from: process.env.CONTACT_FROM_EMAIL || process.env.SMTP_USER,
    to: recipient,
    replyTo: payload.email,
    subject: `[Meer Ahmad Khan Portfolio · ${payload.projectType}] ${payload.subject}`,
    text: [
      `New Portfolio Inquiry for Meer Ahmad Khan`,
      `Name: ${payload.name}`,
      `Email: ${payload.email}`,
      `Project Type: ${payload.projectType}`,
      `Subject: ${payload.subject}`,
      ``,
      `Message:`,
      payload.message,
    ].join('\n'),
    html: `
      <div style="font-family:Inter,system-ui,sans-serif;max-width:600px;margin:0 auto;padding:24px;background:#070709;color:#f4f4f5;border-radius:16px;border:1px solid #27272a;">
        <p style="margin:0 0 8px;font-size:12px;letter-spacing:0.12em;text-transform:uppercase;color:#f5ed00;font-weight:700;">Meer Ahmad Khan · Portfolio Inquiry</p>
        <h2 style="margin:0 0 18px;font-size:20px;color:#ffffff;">${safeSubject}</h2>
        <table style="width:100%;border-collapse:collapse;margin-bottom:18px;background:#101114;border-radius:12px;overflow:hidden;border:1px solid #27272a;">
          <tr><td style="padding:10px 14px;font-weight:600;color:#a1a1aa;width:130px;border-bottom:1px solid #27272a;">Name</td><td style="padding:10px 14px;border-bottom:1px solid #27272a;color:#ffffff;">${safeName}</td></tr>
          <tr><td style="padding:10px 14px;font-weight:600;color:#a1a1aa;border-bottom:1px solid #27272a;">Email</td><td style="padding:10px 14px;border-bottom:1px solid #27272a;"><a href="mailto:${safeEmail}" style="color:#facc15;">${safeEmail}</a></td></tr>
          <tr><td style="padding:10px 14px;font-weight:600;color:#a1a1aa;">Project Type</td><td style="padding:10px 14px;color:#ffffff;">${safeProjectType}</td></tr>
        </table>
        <div style="background:#101114;padding:16px;border-radius:12px;border:1px solid #27272a;line-height:1.65;color:#d4d4d8;">
          ${safeMessage}
        </div>
      </div>
    `,
  });

  return {
    mode: 'smtp',
    messageId: info.messageId,
  };
}
