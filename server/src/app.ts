import 'dotenv/config';
import { createApp } from './createApp';
import { getEmailConfig } from './email/emailSender';
import { initErrorReporting } from './observability/errorReporting';
import { logger } from './observability/logger';

initErrorReporting(process.env.SENTRY_DSN, process.env.NODE_ENV ?? 'development');
// Fail fast on missing production email settings instead of silently dropping emails.
getEmailConfig();
const app = createApp();
const port = Number(process.env.PORT ?? 4000);

app.listen(port, () => {
  logger.info({ port }, 'TillTally API listening');
});

export default app;
