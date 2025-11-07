import { z } from 'zod';
import { router, publicProcedure } from './_core/trpc.js';
import { getDb } from './db.js';
import { events, newsArticles, analyses, entities, behaviors, factors } from '../drizzle/schema.js';
import { eq } from 'drizzle-orm';
import { TRPCError } from '@trpc/server';
import { invokeLLMWithJSON } from './_core/llm.js';
import { classifyBehavior } from './behaviorClassifier.js';

export const eventsRouter = router({
  // Get event by ID
  getEventById: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const db = getDb();
      const [event] = await db
        .select()
        .from(events)
        .where(eq(events.id, input.id))
        .limit(1);

      if (!event) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Event not found',
        });
      }

      return event;
    }),

  // Get news articles for event
  getNewsByEventId: publicProcedure
    .input(z.object({ eventId: z.number() }))
    .query(async ({ input }) => {
      const db = getDb();
      return db
        .select()
        .from(newsArticles)
        .where(eq(newsArticles.eventId, input.eventId));
    }),

  // Get analysis for event
  getAnalysisByEventId: publicProcedure
    .input(z.object({ eventId: z.number() }))
    .query(async ({ input }) => {
      const db = getDb();
      const [analysis] = await db
        .select()
        .from(analyses)
        .where(eq(analyses.eventId, input.eventId))
        .limit(1);

      return analysis || null;
    }),

  // Analyze event (extract entities, behaviors, factors)
  analyzeEvent: publicProcedure
    .input(z.object({ eventId: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();

      // Get event
      const [event] = await db
        .select()
        .from(events)
        .where(eq(events.id, input.eventId))
        .limit(1);

      if (!event) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Event not found',
        });
      }

      // Get related news articles
      const articles = await db
        .select()
        .from(newsArticles)
        .where(eq(newsArticles.eventId, input.eventId));

      if (articles.length === 0) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'No articles found for this event',
        });
      }

      // Combine article texts
      const combinedText = articles
        .map((article) => `${article.title}\n${article.content || article.url}`)
        .join('\n\n');

      // Extract entities, behaviors, and factors using AI
      const prompt = `قم بتحليل الحدث التالي واستخراج:

**الحدث:** ${event.title}
**الوصف:** ${event.description || ''}

**المقالات:**
${combinedText}

استخرج:
1. **الكيانات (entities)**: الدول، المنظمات، الأشخاص المذكورة
2. **السلوكيات (behaviors)**: الأفعال والسلوكيات التي قامت بها الكيانات
3. **العوامل (factors)**: العوامل المؤثرة في الحدث

أرجع النتيجة بصيغة JSON:
{
  "entities": [
    {
      "name": "اسم الكيان",
      "type": "country|organization|person",
      "confidence": 0-100
    }
  ],
  "behaviors": [
    {
      "entityName": "اسم الكيان",
      "actorRole": "دور الفاعل",
      "description": "وصف السلوك",
      "bias": "محايد|إيجابي|سلبي",
      "confidence": 0-100
    }
  ],
  "factors": [
    {
      "entityName": "اسم الكيان",
      "factorCategory": "political|economic|social|security|international",
      "description": "وصف العامل",
      "strength": 0-100,
      "permanence": 0-100
    }
  ]
}`;

      const extractedData = await invokeLLMWithJSON<{
        entities: Array<{
          name: string;
          type: string;
          confidence: number;
        }>;
        behaviors: Array<{
          entityName: string;
          actorRole: string;
          description: string;
          bias: string;
          confidence: number;
        }>;
        factors: Array<{
          entityName: string;
          factorCategory: string;
          description: string;
          strength: number;
          permanence: number;
        }>;
      }>(
        [
          {
            role: 'system',
            content: 'أنت خبير في تحليل الأحداث السياسية. أرجع النتيجة بصيغة JSON فقط.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        {
          temperature: 0.3,
          maxTokens: 2000,
        }
      );

      // Create analysis record
      const insertResult = await db
        .insert(analyses)
        .values({
          eventId: input.eventId,
          analysisType: 'event_deconstruction',
          summary: event.description || event.title,
          extractedData,
        });

      const [analysisRecord] = await db.select().from(analyses).where(eq(analyses.eventId, input.eventId)).orderBy(analyses.id).limit(1);

      // Save entities
      for (const entity of extractedData.entities) {
        await db.insert(entities).values({
          analysisId: analysisRecord.id,
          eventId: input.eventId,
          name: entity.name,
          type: entity.type,
          confidence: entity.confidence,
        });
      }

      // Save behaviors with classification
      for (const behavior of extractedData.behaviors) {
        // Classify behavior
        const classification = await classifyBehavior(
          behavior.description,
          behavior.entityName
        );

        await db.insert(behaviors).values({
          analysisId: analysisRecord.id,
          eventId: input.eventId,
          entityName: behavior.entityName,
          actorRole: behavior.actorRole,
          description: behavior.description,
          bias: behavior.bias,
          confidence: behavior.confidence,
          powerType: classification.powerType,
          dominanceType: classification.dominanceType,
          actionType: classification.actionType,
          movementType: classification.movementType,
          meansUsed: JSON.stringify(classification.meansUsed),
          interests: JSON.stringify(classification.interests),
          externalIncentives: JSON.stringify(classification.externalIncentives),
          internalIncentives: JSON.stringify(classification.internalIncentives),
        });
      }

      // Save factors
      for (const factor of extractedData.factors) {
        await db.insert(factors).values({
          analysisId: analysisRecord.id,
          eventId: input.eventId,
          entityName: factor.entityName,
          factorCategory: factor.factorCategory,
          description: factor.description,
          strength: factor.strength,
          permanence: factor.permanence,
        });
      }

      // Mark event as analyzed
      await db
        .update(events)
        .set({ isAnalyzed: 1 })
        .where(eq(events.id, input.eventId));

      return {
        success: true,
        analysisId: analysisRecord.id,
        entitiesCount: extractedData.entities.length,
        behaviorsCount: extractedData.behaviors.length,
        factorsCount: extractedData.factors.length,
      };
    }),
});
