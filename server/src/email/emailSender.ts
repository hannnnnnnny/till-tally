import nodemailer from 'nodemailer';
import { logger } from '../observability/logger';
import { loadEmailConfig, type EmailConfig } from './emailConfig';

export type EmailMessage = {
  to: string;
  subject: string;
  text: string;
  html: string;
};

export type EmailSender = {
  send(message: EmailMessage): Promise<void>;
};

export type MemoryEmailSender = EmailSender & { sent: EmailMessage[] };

export function createMemoryEmailSender(): MemoryEmailSender {
  const sent: EmailMessage[] = [];
  return {
    sent,
    async send(message) {
      sent.push(message);
    },
  };
}

export function createSmtpEmailSender(config: EmailConfig): EmailSender {
  if (!config.smtp) throw new Error('SMTP configuration is missing');
  const { host, port, secure, user, pass } = config.smtp;
  const transport = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: user && pass ? { user, pass } : undefined,
    // Refuse to downgrade to plaintext when the server advertises STARTTLS.
    requireTLS: !secure && host !== 'localhost' && host !== 'mail',
  });

  return {
    async send(message) {
      await transport.sendMail({ from: config.from, ...message });
      logger.info({ subject: message.subject }, 'Email sent');
    },
  };
}

let sharedSender: EmailSender | undefined;
let sharedConfig: EmailConfig | undefined;

export function getEmailConfig(): EmailConfig {
  sharedConfig ??= loadEmailConfig();
  return sharedConfig;
}

export function getEmailSender(): EmailSender {
  if (!sharedSender) {
    const config = getEmailConfig();
    sharedSender =
      config.transport === 'memory' ? createMemoryEmailSender() : createSmtpEmailSender(config);
  }
  return sharedSender;
}
