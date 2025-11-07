import { invokeLLMWithJSON } from './_core/llm.js';

export interface BehaviorClassification {
  powerType: 'soft' | 'hard';
  dominanceType: 'exclusion' | 'inclusion';
  actionType: 'initiative' | 'reaction';
  movementType: 'attack' | 'defense';
  meansUsed: string[];
  interests: string[];
  externalIncentives: string[];
  internalIncentives: string[];
}

export async function classifyBehavior(
  behaviorDescription: string,
  entityName: string
): Promise<BehaviorClassification> {
  const prompt = `أنت خبير في تحليل السلوك السياسي. قم بتصنيف السلوك التالي:

الكيان: ${entityName}
السلوك: ${behaviorDescription}

قم بتصنيف السلوك وفقاً للمعايير التالية:

1. نوع القوة (powerType):
   - soft: قوة ناعمة (دبلوماسية، ثقافية، اقتصادية)
   - hard: قوة صلبة (عسكرية، قسرية)

2. نوع الهيمنة (dominanceType):
   - exclusion: إقصاء (استبعاد الآخرين)
   - inclusion: احتواء (ضم الآخرين)

3. نوع الفعل (actionType):
   - initiative: مبادرة (فعل استباقي)
   - reaction: رد فعل (استجابة لفعل آخر)

4. نوع الحركة (movementType):
   - attack: هجوم (فعل عدواني)
   - defense: دفاع (فعل دفاعي)

5. الوسائل المستخدمة (meansUsed): قائمة بالوسائل (عسكرية، سياسية، اقتصادية، إعلامية، إلخ)

6. المصالح (interests): قائمة بالمصالح التي يسعى الكيان لتحقيقها

7. الحوافز الخارجية (externalIncentives): قائمة بالحوافز الخارجية التي تدفع الكيان

8. الحوافز الداخلية (internalIncentives): قائمة بالحوافز الداخلية التي تدفع الكيان

أرجع النتيجة بصيغة JSON.`;

  try {
    const classification = await invokeLLMWithJSON<BehaviorClassification>(
      [
        {
          role: 'system',
          content: 'أنت خبير في تحليل السلوك السياسي. أرجع النتيجة بصيغة JSON فقط.',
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

    return classification;
  } catch (error) {
    console.error('Error classifying behavior:', error);
    // Return default classification on error
    return {
      powerType: 'soft',
      dominanceType: 'inclusion',
      actionType: 'initiative',
      movementType: 'defense',
      meansUsed: [],
      interests: [],
      externalIncentives: [],
      internalIncentives: [],
    };
  }
}
