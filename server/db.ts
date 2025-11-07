import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';
import { eq } from 'drizzle-orm';
import * as schema from '../drizzle/schema.js';
import { env } from './_core/env.js';
import type { User, ApiKey } from '../shared/types.js';

let db: any = null;

export function getDb(): ReturnType<typeof drizzle> {
  if (!db) {
    const connection = mysql.createPool({
      uri: env.DATABASE_URL,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    });
    db = drizzle(connection, { schema, mode: 'default' });
  }
  return db as ReturnType<typeof drizzle>;
}

// ============================================================================
// USER MANAGEMENT
// ============================================================================

export async function getUserByOpenId(openId: string): Promise<User | null> {
  try {
    const db = getDb();
    const [user] = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.openId, openId))
      .limit(1);
    return user || null;
  } catch (error) {
    console.error('Error fetching user by openId:', error);
    return null;
  }
}

export async function getUserById(id: number): Promise<User | null> {
  try {
    const db = getDb();
    const [user] = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.id, id))
      .limit(1);
    return user || null;
  } catch (error) {
    console.error('Error fetching user by id:', error);
    return null;
  }
}

export async function getUserByEmail(email: string): Promise<User | null> {
  try {
    const db = getDb();
    const [user] = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.email, email))
      .limit(1);
    return user || null;
  } catch (error) {
    console.error('Error fetching user by email:', error);
    return null;
  }
}

export async function upsertUser(userData: {
  openId?: string;
  name?: string;
  email: string;
  password?: string;
  loginMethod?: string;
  role?: 'user' | 'admin';
  subscriptionPlanId?: number;
}): Promise<User> {
  const db = getDb();

  // Check if user exists
  const existingUser = userData.openId
    ? await getUserByOpenId(userData.openId)
    : await getUserByEmail(userData.email);

  if (existingUser) {
    // Update existing user
    await db
      .update(schema.users)
      .set({
        name: userData.name || existingUser.name,
        email: userData.email,
        lastSignedIn: new Date(),
      })
      .where(eq(schema.users.id, existingUser.id));
    return await getUserById(existingUser.id) as User;
  } else {
    // Create new user
    const result = await db
      .insert(schema.users)
      .values({
        openId: userData.openId,
        name: userData.name,
        email: userData.email,
        password: userData.password,
        loginMethod: userData.loginMethod || 'email',
        role: userData.role || 'user',
        subscriptionPlanId: userData.subscriptionPlanId || 1,
        lastSignedIn: new Date(),
      });
    const newUser = await getUserByEmail(userData.email);
    return newUser as User;
  }
}

// ============================================================================
// API KEY MANAGEMENT
// ============================================================================

export async function getApiKey(keyName: string): Promise<string | null> {
  try {
    const db = getDb();
    const timeoutPromise = new Promise<null>((resolve) =>
      setTimeout(() => resolve(null), 2000)
    );

    const dbPromise = db
      .select()
      .from(schema.apiKeys)
      .where(eq(schema.apiKeys.keyName, keyName))
      .limit(1)
      .then((rows) => rows[0]?.keyValue || null);

    const result = await Promise.race([dbPromise, timeoutPromise]);
    return result;
  } catch (error) {
    console.error(`Error fetching API key ${keyName}:`, error);
    return null;
  }
}

export async function upsertApiKey(
  keyName: string,
  keyValue: string,
  description?: string
): Promise<ApiKey> {
  const db = getDb();

  // Check if key exists
  const [existingKey] = await db
    .select()
    .from(schema.apiKeys)
    .where(eq(schema.apiKeys.keyName, keyName))
    .limit(1);

  if (existingKey) {
    // Update existing key
    await db
      .update(schema.apiKeys)
      .set({ keyValue, description, updatedAt: new Date() })
      .where(eq(schema.apiKeys.keyName, keyName));
    const [updatedKey] = await db.select().from(schema.apiKeys).where(eq(schema.apiKeys.keyName, keyName)).limit(1);
    return updatedKey;
  } else {
    // Create new key
    await db
      .insert(schema.apiKeys)
      .values({ keyName, keyValue, description });
    const [newKey] = await db.select().from(schema.apiKeys).where(eq(schema.apiKeys.keyName, keyName)).limit(1);
    return newKey;
  }
}

export async function deleteApiKey(keyName: string): Promise<boolean> {
  try {
    const db = getDb();
    await db.delete(schema.apiKeys).where(eq(schema.apiKeys.keyName, keyName));
    return true;
  } catch (error) {
    console.error(`Error deleting API key ${keyName}:`, error);
    return false;
  }
}

// ============================================================================
// SUBSCRIPTION MANAGEMENT
// ============================================================================

export async function getSubscriptionPlan(planId: number) {
  try {
    const db = getDb();
    const [plan] = await db
      .select()
      .from(schema.subscriptionPlans)
      .where(eq(schema.subscriptionPlans.id, planId))
      .limit(1);
    return plan || null;
  } catch (error) {
    console.error('Error fetching subscription plan:', error);
    return null;
  }
}

export async function getUserWithSubscription(userId: number): Promise<User | null> {
  try {
    const db = getDb();
    const user = await getUserById(userId);
    if (!user) return null;

    const plan = await getSubscriptionPlan(user.subscriptionPlanId);
    return {
      ...user,
      subscriptionPlan: plan || undefined,
    };
  } catch (error) {
    console.error('Error fetching user with subscription:', error);
    return null;
  }
}
