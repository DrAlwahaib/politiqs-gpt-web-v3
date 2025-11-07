import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../_core/env.js';
import { getUserByEmail, upsertUser, getUserWithSubscription } from '../db.js';
import { AuthenticationError, ValidationError } from '../../shared/_core/errors.js';
import type { User } from '../../shared/types.js';
import { JWT_CONFIG } from '../../shared/const.js';

// ============================================================================
// PASSWORD HASHING
// ============================================================================

export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}

export async function verifyPassword(
  password: string,
  hashedPassword: string
): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword);
}

// ============================================================================
// JWT TOKEN MANAGEMENT
// ============================================================================

export interface JWTPayload {
  userId: number;
  email: string;
  role: 'user' | 'admin';
}

export function generateToken(user: User): string {
  const payload: JWTPayload = {
    userId: user.id,
    email: user.email,
    role: user.role,
  };

  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: `${JWT_CONFIG.EXPIRY_DAYS}d`,
  });
}

export function verifyToken(token: string): JWTPayload {
  try {
    return jwt.verify(token, env.JWT_SECRET) as JWTPayload;
  } catch (error) {
    throw new AuthenticationError('Invalid or expired token');
  }
}

// ============================================================================
// AUTHENTICATION OPERATIONS
// ============================================================================

export async function registerUser(
  name: string,
  email: string,
  password: string
): Promise<{ user: User; token: string }> {
  // Validate input
  if (!email || !email.includes('@')) {
    throw new ValidationError('Invalid email address');
  }

  if (!password || password.length < 6) {
    throw new ValidationError('Password must be at least 6 characters');
  }

  // Check if user already exists
  const existingUser = await getUserByEmail(email);
  if (existingUser) {
    throw new ValidationError('User with this email already exists');
  }

  // Hash password
  const hashedPassword = await hashPassword(password);

  // Create user
  const user = await upsertUser({
    name,
    email,
    password: hashedPassword,
    loginMethod: 'email',
    role: 'user',
    subscriptionPlanId: 1, // Free plan
  });

  // Generate token
  const token = generateToken(user);

  // Get user with subscription plan
  const userWithPlan = await getUserWithSubscription(user.id);

  return {
    user: userWithPlan || user,
    token,
  };
}

export async function loginUser(
  email: string,
  password: string
): Promise<{ user: User; token: string }> {
  // Validate input
  if (!email || !password) {
    throw new ValidationError('Email and password are required');
  }

  // Find user
  const user = await getUserByEmail(email);
  if (!user) {
    throw new AuthenticationError('Invalid email or password');
  }

  // Verify password
  if (!user.password) {
    throw new AuthenticationError('Invalid login method');
  }

  const isValidPassword = await verifyPassword(password, user.password);
  if (!isValidPassword) {
    throw new AuthenticationError('Invalid email or password');
  }

  // Generate token
  const token = generateToken(user);

  // Get user with subscription plan
  const userWithPlan = await getUserWithSubscription(user.id);

  return {
    user: userWithPlan || user,
    token,
  };
}

export async function getUserFromToken(token: string): Promise<User | null> {
  try {
    const payload = verifyToken(token);
    const user = await getUserWithSubscription(payload.userId);
    return user;
  } catch (error) {
    return null;
  }
}
