import { Role } from '@prisma/client';
import { type RequestHandler } from 'express';

export type Permission =
  | 'analytics.save'
  | 'reports.generate'
  | 'data.import'
  | 'workspace.export'
  | 'members.manage'
  | 'workspace.delete'
  | 'workspace.transfer';

// Viewers can read everything; analysts can also save analysis and generate reports; admins
// manage data and people; only the owner can delete or hand over the workspace.
const ROLE_PERMISSIONS: Record<Role, ReadonlySet<Permission>> = {
  [Role.VIEWER]: new Set(),
  [Role.ANALYST]: new Set(['analytics.save', 'reports.generate']),
  [Role.ADMIN]: new Set([
    'analytics.save',
    'reports.generate',
    'data.import',
    'workspace.export',
    'members.manage',
  ]),
  [Role.OWNER]: new Set([
    'analytics.save',
    'reports.generate',
    'data.import',
    'workspace.export',
    'members.manage',
    'workspace.delete',
    'workspace.transfer',
  ]),
};

const ROLE_RANK: Record<Role, number> = {
  [Role.VIEWER]: 0,
  [Role.ANALYST]: 1,
  [Role.ADMIN]: 2,
  [Role.OWNER]: 3,
};

export function can(role: Role | undefined, permission: Permission): boolean {
  return role !== undefined && ROLE_PERMISSIONS[role].has(permission);
}

export function outranks(actor: Role, target: Role): boolean {
  return ROLE_RANK[actor] > ROLE_RANK[target];
}

const READ_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

// Runs after requireBusinessAccess, which sets req.businessRole.
export function requirePermission(
  permission: Permission,
  options = { writesOnly: false },
): RequestHandler {
  return (req, res, next) => {
    if ((options.writesOnly && READ_METHODS.has(req.method)) || can(req.businessRole, permission)) {
      next();
      return;
    }
    res.status(403).json({
      error: {
        code: 'FORBIDDEN',
        message: 'Your role in this workspace does not allow this. Ask an admin or the owner.',
      },
    });
  };
}
