import express, { type Express } from 'express';
import { analyticsRouter } from './analytics/routes';
import { profileRouter } from './account/profileRoutes';
import { accountRouter } from './auth/accountRoutes';
import { authRouter } from './auth/routes';
import { businessLifecycleRouter } from './businesses/lifecycleRoutes';
import { inviteRouter } from './businesses/inviteRoutes';
import { memberRouter } from './businesses/memberRoutes';
import { onboardingRouter } from './businesses/onboardingRoutes';
import { settingsRouter } from './businesses/settingsRoutes';
import { businessesRouter } from './businesses/routes';
import { dashboardRouter } from './dashboard/routes';
import { healthRouter } from './health/routes';
import { importRouter } from './imports/routes';
import { shopifyConnectionRouter } from './integrations/shopify/connectionRoutes';
import { inventoryRouter } from './inventory/routes';
import { productsRouter } from './products/routes';
import { reportsRouter } from './reports/routes';
import { errorHandler, notFoundHandler } from './http/errorMiddleware';
import { logger } from './observability/logger';
import { createRequestContext } from './observability/requestContext';
import {
  apiSecurityHeaders,
  createTrustedOriginGuard,
  parseAllowedOrigins,
} from './security/apiSecurity';

// Kept separate from app.ts so integration tests can mount the real API without binding a port.
export function createApp(): Express {
  const app = express();

  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use(createRequestContext(logger));
  app.use(apiSecurityHeaders);
  app.use(createTrustedOriginGuard(parseAllowedOrigins(process.env.CLIENT_ORIGIN)));
  app.use(express.json({ limit: '1mb' }));
  app.use('/api/analytics', analyticsRouter);
  app.use('/api/auth', authRouter);
  app.use('/api/auth', accountRouter);
  app.use('/api/account', profileRouter);
  app.use('/api/businesses', businessesRouter);
  app.use('/api/businesses', businessLifecycleRouter);
  app.use('/api/businesses', memberRouter);
  app.use('/api/businesses', onboardingRouter);
  app.use('/api/businesses', settingsRouter);
  app.use('/api/businesses', shopifyConnectionRouter);
  app.use('/api/invites', inviteRouter);
  app.use('/api/dashboard', dashboardRouter);
  app.use('/api/import', importRouter);
  app.use('/api/inventory', inventoryRouter);
  app.use('/api/products', productsRouter);
  app.use('/api/reports', reportsRouter);
  app.use('/api/health', healthRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
