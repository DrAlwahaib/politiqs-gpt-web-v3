import { z } from 'zod';
import { router, adminProcedure, protectedProcedure } from './_core/trpc.js';
import { getDb, upsertApiKey, deleteApiKey as dbDeleteApiKey } from './db.js';
import { 
  users, 
  apiKeys, 
  politicalAnalyses, 
  entities, 
  behaviors, 
  factors, 
  events, 
  newsArticles,
  analyses 
} from '../drizzle/schema.js';
import { eq } from 'drizzle-orm';
import { TRPCError } from '@trpc/server';
import { normalizeAllEntities, deleteGenericEntities, mergeEntities } from './entityNormalization.js';

export const adminRouter = router({
  // ============================================================================
  // API KEYS MANAGEMENT
  // ============================================================================

  getAllApiKeys: adminProcedure.query(async () => {
    const db = getDb();
    const keys = await db.select().from(apiKeys);
    
    // Mask API key values (show only last 4 characters)
    return keys.map((key) => ({
      ...key,
      keyValue: `****${key.keyValue.slice(-4)}`,
    }));
  }),

  upsertApiKey: adminProcedure
    .input(
      z.object({
        keyName: z.string().min(1),
        keyValue: z.string().min(1),
        description: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const key = await upsertApiKey(input.keyName, input.keyValue, input.description);
      return {
        ...key,
        keyValue: `****${key.keyValue.slice(-4)}`,
      };
    }),

  deleteApiKey: adminProcedure
    .input(z.object({ keyName: z.string() }))
    .mutation(async ({ input }) => {
      const success = await dbDeleteApiKey(input.keyName);
      if (!success) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to delete API key',
        });
      }
      return { success: true };
    }),

  // ============================================================================
  // DATA MANAGEMENT
  // ============================================================================

  getAllAnalyses: protectedProcedure.query(async () => {
    const db = getDb();
    return db.select().from(politicalAnalyses);
  }),

  getAllEntities: protectedProcedure.query(async () => {
    const db = getDb();
    return db.select().from(entities);
  }),

  getAllBehaviors: protectedProcedure.query(async () => {
    const db = getDb();
    return db.select().from(behaviors);
  }),

  getAllFactors: protectedProcedure.query(async () => {
    const db = getDb();
    return db.select().from(factors);
  }),

  getAllEvents: protectedProcedure.query(async () => {
    const db = getDb();
    return db.select().from(events);
  }),

  // ============================================================================
  // DELETE OPERATIONS
  // ============================================================================

  deleteAnalysis: adminProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      
      // Delete related entities, behaviors, and factors
      await db.delete(entities).where(eq(entities.analysisId, input.id));
      await db.delete(behaviors).where(eq(behaviors.analysisId, input.id));
      await db.delete(factors).where(eq(factors.analysisId, input.id));
      
      // Delete analysis
      await db.delete(politicalAnalyses).where(eq(politicalAnalyses.id, input.id));
      
      return { success: true };
    }),

  deleteEntity: adminProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.delete(entities).where(eq(entities.id, input.id));
      return { success: true };
    }),

  deleteBehavior: adminProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.delete(behaviors).where(eq(behaviors.id, input.id));
      return { success: true };
    }),

  deleteFactor: adminProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.delete(factors).where(eq(factors.id, input.id));
      return { success: true };
    }),

  deleteEvent: adminProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      
      // Delete related articles and analyses
      await db.delete(newsArticles).where(eq(newsArticles.eventId, input.id));
      await db.delete(analyses).where(eq(analyses.eventId, input.id));
      
      // Delete event
      await db.delete(events).where(eq(events.id, input.id));
      
      return { success: true };
    }),

  deleteArticle: adminProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.delete(newsArticles).where(eq(newsArticles.id, input.id));
      return { success: true };
    }),

  // ============================================================================
  // UPDATE OPERATIONS
  // ============================================================================

  updateAnalysis: adminProcedure
    .input(
      z.object({
        id: z.number(),
        title: z.string().optional(),
        executiveSummary: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const { id, ...updateData } = input;
      
      await db
        .update(politicalAnalyses)
        .set(updateData)
        .where(eq(politicalAnalyses.id, id));
      
      const [updated] = await db.select().from(politicalAnalyses).where(eq(politicalAnalyses.id, id)).limit(1);
      return updated;
    }),

  updateEntity: adminProcedure
    .input(
      z.object({
        id: z.number(),
        name: z.string().optional(),
        type: z.string().optional(),
        canonicalName: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const { id, ...updateData } = input;
      
      await db
        .update(entities)
        .set(updateData)
        .where(eq(entities.id, id));
      
      const [updated] = await db.select().from(entities).where(eq(entities.id, id)).limit(1);
      return updated;
    }),

  updateBehavior: adminProcedure
    .input(
      z.object({
        id: z.number(),
        description: z.string().optional(),
        powerType: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const { id, ...updateData } = input;
      
      await db
        .update(behaviors)
        .set(updateData)
        .where(eq(behaviors.id, id));
      
      const [updated] = await db.select().from(behaviors).where(eq(behaviors.id, id)).limit(1);
      return updated;
    }),

  updateFactor: adminProcedure
    .input(
      z.object({
        id: z.number(),
        description: z.string().optional(),
        strength: z.number().optional(),
        permanence: z.number().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const { id, ...updateData } = input;
      
      await db
        .update(factors)
        .set(updateData)
        .where(eq(factors.id, id));
      
      const [updated] = await db.select().from(factors).where(eq(factors.id, id)).limit(1);
      return updated;
    }),

  // ============================================================================
  // ENTITY MANAGEMENT
  // ============================================================================

  normalizeEntities: adminProcedure.mutation(async () => {
    const count = await normalizeAllEntities();
    return { normalizedCount: count };
  }),

  deleteGenericEntities: adminProcedure.mutation(async () => {
    const count = await deleteGenericEntities();
    return { deletedCount: count };
  }),

  mergeEntities: adminProcedure
    .input(
      z.object({
        sourceEntityId: z.number(),
        targetEntityId: z.number(),
      })
    )
    .mutation(async ({ input }) => {
      const success = await mergeEntities(input.sourceEntityId, input.targetEntityId);
      if (!success) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to merge entities',
        });
      }
      return { success: true };
    }),

  // ============================================================================
  // QUERY BY ID
  // ============================================================================

  getEntitiesByAnalysisId: protectedProcedure
    .input(z.object({ analysisId: z.number() }))
    .query(async ({ input }) => {
      const db = getDb();
      return db.select().from(entities).where(eq(entities.analysisId, input.analysisId));
    }),

  getBehaviorsByAnalysisId: protectedProcedure
    .input(z.object({ analysisId: z.number() }))
    .query(async ({ input }) => {
      const db = getDb();
      return db.select().from(behaviors).where(eq(behaviors.analysisId, input.analysisId));
    }),

  getFactorsByAnalysisId: protectedProcedure
    .input(z.object({ analysisId: z.number() }))
    .query(async ({ input }) => {
      const db = getDb();
      return db.select().from(factors).where(eq(factors.analysisId, input.analysisId));
    }),
});
