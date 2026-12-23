import nodemailer from "nodemailer";

type MailMessage = {
  to: string;
  subject: string;
  text: string;
  html?: string;
  replyTo?: string;
};

function smtpConfigured() {
  return Boolean(
    process.env.SMTP_HOST &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASS &&
      process.env.SMTP_FROM
  );
}

/**
 * Send a transactional email via the workshop SMTP relay.
 * Returns false when SMTP is not configured or delivery fails — callers
 * must not treat that as a hard error for lead capture.
 */
export async function sendMail(message: MailMessage): Promise<boolean> {
  if (!smtpConfigured()) {
    console.warn("[mail] SMTP is not configured; skipping send");
    return false;
  }

  const port = Number(process.env.SMTP_PORT || 587);
  const secure = port === 465;

  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
    // Internal docker hostname != cert CN (mail.drumstar.ru) — override SNI.
    tls: process.env.SMTP_TLS_SERVERNAME
      ? { servername: process.env.SMTP_TLS_SERVERNAME }
      : undefined,
  });

  try {
    await transport.sendMail({
      from: process.env.SMTP_FROM,
      to: message.to,
      subject: message.subject,
      text: message.text,
      html: message.html,
      replyTo: message.replyTo,
    });
    return true;
  } catch (error) {
    console.error("[mail] send failed:", error);
    return false;
  } finally {
    transport.close();
  }
}
