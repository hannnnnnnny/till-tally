import { useBusinesses } from './BusinessContext';
import { type Business } from './types';

export type Permission =
  | 'analytics.save'
  | 'reports.generate'
  | 'data.import'
  | 'workspace.export'
  | 'members.manage'
  | 'workspace.delete'
  | 'workspace.transfer';

type Role = Business['role'];

// Mirrors server/src/businesses/permissions.ts; the server remains the authority.
const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  VIEWER: [],
  ANALYST: ['analytics.save', 'reports.generate'],
  ADMIN: [
    'analytics.save',
    'reports.generate',
    'data.import',
    'workspace.export',
    'members.manage',
  ],
  OWNER: [
    'analytics.save',
    'reports.generate',
    'data.import',
    'workspace.export',
    'members.manage',
    'workspace.delete',
    'workspace.transfer',
  ],
};

export const ROLE_LABELS: Record<Role, string> = {
  OWNER: 'Owner',
  ADMIN: 'Admin',
  ANALYST: 'Analyst',
  VIEWER: 'Viewer',
};

export function can(role: Role | undefined, permission: Permission): boolean {
  return role !== undefined && ROLE_PERMISSIONS[role].includes(permission);
}

export function useCan(permission: Permission): boolean {
  const { activeBusiness } = useBusinesses();
  return can(activeBusiness?.role, permission);
}
