import { requireAuth } from '../auth/middleware';
import { requireBusinessAccess } from '../businesses/middleware';
import { requirePermission } from '../businesses/permissions';
import { reportRateLimit } from '../http/rateLimit';
import { createReportsRouter, type ReportsRouterDependencies } from './reportsRouterFactory';
import { generateWeeklyReport, getWeeklyReport } from './weeklyReportService';

const dependencies: ReportsRouterDependencies = {
  requireAuth,
  requireBusinessAccess,
  reportRateLimit,
  requireGeneratePermission: requirePermission('reports.generate'),
  generateWeeklyReport,
  getWeeklyReport,
};

export const reportsRouter = createReportsRouter(dependencies);
