import { z } from 'zod';
import { router, publicProcedure, protectedProcedure } from './_core/trpc.js';
import { registerUser, loginUser } from './services/authService.js';
import { setAuthCookie, clearAuthCookie } from './_core/cookies.js';
import { getUserWithSubscription } from './db.js';
import { TRPCError } from '@trpc/server';

export const authRouter = router({
  // Get current user with subscription plan
  me: publicProcedure.query(async ({ ctx }) => {
    if (!ctx.user) {
      return null;
    }

    // Get user with subscription plan
    const userWithPlan = await getUserWithSubscription(ctx.user.id);
    return userWithPlan;
  }),

  // Register new user
  register: publicProcedure
    .input(
      z.object({
        name: z.string().min(1, 'Name is required'),
        email: z.string().email('Invalid email address'),
        password: z.string().min(6, 'Password must be at least 6 characters'),
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        const { user, token } = await registerUser(input.name, input.email, input.password);

        // Set authentication cookie
        setAuthCookie(ctx.res, token);

        return user;
      } catch (error: any) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: error.message || 'Registration failed',
        });
      }
    }),

  // Login user
  login: publicProcedure
    .input(
      z.object({
        email: z.string().email('Invalid email address'),
        password: z.string().min(1, 'Password is required'),
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        const { user, token } = await loginUser(input.email, input.password);

        // Set authentication cookie
        setAuthCookie(ctx.res, token);

        return user;
      } catch (error: any) {
        throw new TRPCError({
          code: 'UNAUTHORIZED',
          message: error.message || 'Login failed',
        });
      }
    }),

  // Logout user
  logout: publicProcedure.mutation(async ({ ctx }) => {
    clearAuthCookie(ctx.res);
    return { success: true };
  }),
});
