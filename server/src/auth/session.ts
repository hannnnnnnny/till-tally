import { type Response } from 'express';
import { setRefreshTokenCookie } from './refreshCookie';
import { type RefreshTokenStore } from './refreshTokenStore';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from './tokens';

export const ACCESS_TOKEN_EXPIRES_IN_SECONDS = 900;

// Starts a new session on this device: stores the refresh token hash, sets the httpOnly
// cookie and returns the short-lived access token for the response body.
export async function issueSession(
  res: Response,
  userId: string,
  tokenStore: RefreshTokenStore,
): Promise<{ accessToken: string; expiresIn: number }> {
  const refreshToken = signRefreshToken(userId);

  await tokenStore.storeRefreshToken(userId, refreshToken, verifyRefreshToken(refreshToken));
  setRefreshTokenCookie(res, refreshToken);

  return { accessToken: signAccessToken(userId), expiresIn: ACCESS_TOKEN_EXPIRES_IN_SECONDS };
}
