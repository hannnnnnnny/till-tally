import * as Sentry from '@sentry/node';

let enabled = false;

// Optional: only active when SENTRY_DSN is configured. Request bodies, cookies and auth headers
// are stripped before anything leaves the server.
export function initErrorReporting(dsn: string | undefined, environment: string): void {
  if (!dsn) return;

  Sentry.init({
    dsn,
    environment,
    tracesSampleRate: 0,
    beforeSend(event) {
      if (event.request) {
        delete event.request.cookies;
        delete event.request.data;
        if (event.request.headers) {
          delete event.request.headers.authorization;
          delete event.request.headers.cookie;
        }
      }
      return event;
    },
  });
  enabled = true;
}

export function reportServerError(error: unknown, requestId: string | undefined): void {
  if (!enabled) return;
  Sentry.captureException(error, { tags: requestId ? { requestId } : undefined });
}
