import { invokeLLMWithJSON } from './_core/llm.js';

export interface ExtractedDate {
  startDate: string | null;
  endDate: string | null;
  confidence: number;
}

export async function extractDatesFromText(text: string): Promise<ExtractedDate> {
  const prompt = `استخرج التواريخ من النص التالي:

${text}

حدد:
1. تاريخ البداية (startDate): بصيغة YYYY-MM-DD
2. تاريخ النهاية (endDate): بصيغة YYYY-MM-DD (إذا كان الحدث له فترة زمنية)
3. مستوى الثقة (confidence): من 0 إلى 100

إذا لم يكن هناك تواريخ واضحة، أرجع null للتواريخ.

أرجع النتيجة بصيغة JSON.`;

  try {
    const extracted = await invokeLLMWithJSON<ExtractedDate>(
      [
        {
          role: 'system',
          content: 'أنت خبير في استخراج التواريخ من النصوص. أرجع النتيجة بصيغة JSON فقط.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      {
        temperature: 0.1,
        maxTokens: 200,
      }
    );

    return extracted;
  } catch (error) {
    console.error('Error extracting dates:', error);
    return {
      startDate: null,
      endDate: null,
      confidence: 0,
    };
  }
}
