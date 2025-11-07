import type { Response } from 'express';
import { JWT_CONFIG } from '../../shared/const.js';

export function setAuthCookie(res: Response, token: string): void {
  res.cookie(JWT_CONFIG.COOKIE_NAME, token, JWT_CONFIG.COOKIE_OPTIONS);
}

export function clearAuthCookie(res: Response): void {
  res.clearCookie(JWT_CONFIG.COOKIE_NAME, {
    httpOnly: true,
    secure: JWT_CONFIG.COOKIE_OPTIONS.secure,
    sameSite: JWT_CONFIG.COOKIE_OPTIONS.sameSite,
  });
}
