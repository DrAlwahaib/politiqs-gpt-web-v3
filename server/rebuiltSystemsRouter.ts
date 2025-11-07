import { z } from 'zod';
import { router, publicProcedure } from './_core/trpc.js';
import { getDb } from './db.js';
import { events, newsArticles, entities, behaviors, factors, analyses } from '../drizzle/schema.js';
import { eq } from 'drizzle-orm';
import { TRPCError } from '@trpc/server';
import { collectNewsArticles } from './sourceCollector.js';
import { invokeLLMWithJSON } from './_core/llm.js';
import { classifyBehavior } from './behaviorClassifier.js';
import crypto from 'crypto';

export const rebuiltSystemsRouter = router({
  // ============================================================================
  // SYSTEM 1: SIMPLE NEWS COLLECTION
  // ============================================================================

  collectNews: publicProcedure
    .input(
      z.object({
        keywords: z.string().min(1),
        count: z.number().min(1).max(100).default(20),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();

      // Collect news from Brave API
      const articles = await collectNewsArticles(input.keywords, input.count);

      let savedCount = 0;

      // Save articles to database
      for (const article of articles) {
        try {
          // Generate content hash for deduplication
          const contentHash = crypto
            .createHash('md5')
            .update(article.url)
            .digest('hex');

          await db.insert(newsArticles).values({
            title: article.title,
            content: article.description,
            url: article.url,
            publishedAt: article.publishedDate ? new Date(article.publishedDate) : null,
            contentHash,
            category: input.keywords,
          });

          savedCount++;
        } catch (error) {
          // Skip duplicates
          console.log('Duplicate article skipped:', article.url);
        }
      }

      return {
        success: true,
        totalCollected: articles.length,
        savedCount,
      };
    }),

  // ============================================================================
  // SYSTEM 2: EVENT ANALYSIS
  // ============================================================================

  analyzeEvent: publicProcedure
    .input(
      z.object({
        inputType: z.enum(['text', 'keywords']),
        text: z.string().optional(),
        keywords: z.string().optional(),
        count: z.number().min(1).max(100).default(20),
        category: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();

      let textToAnalyze = '';

      // Step 1: Get content to analyze
      if (input.inputType === 'text') {
        if (!input.text) {
          throw new TRPCError({
            code: 'BAD_REQUEST',
            message: 'Text is required for text mode',
          });
        }
        textToAnalyze = input.text;
      } else {
        // Keywords mode: collect news first
        if (!input.keywords) {
          throw new TRPCError({
            code: 'BAD_REQUEST',
            message: 'Keywords are required for keywords mode',
          });
        }

        const articles = await collectNewsArticles(input.keywords, input.count);
        textToAnalyze = articles
          .map((article) => `${article.title}\n${article.description}`)
          .join('\n\n');
      }

      // Step 2: Extract entities, behaviors, and factors
      const prompt = `قم بتحليل النص التالي واستخراج:

${textToAnalyze}

استخرج:
1. **الكيانات (entities)**: الدول، المنظمات، الأشخاص المذكورة
2. **السلوكيات (behaviors)**: الأفعال والسلوكيات التي قامت بها الكيانات
3. **العوامل (factors)**: العوامل المؤثرة

أرجع النتيجة بصيغة JSON:
{
  "eventTitle": "عنوان الحدث",
  "eventDescription": "وصف مختصر",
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
        eventTitle: string;
        eventDescription: string;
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

      // Step 3: Create event
      await db
        .insert(events)
        .values({
          title: extractedData.eventTitle,
          description: extractedData.eventDescription,
          category: input.category || input.keywords || 'عام',
          isAnalyzed: 1,
        });

      const eventsList = await db.select().from(events).orderBy(events.id).limit(1);
      const event = eventsList[eventsList.length - 1];

      // Step 4: Create analysis record
      await db
        .insert(analyses)
        .values({
          eventId: event.id,
          analysisType: 'event_analysis',
          summary: extractedData.eventDescription,
          extractedData,
        });

      const [analysisRecord] = await db.select().from(analyses).where(eq(analyses.eventId, event.id)).orderBy(analyses.id).limit(1);

      // Step 5: Save entities
      for (const entity of extractedData.entities) {
        await db.insert(entities).values({
          analysisId: analysisRecord.id,
          eventId: event.id,
          name: entity.name,
          type: entity.type,
          confidence: entity.confidence,
        });
      }

      // Step 6: Save behaviors with classification
      for (const behavior of extractedData.behaviors) {
        const classification = await classifyBehavior(
          behavior.description,
          behavior.entityName
        );

        await db.insert(behaviors).values({
          analysisId: analysisRecord.id,
          eventId: event.id,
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

      // Step 7: Save factors
      for (const factor of extractedData.factors) {
        await db.insert(factors).values({
          analysisId: analysisRecord.id,
          eventId: event.id,
          entityName: factor.entityName,
          factorCategory: factor.factorCategory,
          description: factor.description,
          strength: factor.strength,
          permanence: factor.permanence,
        });
      }

      return {
        success: true,
        eventId: event.id,
        analysisId: analysisRecord.id,
        entitiesCount: extractedData.entities.length,
        behaviorsCount: extractedData.behaviors.length,
        factorsCount: extractedData.factors.length,
      };
    }),

  // ============================================================================
  // SYSTEM 3: TRACK UPDATES
  // ============================================================================

  trackUpdates: publicProcedure
    .input(
      z.object({
        entityName: z.string().min(1),
        keywords: z.string().min(1),
        count: z.number().min(1).max(100).default(20),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();

      // Collect recent news about entity
      const articles = await collectNewsArticles(input.keywords, input.count);

      // Get previous behaviors for this entity
      const previousBehaviors = await db
        .select()
        .from(behaviors)
        .where(eq(behaviors.entityName, input.entityName))
        .limit(10);

      // Analyze for changes
      const prompt = `قارن بين السلوكيات السابقة والأخبار الحديثة للكيان التالي:

**الكيان:** ${input.entityName}

**السلوكيات السابقة:**
${previousBehaviors.map((b) => `- ${b.description}`).join('\n')}

**الأخبار الحديثة:**
${articles.map((a) => `- ${a.title}: ${a.description}`).join('\n')}

حدد:
1. التغييرات في السلوك
2. الأنماط الجديدة
3. التحولات الاستراتيجية

أرجع النتيجة بصيغة JSON:
{
  "changes": ["قائمة التغييرات"],
  "newPatterns": ["قائمة الأنماط الجديدة"],
  "strategicShifts": ["قائمة التحولات الاستراتيجية"],
  "summary": "ملخص التحديثات"
}`;

      const updateAnalysis = await invokeLLMWithJSON<{
        changes: string[];
        newPatterns: string[];
        strategicShifts: string[];
        summary: string;
      }>(
        [
          {
            role: 'system',
            content: 'أنت خبير في تتبع التغييرات السياسية. أرجع النتيجة بصيغة JSON فقط.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        {
          temperature: 0.3,
          maxTokens: 1000,
        }
      );

      return {
        success: true,
        entityName: input.entityName,
        updateAnalysis,
        articlesAnalyzed: articles.length,
      };
    }),

  // ============================================================================
  // HELPER QUERIES
  // ============================================================================

  getEntities: publicProcedure.query(async () => {
    const db = getDb();
    return db.select().from(entities);
  }),

  getEvents: publicProcedure.query(async () => {
    const db = getDb();
    return db.select().from(events);
  }),

  getDiscoveredEvents: publicProcedure.query(async () => {
    const db = getDb();
    return db.select().from(events);
  }),
});
