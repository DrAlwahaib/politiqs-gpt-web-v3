import { z } from 'zod';
import { router, publicProcedure } from './_core/trpc.js';
import { getDb } from './db.js';
import { 
  politicalAnalyses, 
  events, 
  entities, 
  behaviors, 
  factors, 
  users 
} from '../drizzle/schema.js';
import { sql } from 'drizzle-orm';

export const politiqsRouter = router({
  // Get analytics statistics
  getAnalyticsStats: publicProcedure.query(async () => {
    const db = getDb();

    // Count total records
    const [analysesCount] = await db
      .select({ count: sql<number>`count(*)` })
      .from(politicalAnalyses);

    const [eventsCount] = await db
      .select({ count: sql<number>`count(*)` })
      .from(events);

    const [entitiesCount] = await db
      .select({ count: sql<number>`count(*)` })
      .from(entities);

    const [behaviorsCount] = await db
      .select({ count: sql<number>`count(*)` })
      .from(behaviors);

    const [factorsCount] = await db
      .select({ count: sql<number>`count(*)` })
      .from(factors);

    const [usersCount] = await db
      .select({ count: sql<number>`count(*)` })
      .from(users);

    return {
      totalAnalyses: Number(analysesCount.count) || 0,
      totalEvents: Number(eventsCount.count) || 0,
      totalEntities: Number(entitiesCount.count) || 0,
      totalBehaviors: Number(behaviorsCount.count) || 0,
      totalFactors: Number(factorsCount.count) || 0,
      totalUsers: Number(usersCount.count) || 0,
    };
  }),

  // Get behavior distribution for charts
  getBehaviorDistribution: publicProcedure.query(async () => {
    const db = getDb();

    // Get all behaviors
    const allBehaviors = await db.select().from(behaviors);

    // Count by power type
    const powerTypeDistribution: Record<string, number> = {};
    const dominanceTypeDistribution: Record<string, number> = {};
    const actionTypeDistribution: Record<string, number> = {};
    const movementTypeDistribution: Record<string, number> = {};

    for (const behavior of allBehaviors) {
      // Power type
      const powerType = behavior.powerType || 'unknown';
      powerTypeDistribution[powerType] = (powerTypeDistribution[powerType] || 0) + 1;

      // Dominance type
      const dominanceType = behavior.dominanceType || 'unknown';
      dominanceTypeDistribution[dominanceType] =
        (dominanceTypeDistribution[dominanceType] || 0) + 1;

      // Action type
      const actionType = behavior.actionType || 'unknown';
      actionTypeDistribution[actionType] = (actionTypeDistribution[actionType] || 0) + 1;

      // Movement type
      const movementType = behavior.movementType || 'unknown';
      movementTypeDistribution[movementType] =
        (movementTypeDistribution[movementType] || 0) + 1;
    }

    return {
      powerType: powerTypeDistribution,
      dominanceType: dominanceTypeDistribution,
      actionType: actionTypeDistribution,
      movementType: movementTypeDistribution,
      total: allBehaviors.length,
    };
  }),

  // Get sample text for testing
  getSampleText: publicProcedure.query(async () => {
    return {
      sampleText: `الأزمة السورية: تحليل شامل

منذ عام 2011، تشهد سوريا أزمة معقدة تتداخل فيها العوامل السياسية والاقتصادية والاجتماعية والأمنية. تتعدد الأطراف الفاعلة في هذه الأزمة، من الحكومة السورية إلى الفصائل المسلحة المختلفة، بالإضافة إلى القوى الإقليمية والدولية.

الأطراف الرئيسية:
- الحكومة السورية
- الفصائل المسلحة المعارضة
- القوى الكردية
- تنظيم داعش (سابقاً)
- القوى الإقليمية (تركيا، إيران، السعودية)
- القوى الدولية (روسيا، الولايات المتحدة)

التطورات الأخيرة تشير إلى تحولات استراتيجية في المشهد السوري، مع تزايد التدخلات الخارجية وتعقد المعادلات السياسية والعسكرية.`,
    };
  }),
});
