import pino, { type DestinationStream, type Logger } from 'pino';

// Anything that can authenticate a user or call a third party must never reach the logs.
const REDACTED_PATHS = [
  'req.headers.authorization',
  'req.headers.cookie',
  'res.headers["set-cookie"]',
  ...['password', 'newPassword', 'currentPassword', 'token', 'accessToken', 'refreshToken'].flatMap(
    (key) => [key, `*.${key}`],
  ),
  ...['secret', 'apiSecret', 'apiKey', 'webhookSecret'].flatMap((key) => [key, `*.${key}`]),
];

type LoggerOptions = {
  level?: string;
  destination?: DestinationStream;
};

export function createLogger(options: LoggerOptions = {}): Logger {
  const level = options.level ?? defaultLevel();
  const config = {
    level,
    base: { service: 'till-tally-api' },
    redact: { paths: REDACTED_PATHS, censor: '[REDACTED]' },
    timestamp: pino.stdTimeFunctions.isoTime,
  };

  return options.destination ? pino(config, options.destination) : pino(config);
}

function defaultLevel(): string {
  if (process.env.LOG_LEVEL) return process.env.LOG_LEVEL;
  return process.env.NODE_ENV === 'test' ? 'silent' : 'info';
}

export const logger = createLogger();
