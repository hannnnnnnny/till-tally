import { type Request } from 'express';
import { prisma } from '../db/prisma';

// The signed-in user's membership in the business named by the :id route parameter.
export async function loadRouteMembership(req: Request) {
  if (!req.userId || !req.params.id) return null;
  return prisma.businessMember.findUnique({
    where: { businessId_userId: { businessId: req.params.id, userId: req.userId } },
    select: {
      role: true,
      business: { select: { id: true, name: true, ownerId: true } },
      user: { select: { id: true, name: true, email: true, emailVerifiedAt: true } },
    },
  });
}

export type RouteMembership = NonNullable<Awaited<ReturnType<typeof loadRouteMembership>>>;
