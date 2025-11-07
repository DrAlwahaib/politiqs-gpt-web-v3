import { z } from 'zod';
import { router, protectedProcedure } from './_core/trpc.js';
import { getDb } from './db.js';
import { newsSources, collectionJobs, newsArticles, events } from '../drizzle/schema.js';
import { sql } from 'drizzle-orm';

export const newsRouter = router({
  // Get all news sources
  getSources: protectedProcedure.query(async () => {
    const db = getDb();
    return db.select().from(newsSources);
  }),

  // Get all collection jobs
  getJobs: protectedProcedure.query(async () => {
    const db = getDb();
    return db.select().from(collectionJobs);
  }),

  // Get all discovered events
  getEvents: protectedProcedure.query(async () => {
    const db = getDb();
    return db.select().from(events);
  }),

  // Get all news articles
  getArticles: protectedProcedure
    .input(
      z.object({
        limit: z.number().min(1).max(100).default(50),
        offset: z.number().min(0).default(0),
      })
    )
    .query(async ({ input }) => {
      const db = getDb();
      return db.select().from(newsArticles).limit(input.limit).offset(input.offset);
    }),

  // Clear all news data (admin tool)
  clearAllData: protectedProcedure.mutation(async () => {
    const db = getDb();

    // Delete in order to respect foreign key constraints
    await db.delete(newsArticles).where(sql`1=1`);
    await db.delete(collectionJobs).where(sql`1=1`);
    await db.delete(newsSources).where(sql`1=1`);

    return { success: true };
  }),
});
