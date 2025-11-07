import { z } from 'zod';
import { router, protectedProcedure } from './_core/trpc.js';
import { getDb } from './db.js';
import { politicalAnalyses } from '../drizzle/schema.js';
import { eq, and } from 'drizzle-orm';
import { TRPCError } from '@trpc/server';
import { collectSources } from './sourceCollector.js';
import { getMergedTimeline } from './timelineMerger.js';
import { invokeLLMWithJSON } from './_core/llm.js';
import { extractTextFromFile, extractTextFromURL } from './fileExtractor.js';

// Analysis result schema
const analysisResultSchema = z.object({
  executiveSummary: z.string(),
  dataAndFacts: z.object({
    actors: z.array(z.string()),
    entities: z.array(z.string()),
    means: z.array(z.string()),
  }),
  backgrounds: z.object({
    political: z.string(),
    economic: z.string(),
    social: z.string(),
    security: z.string(),
    international: z.string(),
  }),
  analysis: z.object({
    motives: z.array(z.string()),
    interests: z.array(z.string()),
    incentives: z.object({
      external: z.array(z.string()),
      internal: z.array(z.string()),
    }),
  }),
  patterns: z.array(
    z.object({
      actor: z.string(),
      pattern: z.string(),
      significance: z.string(),
    })
  ),
  powerAssessment: z.array(
    z.object({
      actor: z.string(),
      powerType: z.string(),
      assessment: z.string(),
    })
  ),
  timeline: z.array(
    z.object({
      date: z.string(),
      event: z.string(),
      sourceNumbers: z.array(z.number()),
    })
  ),
  scenarios: z.array(
    z.object({
      title: z.string(),
      description: z.string(),
      probability: z.string(),
    })
  ),
  recommendations: z.array(
    z.object({
      target: z.string(),
      recommendation: z.string(),
    })
  ),
  sources: z.array(
    z.object({
      number: z.number(),
      title: z.string(),
      url: z.string(),
      publishDate: z.string().optional(),
    })
  ),
});

export const politicalAnalysisRouter = router({
  // Create new analysis record
  create: protectedProcedure
    .input(
      z.object({
        title: z.string().min(1),
        inputText: z.string().min(1),
        inputType: z.enum(['text', 'url', 'pdf', 'word']),
        inputSource: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = getDb();

      await db
        .insert(politicalAnalyses)
        .values({
          userId: ctx.user.id,
          title: input.title,
          inputText: input.inputText,
          inputType: input.inputType,
          inputSource: input.inputSource,
        });

      const analyses = await db.select().from(politicalAnalyses).where(eq(politicalAnalyses.userId, ctx.user.id)).orderBy(politicalAnalyses.id).limit(1);
      return analyses[analyses.length - 1];
    }),

  // Get all analyses for current user
  getAll: protectedProcedure.query(async ({ ctx }) => {
    const db = getDb();
    return db
      .select()
      .from(politicalAnalyses)
      .where(eq(politicalAnalyses.userId, ctx.user.id));
  }),

  // Get single analysis by ID
  getById: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input, ctx }) => {
      const db = getDb();
      const [analysis] = await db
        .select()
        .from(politicalAnalyses)
        .where(
          and(
            eq(politicalAnalyses.id, input.id),
            eq(politicalAnalyses.userId, ctx.user.id)
          )
        )
        .limit(1);

      if (!analysis) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Analysis not found',
        });
      }

      return analysis;
    }),

  // Delete analysis
  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      const db = getDb();

      // Verify ownership
      const [analysis] = await db
        .select()
        .from(politicalAnalyses)
        .where(eq(politicalAnalyses.id, input.id))
        .limit(1);

      if (!analysis) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Analysis not found',
        });
      }

      if (analysis.userId !== ctx.user.id && ctx.user.role !== 'admin') {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'You do not have permission to delete this analysis',
        });
      }

      await db.delete(politicalAnalyses).where(eq(politicalAnalyses.id, input.id));

      return { success: true };
    }),

  // Perform comprehensive political analysis
  analyze: protectedProcedure
    .input(
      z.object({
        analysisId: z.number(),
        inputText: z.string(),
        inputType: z.enum(['text', 'url', 'pdf', 'word']),
        inputSource: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();

      // Step 1: Extract text from file/URL if needed
      let textToAnalyze = input.inputText;
      if (input.inputType === 'url' && input.inputSource) {
        textToAnalyze = await extractTextFromURL(input.inputSource);
      } else if (
        (input.inputType === 'pdf' || input.inputType === 'word') &&
        input.inputSource
      ) {
        textToAnalyze = await extractTextFromFile(
          input.inputSource,
          input.inputType
        );
      }

      // Step 2: Collect sources (120-150 sources, 7 languages)
      console.log('Collecting sources...');
      const sourceCollection = await collectSources(textToAnalyze, {
        count: 150,
      });

      // Step 3: Fetch timeline (GDELT + Wikipedia)
      console.log('Fetching timeline...');
      const timeline = await getMergedTimeline(textToAnalyze);

      // Step 4: Prepare sources for AI (top 50)
      const topSources = sourceCollection.sources.slice(0, 50);
      const sourcesText = topSources
        .map(
          (source, index) =>
            `[${index + 1}] ${source.title}\nURL: ${source.url}\nتاريخ النشر: ${source.publishedDate || 'غير محدد'}\nالوصف: ${source.description}\n`
        )
        .join('\n');

      // Step 5: Prepare timeline for AI
      const timelineText = timeline
        .map((event) => `- ${event.date}: ${event.title}`)
        .join('\n');

      // Step 6: Build AI prompt
      const prompt = `أنت محلل سياسي خبير متخصص في التحليل السياسي المعمق. قم بتحليل الموضوع التالي بشكل شامل ومحايد:

**الموضوع:**
${textToAnalyze}

**المصادر المتاحة (${sourceCollection.totalSources} مصدر من ${Object.keys(sourceCollection.languages).length} لغات):**
${sourcesText}

**الجدول الزمني للأحداث:**
${timelineText}

**تعليمات التحليل:**
1. استخدم المصادر المتاحة فقط - لا تعتمد على معلومات خارجية
2. حافظ على الحيادية التامة - تجنب المصطلحات المنحازة
3. استخدم مصطلحات محايدة: "الجماعات المسلحة"، "الأطراف"، "الفاعلون" بدلاً من "إرهابيون"، "متطرفون"، "انفصاليون"
4. صف الأفعال والسياقات بدلاً من إصدار أحكام قيمية
5. قارن بين التغطية العربية والأجنبية
6. حدد الفجوات والتناقضات بين المصادر
7. تتبع تطور الأحداث عبر الزمن

**المطلوب:**
قدم تحليلاً شاملاً يتضمن 10 أقسام:

1. **الملخص التنفيذي**: ملخص شامل للموضوع (200-300 كلمة)

2. **البيانات والحقائق**: 
   - الفاعلون الرئيسيون
   - الكيانات المعنية
   - الوسائل المستخدمة

3. **الخلفيات**:
   - السياق السياسي
   - السياق الاقتصادي
   - السياق الاجتماعي
   - السياق الأمني
   - السياق الدولي

4. **التحليل العميق**:
   - الدوافع
   - المصالح
   - الحوافز (الخارجية والداخلية)

5. **الأنماط السلوكية**: أنماط سلوك الفاعلين الرئيسيين

6. **تقييم القوة**: تقييم قوة كل فاعل (ناعمة/صلبة)

7. **الجدول الزمني**: الأحداث الرئيسية مع أرقام المصادر

8. **السيناريوهات المستقبلية**: 3-5 سيناريوهات محتملة مع احتمالاتها

9. **التوصيات الاستراتيجية**: توصيات لكل طرف معني

10. **المصادر والمراجع**: أهم 15-20 مصدر مع أرقامها

أرجع النتيجة بصيغة JSON وفقاً للمخطط المحدد.`;

      // Step 7: Invoke AI
      console.log('Invoking AI for analysis...');
      const analysisResult = await invokeLLMWithJSON(
        [
          {
            role: 'system',
            content:
              'أنت محلل سياسي خبير. قدم تحليلاً شاملاً ومحايداً بصيغة JSON فقط.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        {
          temperature: 0.7,
          maxTokens: 4000,
        }
      );

      // Step 8: Validate and parse result
      const validatedResult = analysisResultSchema.parse(analysisResult);

      // Step 9: Update analysis record
      await db
        .update(politicalAnalyses)
        .set({
          executiveSummary: validatedResult.executiveSummary,
          dataAndFacts: validatedResult.dataAndFacts,
          backgrounds: validatedResult.backgrounds,
          analysis: validatedResult.analysis,
          patterns: validatedResult.patterns,
          powerAssessment: validatedResult.powerAssessment,
          timeline: validatedResult.timeline,
          scenarios: validatedResult.scenarios,
          recommendations: validatedResult.recommendations,
          sources: validatedResult.sources,
          sourceStatistics: {
            totalSources: sourceCollection.totalSources,
            languages: sourceCollection.languages,
            countries: sourceCollection.countries,
          },
        })
        .where(eq(politicalAnalyses.id, input.analysisId));

      return {
        success: true,
        analysisId: input.analysisId,
        sourceStatistics: {
          totalSources: sourceCollection.totalSources,
          languages: sourceCollection.languages,
          countries: sourceCollection.countries,
        },
      };
    }),

  // Update analysis results
  updateResults: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        executiveSummary: z.string().optional(),
        dataAndFacts: z.any().optional(),
        backgrounds: z.any().optional(),
        analysis: z.any().optional(),
        patterns: z.any().optional(),
        powerAssessment: z.any().optional(),
        timeline: z.any().optional(),
        scenarios: z.any().optional(),
        recommendations: z.any().optional(),
        sources: z.any().optional(),
        sourceStatistics: z.any().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = getDb();
      const { id, ...updateData } = input;

      // Verify ownership
      const [analysis] = await db
        .select()
        .from(politicalAnalyses)
        .where(eq(politicalAnalyses.id, id))
        .limit(1);

      if (!analysis) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Analysis not found',
        });
      }

      if (analysis.userId !== ctx.user.id && ctx.user.role !== 'admin') {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'You do not have permission to update this analysis',
        });
      }

      await db
        .update(politicalAnalyses)
        .set(updateData)
        .where(eq(politicalAnalyses.id, id));

      return { success: true };
    }),
});
