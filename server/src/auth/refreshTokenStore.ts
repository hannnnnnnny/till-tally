import { createHash } from 'node:crypto';
import { prisma } from '../db/prisma';
import { type AuthTokenPayload } from './tokens';

export type RefreshTokenRecordState = {
  expiresAt: Date;
  revokedAt: Date | null;
};

export type RefreshTokenRotation = 'rotated' | 'invalid' | 'reused' | 'superseded';

// Two tabs refreshing at the same moment both present the same cookie; the slower one arrives
// just after rotation. That is a race, not theft, so it gets a retryable answer instead.
export const ROTATION_GRACE_MS = 30_000;

export type RefreshTokenStore = {
  storeRefreshToken(userId: string, refreshToken: string, payload: AuthTokenPayload): Promise<void>;
  rotateRefreshToken(
    userId: string,
    currentRefreshToken: string,
    nextRefreshToken: string,
    nextPayload: AuthTokenPayload,
  ): Promise<RefreshTokenRotation>;
  revokeRefreshToken(refreshToken: string): Promise<void>;
  revokeAllForUser(userId: string): Promise<void>;
};

type StoredRefreshToken = RefreshTokenRecordState & {
  userId: string;
  replacedByTokenHash: string | null;
};

// A token that was already rotated away being presented again means it was copied: the safe
// response is to end every session for that user.
export function classifyRefreshTokenRecord(
  record: StoredRefreshToken | null,
  userId: string,
  now = new Date(),
): 'usable' | 'reused' | 'superseded' | 'invalid' {
  if (!record || record.userId !== userId) return 'invalid';
  if (record.revokedAt !== null && record.replacedByTokenHash !== null) {
    const sinceRotation = now.getTime() - record.revokedAt.getTime();
    return sinceRotation <= ROTATION_GRACE_MS ? 'superseded' : 'reused';
  }
  return isRefreshTokenRecordUsable(record, now) ? 'usable' : 'invalid';
}

export function hashRefreshToken(refreshToken: string): string {
  return createHash('sha256').update(refreshToken).digest('hex');
}

export function getRefreshTokenExpiresAt(payload: AuthTokenPayload): Date {
  if (typeof payload.exp !== 'number') {
    throw new Error('Refresh token exp claim is required');
  }

  return new Date(payload.exp * 1000);
}

export function isRefreshTokenRecordUsable(
  record: RefreshTokenRecordState,
  now = new Date(),
): boolean {
  return record.revokedAt === null && record.expiresAt > now;
}

async function storeRefreshToken(
  userId: string,
  refreshToken: string,
  payload: AuthTokenPayload,
): Promise<void> {
  await prisma.refreshToken.create({
    data: {
      userId,
      tokenHash: hashRefreshToken(refreshToken),
      expiresAt: getRefreshTokenExpiresAt(payload),
    },
  });
}

async function rotateRefreshToken(
  userId: string,
  currentRefreshToken: string,
  nextRefreshToken: string,
  nextPayload: AuthTokenPayload,
): Promise<RefreshTokenRotation> {
  const currentTokenHash = hashRefreshToken(currentRefreshToken);
  const nextTokenHash = hashRefreshToken(nextRefreshToken);
  const now = new Date();

  return prisma.$transaction(async (transaction) => {
    const record = await transaction.refreshToken.findUnique({
      where: { tokenHash: currentTokenHash },
      select: {
        id: true,
        userId: true,
        expiresAt: true,
        revokedAt: true,
        replacedByTokenHash: true,
      },
    });
    const state = classifyRefreshTokenRecord(record, userId, now);

    if (state === 'reused') {
      await transaction.refreshToken.updateMany({
        where: { userId, revokedAt: null },
        data: { revokedAt: now },
      });
      return 'reused';
    }

    if (state === 'superseded') return 'superseded';
    if (state === 'invalid' || !record) return 'invalid';

    await transaction.refreshToken.update({
      where: { id: record.id },
      data: { revokedAt: now, replacedByTokenHash: nextTokenHash },
    });
    await transaction.refreshToken.create({
      data: { userId, tokenHash: nextTokenHash, expiresAt: getRefreshTokenExpiresAt(nextPayload) },
    });

    return 'rotated';
  });
}

async function revokeRefreshToken(refreshToken: string): Promise<void> {
  await prisma.refreshToken.updateMany({
    where: {
      tokenHash: hashRefreshToken(refreshToken),
      revokedAt: null,
    },
    data: {
      revokedAt: new Date(),
    },
  });
}

async function revokeAllForUser(userId: string): Promise<void> {
  await prisma.refreshToken.updateMany({
    where: { userId, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}

export const refreshTokenStore: RefreshTokenStore = {
  storeRefreshToken,
  rotateRefreshToken,
  revokeRefreshToken,
  revokeAllForUser,
};
