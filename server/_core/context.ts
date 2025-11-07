import type { Request, Response } from 'express';
import { getUserFromToken } from '../services/authService.js';
import type { User } from '../../shared/types.js';
import { JWT_CONFIG } from '../../shared/const.js';

export interface Context {
  req: Request;
  res: Response;
  user: User | null;
}

export async function createContext({
  req,
  res,
}: {
  req: Request;
  res: Response;
}): Promise<Context> {
  // Extract token from cookie
  const token = req.cookies?.[JWT_CONFIG.COOKIE_NAME];

  // Get user from token if exists
  let user: User | null = null;
  if (token) {
    user = await getUserFromToken(token);
  }

  return {
    req,
    res,
    user,
  };
}
