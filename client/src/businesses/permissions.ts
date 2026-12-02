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

const ROLE_RANK: Record<Role, number> = { VIEWER: 0, ANALYST: 1, ADMIN: 2, OWNER: 3 };

export function outranks(actor: Role, target: Role): boolean {
  return ROLE_RANK[actor] > ROLE_RANK[target];
}

// Roles an actor may give to someone else: never Owner (that is a transfer) and only below them.
export function assignableRoles(actor: Role): Role[] {
  return (['ADMIN', 'ANALYST', 'VIEWER'] as const).filter((role) => outranks(actor, role));
}
