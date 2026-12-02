import { createHash, randomBytes } from 'node:crypto';
import { type UserTokenPurpose } from '@prisma/client';
import { prisma } from '../db/prisma';

const HOUR_MS = 60 * 60 * 1000;
export const USER_TOKEN_TTL_MS: Record<UserTokenPurpose, number> = {
  EMAIL_VERIFICATION: 24 * HOUR_MS,
  PASSWORD_RESET: HOUR_MS,
  EMAIL_CHANGE: 24 * HOUR_MS,
};
const RAW_TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;

export function generateRawUserToken(): string {
  return randomBytes(32).toString('base64url');
}

export function hashUserToken(rawToken: string): string {
  return createHash('sha256').update(rawToken).digest('hex');
}

export function isWellFormedUserToken(value: unknown): value is string {
  return typeof value === 'string' && RAW_TOKEN_PATTERN.test(value);
}

// Issuing a new link invalidates any earlier unused link for the same purpose.
export async function issueUserToken(
  userId: string,
  purpose: UserTokenPurpose,
  now = new Date(),
): Promise<string> {
  const rawToken = generateRawUserToken();

  await prisma.$transaction([
    prisma.userToken.updateMany({
      where: { userId, purpose, usedAt: null },
      data: { usedAt: now },
    }),
    prisma.userToken.create({
      data: {
        userId,
        purpose,
        tokenHash: hashUserToken(rawToken),
        expiresAt: new Date(now.getTime() + USER_TOKEN_TTL_MS[purpose]),
      },
    }),
  ]);

  return rawToken;
}

// Atomically marks the token used; returns the owning user id, or null when the link is
// unknown, expired, already used or meant for something else.
export async function consumeUserToken(
  rawToken: unknown,
  purpose: UserTokenPurpose,
  now = new Date(),
): Promise<string | null> {
  if (!isWellFormedUserToken(rawToken)) return null;
  const tokenHash = hashUserToken(rawToken);

  return prisma.$transaction(async (tx) => {
    const record = await tx.userToken.findUnique({ where: { tokenHash } });
    if (!record || record.purpose !== purpose || record.usedAt || record.expiresAt <= now) {
      return null;
    }
    const claimed = await tx.userToken.updateMany({
      where: { id: record.id, usedAt: null },
      data: { usedAt: now },
    });
    return claimed.count === 1 ? record.userId : null;
  });
}

// Read-only check used to validate input before the link is spent.
export async function peekUserToken(
  rawToken: unknown,
  purpose: UserTokenPurpose,
  now = new Date(),
): Promise<string | null> {
  if (!isWellFormedUserToken(rawToken)) return null;
  const record = await prisma.userToken.findUnique({
    where: { tokenHash: hashUserToken(rawToken) },
  });
  if (!record || record.purpose !== purpose || record.usedAt || record.expiresAt <= now)
    return null;
  return record.userId;
}

export async function issuedWithin(
  userId: string,
  purpose: UserTokenPurpose,
  windowMs: number,
  now = new Date(),
): Promise<boolean> {
  const recent = await prisma.userToken.count({
    where: { userId, purpose, createdAt: { gt: new Date(now.getTime() - windowMs) } },
  });
  return recent > 0;
}
