import { getDb } from './db.js';
import { entities } from '../drizzle/schema.js';
import { eq, sql } from 'drizzle-orm';
import { invokeLLMWithJSON } from './_core/llm.js';

export interface NormalizedEntity {
  canonicalName: string;
  synonyms: string[];
  entityType: 'STATE' | 'NON_STATE_ACTOR' | 'INDIVIDUAL' | 'ORGANIZATION' | 'OTHER';
  subType: string;
}

export async function normalizeEntityName(entityName: string): Promise<NormalizedEntity> {
  const prompt = `أنت خبير في تطبيع أسماء الكيانات السياسية. قم بتطبيع الاسم التالي:

الاسم: ${entityName}

قم بتحديد:
1. الاسم القياسي (canonicalName): الاسم الرسمي الأكثر شيوعاً
2. المرادفات (synonyms): قائمة بالأسماء البديلة
3. نوع الكيان (entityType): STATE, NON_STATE_ACTOR, INDIVIDUAL, ORGANIZATION, OTHER
4. النوع الفرعي (subType): مثل "دولة"، "حزب"، "منظمة دولية"، "شخصية سياسية"، إلخ

أرجع النتيجة بصيغة JSON.`;

  try {
    const normalized = await invokeLLMWithJSON<NormalizedEntity>(
      [
        {
          role: 'system',
          content: 'أنت خبير في تطبيع أسماء الكيانات السياسية. أرجع النتيجة بصيغة JSON فقط.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      {
        temperature: 0.1,
        maxTokens: 500,
      }
    );

    return normalized;
  } catch (error) {
    console.error('Error normalizing entity name:', error);
    return {
      canonicalName: entityName,
      synonyms: [],
      entityType: 'OTHER',
      subType: 'غير محدد',
    };
  }
}

export async function normalizeAllEntities(): Promise<number> {
  const db = getDb();
  
  // Get all entities that haven't been normalized
  const entitiesToNormalize = await db
    .select()
    .from(entities)
    .where(sql`${entities.canonicalName} IS NULL`);

  let normalizedCount = 0;

  for (const entity of entitiesToNormalize) {
    try {
      const normalized = await normalizeEntityName(entity.name);
      
      await db
        .update(entities)
        .set({
          canonicalName: normalized.canonicalName,
          synonyms: JSON.stringify(normalized.synonyms),
          entityType: normalized.entityType,
          subType: normalized.subType,
        })
        .where(eq(entities.id, entity.id));

      normalizedCount++;
    } catch (error) {
      console.error(`Error normalizing entity ${entity.name}:`, error);
    }
  }

  return normalizedCount;
}

export async function deleteGenericEntities(): Promise<number> {
  const db = getDb();
  
  // Delete entities marked as generic
  const result = await db
    .delete(entities)
    .where(eq(entities.isGeneric, 1));

  return (result as any).rowsAffected || 0;
}

export async function mergeEntities(sourceEntityId: number, targetEntityId: number): Promise<boolean> {
  const db = getDb();
  
  try {
    // Mark source entity as merged
    await db
      .update(entities)
      .set({ mergedInto: targetEntityId })
      .where(eq(entities.id, sourceEntityId));

    return true;
  } catch (error) {
    console.error('Error merging entities:', error);
    return false;
  }
}
