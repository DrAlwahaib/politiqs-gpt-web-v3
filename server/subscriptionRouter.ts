import { z } from 'zod';
import { router, protectedProcedure, adminProcedure } from './_core/trpc.js';
import { getDb, getSubscriptionPlan, upsertUser } from './db.js';
import { users, subscriptionPlans } from '../drizzle/schema.js';
import { eq } from 'drizzle-orm';
import { TRPCError } from '@trpc/server';
import { hashPassword } from './services/authService.js';

export const subscriptionRouter = router({
  // Get current user's subscription plan
  getUserPlan: protectedProcedure.query(async ({ ctx }) => {
    const plan = await getSubscriptionPlan(ctx.user.subscriptionPlanId);
    return plan;
  }),

  // Get all users with subscription info
  getAllUsers: protectedProcedure.query(async () => {
    const db = getDb();
    const allUsers = await db.select().from(users);

    // Fetch subscription plans for each user
    const usersWithPlans = await Promise.all(
      allUsers.map(async (user) => {
        const plan = await getSubscriptionPlan(user.subscriptionPlanId);
        return {
          ...user,
          subscriptionPlan: plan,
        };
      })
    );

    return usersWithPlans;
  }),

  // Get all subscription plans
  getAllPlans: protectedProcedure.query(async () => {
    const db = getDb();
    return db.select().from(subscriptionPlans);
  }),

  // Create new subscription plan
  createPlan: adminProcedure
    .input(
      z.object({
        name: z.string().min(1),
        price: z.number().min(0),
        description: z.string().optional(),
        durationDays: z.number().min(1),
        politicalAnalysisAccess: z.number().min(0).max(1),
        politicalAnalysisReportLimit: z.number(),
        politicalAnalysisDurationDays: z.number().min(0),
        indicatorsAccess: z.number().min(0).max(1),
        indicatorsDurationDays: z.number().min(0),
        eventAnalysisAccess: z.number().min(0).max(1),
        eventAnalysisSearchLimit: z.number(),
        eventAnalysisDurationDays: z.number().min(0),
        eventsRepositoryAccess: z.number().min(0).max(1),
        eventsRepositoryDurationDays: z.number().min(0),
        isActive: z.number().min(0).max(1).optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();

      await db
        .insert(subscriptionPlans)
        .values(input);

      const plans = await db.select().from(subscriptionPlans).orderBy(subscriptionPlans.id).limit(1);
      return plans[plans.length - 1];
    }),

  // Update existing subscription plan
  updatePlan: adminProcedure
    .input(
      z.object({
        id: z.number(),
        name: z.string().optional(),
        price: z.number().optional(),
        description: z.string().optional(),
        durationDays: z.number().optional(),
        politicalAnalysisAccess: z.number().optional(),
        politicalAnalysisReportLimit: z.number().optional(),
        politicalAnalysisDurationDays: z.number().optional(),
        indicatorsAccess: z.number().optional(),
        indicatorsDurationDays: z.number().optional(),
        eventAnalysisAccess: z.number().optional(),
        eventAnalysisSearchLimit: z.number().optional(),
        eventAnalysisDurationDays: z.number().optional(),
        eventsRepositoryAccess: z.number().optional(),
        eventsRepositoryDurationDays: z.number().optional(),
        isActive: z.number().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const { id, ...updateData } = input;

      await db
        .update(subscriptionPlans)
        .set(updateData)
        .where(eq(subscriptionPlans.id, id));

      const [plan] = await db.select().from(subscriptionPlans).where(eq(subscriptionPlans.id, id)).limit(1);

      if (!plan) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Subscription plan not found',
        });
      }

      return plan;
    }),

  // Delete subscription plan
  deletePlan: adminProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();

      // Check if any users are using this plan
      const [userCount] = await db
        .select()
        .from(users)
        .where(eq(users.subscriptionPlanId, input.id))
        .limit(1);

      if (userCount) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Cannot delete plan that is currently in use',
        });
      }

      await db.delete(subscriptionPlans).where(eq(subscriptionPlans.id, input.id));

      return { success: true };
    }),

  // Upgrade user to different plan
  upgradeUserPlan: adminProcedure
    .input(
      z.object({
        userId: z.number(),
        planId: z.number(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();

      // Verify plan exists
      const plan = await getSubscriptionPlan(input.planId);
      if (!plan) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Subscription plan not found',
        });
      }

      // Calculate expiry date
      const now = new Date();
      const expiryDate = new Date(now);
      expiryDate.setDate(expiryDate.getDate() + plan.durationDays);

      // Update user
      await db
        .update(users)
        .set({
          subscriptionPlanId: input.planId,
          planStartedAt: now,
          planExpiresAt: expiryDate,
          analysesUsedThisMonth: 0, // Reset usage counter
        })
        .where(eq(users.id, input.userId));

      const [updatedUser] = await db.select().from(users).where(eq(users.id, input.userId)).limit(1);

      if (!updatedUser) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'User not found',
        });
      }

      return updatedUser;
    }),

  // Create new user (admin only)
  createUser: adminProcedure
    .input(
      z.object({
        name: z.string().min(1),
        email: z.string().email(),
        password: z.string().min(6),
        role: z.enum(['user', 'admin']).optional(),
        subscriptionPlanId: z.number().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();

      // Check if user already exists
      const [existingUser] = await db
        .select()
        .from(users)
        .where(eq(users.email, input.email))
        .limit(1);

      if (existingUser) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'User with this email already exists',
        });
      }

      // Hash password
      const hashedPassword = await hashPassword(input.password);

      // Create user
      const user = await upsertUser({
        name: input.name,
        email: input.email,
        password: hashedPassword,
        role: input.role || 'user',
        subscriptionPlanId: input.subscriptionPlanId || 1,
      });

      return user;
    }),

  // Delete user (admin only)
  deleteUser: adminProcedure
    .input(z.object({ userId: z.number() }))
    .mutation(async ({ input, ctx }) => {
      const db = getDb();

      // Prevent admin from deleting themselves
      if (input.userId === ctx.user.id) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'You cannot delete your own account',
        });
      }

      await db.delete(users).where(eq(users.id, input.userId));

      return { success: true };
    }),
});
