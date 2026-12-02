import { type RequestHandler } from 'express';
import helmet from 'helmet';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

// The API only returns JSON, so the strictest policy applies; responses can carry tokens and
// business data, so nothing is cached by browsers or proxies.
const helmetHeaders = helmet({
  contentSecurityPolicy: {
    useDefaults: false,
    directives: { defaultSrc: ["'none'"], frameAncestors: ["'none'"] },
  },
  frameguard: { action: 'deny' },
  strictTransportSecurity: { maxAge: 31_536_000, includeSubDomains: true },
});

export const apiSecurityHeaders: RequestHandler = (req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  helmetHeaders(req, res, next);
};

export function parseAllowedOrigins(value: string | undefined): string[] {
  return (value ?? '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)
    .map((origin) => {
      try {
        return new URL(origin).origin;
      } catch {
        throw new Error(`CLIENT_ORIGIN contains an invalid origin: ${origin}`);
      }
    });
}

// CSRF defence for cookie-authenticated routes: browsers always send Origin on cross-site
// state-changing requests, so a foreign Origin is refused. Requests without Origin
// (server-to-server, curl) carry no ambient browser credentials and are allowed.
export function createTrustedOriginGuard(allowedOrigins: string[]): RequestHandler {
  const allowed = new Set(allowedOrigins);

  return (req, res, next) => {
    const origin = req.get('origin');

    if (SAFE_METHODS.has(req.method) || origin === undefined) {
      next();
      return;
    }

    const sameOrigin = `${req.protocol}://${req.get('host')}`;

    if (origin === sameOrigin || allowed.has(origin)) {
      next();
      return;
    }

    res.status(403).json({
      error: { code: 'UNTRUSTED_ORIGIN', message: 'Request origin is not allowed' },
    });
  };
}
