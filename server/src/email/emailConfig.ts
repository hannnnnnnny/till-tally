type EnvSource = Record<string, string | undefined>;

export type SmtpConfig = {
  host: string;
  port: number;
  secure: boolean;
  user?: string;
  pass?: string;
};

export type EmailConfig = {
  transport: 'smtp' | 'memory';
  smtp?: SmtpConfig;
  from: string;
  publicAppUrl: string;
};

const DEV_FROM = 'TillTally <no-reply@tilltally.local>';

function read(source: EnvSource, name: string): string | undefined {
  const value = source[name]?.trim();
  return value ? value : undefined;
}

function readPublicAppUrl(source: EnvSource, isProduction: boolean): string {
  const raw = read(source, 'PUBLIC_APP_URL');
  if (!raw && isProduction) throw new Error('PUBLIC_APP_URL is required in production');
  const url = new URL(raw ?? 'http://localhost:5173');
  const isLocalhost = url.hostname === 'localhost' || url.hostname === '127.0.0.1';
  if (isProduction && url.protocol !== 'https:' && !isLocalhost) {
    throw new Error('PUBLIC_APP_URL must use https in production');
  }
  return url.origin;
}

function readSmtp(source: EnvSource, isProduction: boolean): SmtpConfig {
  const host = read(source, 'SMTP_HOST');
  if (!host && isProduction) throw new Error('SMTP_HOST is required in production');
  const port = Number(read(source, 'SMTP_PORT') ?? (host ? 587 : 1025));
  if (!Number.isInteger(port) || port <= 0 || port > 65_535) {
    throw new Error('SMTP_PORT must be a valid port number');
  }

  return {
    host: host ?? 'localhost',
    port,
    secure: read(source, 'SMTP_SECURE') === 'true' || port === 465,
    user: read(source, 'SMTP_USER'),
    pass: read(source, 'SMTP_PASS'),
  };
}

// Development defaults to the Mailpit container (SMTP localhost:1025, inbox on :8025).
export function loadEmailConfig(source: EnvSource = process.env): EmailConfig {
  const nodeEnv = read(source, 'NODE_ENV') ?? 'development';
  const isProduction = nodeEnv === 'production';

  if (read(source, 'EMAIL_TRANSPORT') === 'memory') {
    if (nodeEnv !== 'test') throw new Error('EMAIL_TRANSPORT=memory is only allowed in tests');
    return { transport: 'memory', from: DEV_FROM, publicAppUrl: readPublicAppUrl(source, false) };
  }

  const smtp = readSmtp(source, isProduction);
  const from = read(source, 'EMAIL_FROM');
  if (!from && isProduction) throw new Error('EMAIL_FROM is required in production');

  return {
    transport: 'smtp',
    smtp,
    from: from ?? DEV_FROM,
    publicAppUrl: readPublicAppUrl(source, isProduction),
  };
}
