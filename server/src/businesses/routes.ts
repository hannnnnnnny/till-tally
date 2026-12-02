import { Role } from '@prisma/client';
import { type Response, Router } from 'express';
import { requireAuth } from '../auth/middleware';
import { prisma } from '../db/prisma';
import { asyncHandler } from '../http/asyncHandler';
import { parseWorkspaceSettings } from './workspaceSettings';

export const businessesRouter = Router();

type BusinessField = 'name' | 'industry' | 'city' | 'currency' | 'timezone';
type BusinessErrorCode = 'UNAUTHENTICATED' | 'NO_BUSINESS_ACCESS' | 'NOT_FOUND';

function sendBusinessError(
  res: Response,
  statusCode: number,
  code: BusinessErrorCode,
  message: string,
): Response {
  return res.status(statusCode).json({
    error: {
      code,
      message,
    },
  });
}

function sendValidationError(res: Response, field: BusinessField, message: string): Response {
  return res.status(400).json({
    error: {
      code: 'VALIDATION_ERROR',
      message,
      details: [
        {
          field,
          message,
        },
      ],
    },
  });
}

businessesRouter.post(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    if (!req.userId) {
      return sendBusinessError(res, 401, 'UNAUTHENTICATED', 'Missing authenticated user');
    }

    const userId = req.userId;
    const parsed = parseWorkspaceSettings((req.body ?? {}) as Record<string, unknown>);

    if (!parsed.ok) {
      return sendValidationError(res, parsed.field as BusinessField, parsed.message);
    }
    if (!parsed.value.name) {
      return sendValidationError(res, 'name', 'Business name must be between 1 and 160 characters');
    }
    const { name, industry = null, city = null, currency, timezone } = parsed.value;

    const business = await prisma.$transaction(async (tx) => {
      const createdBusiness = await tx.business.create({
        data: {
          ownerId: userId,
          name,
          industry,
          city,
          ...(currency ? { currency } : {}),
          ...(timezone ? { timezone } : {}),
        },
        select: {
          id: true,
          name: true,
          industry: true,
          city: true,
          currency: true,
          timezone: true,
          createdAt: true,
        },
      });

      await tx.businessMember.create({
        data: {
          businessId: createdBusiness.id,
          userId,
          role: Role.OWNER,
        },
      });

      return createdBusiness;
    });

    return res.status(201).json({
      ...business,
      role: Role.OWNER,
    });
  }),
);

businessesRouter.get(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    if (!req.userId) {
      return sendBusinessError(res, 401, 'UNAUTHENTICATED', 'Missing authenticated user');
    }

    const userId = req.userId;

    const memberships = await prisma.businessMember.findMany({
      where: {
        userId,
      },
      orderBy: {
        createdAt: 'asc',
      },
      select: {
        role: true,
        business: {
          select: {
            id: true,
            name: true,
            industry: true,
            city: true,
            currency: true,
            timezone: true,
          },
        },
      },
    });

    return res.json({
      data: memberships.map((membership) => ({
        ...membership.business,
        role: membership.role,
      })),
    });
  }),
);

businessesRouter.get(
  '/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    if (!req.userId) {
      return sendBusinessError(res, 401, 'UNAUTHENTICATED', 'Missing authenticated user');
    }

    const userId = req.userId;
    const businessId = req.params.id;

    if (!businessId) {
      return sendBusinessError(res, 404, 'NOT_FOUND', 'Business not found');
    }

    const business = await prisma.business.findUnique({
      where: {
        id: businessId,
      },
      select: {
        id: true,
        name: true,
        industry: true,
        city: true,
        currency: true,
        timezone: true,
        createdAt: true,
      },
    });

    if (!business) {
      return sendBusinessError(res, 404, 'NOT_FOUND', 'Business not found');
    }

    const membership = await prisma.businessMember.findUnique({
      where: {
        businessId_userId: {
          businessId,
          userId,
        },
      },
      select: {
        role: true,
      },
    });

    if (!membership) {
      return sendBusinessError(
        res,
        403,
        'NO_BUSINESS_ACCESS',
        'You do not have access to this business',
      );
    }

    return res.json({
      ...business,
      role: membership.role,
    });
  }),
);
