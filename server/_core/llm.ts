import axios from 'axios';
import { env } from './env.js';
import { getApiKey } from '../db.js';
import { ExternalServiceError } from '../../shared/_core/errors.js';

export interface LLMMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface LLMOptions {
  model?: string;
  temperature?: number;
  maxTokens?: number;
  responseFormat?: 'json_object' | 'text';
  jsonSchema?: any;
}

export async function invokeLLM(
  messages: LLMMessage[],
  options: LLMOptions = {}
): Promise<string> {
  try {
    // Get API key from database or environment
    let apiKey = await getApiKey('OPENAI_API_KEY');
    if (!apiKey) {
      apiKey = env.OPENAI_API_KEY;
    }

    if (!apiKey) {
      throw new ExternalServiceError('OpenAI API key not configured');
    }

    const requestBody: any = {
      model: options.model || 'gpt-4',
      messages,
      temperature: options.temperature ?? 0.7,
      max_tokens: options.maxTokens ?? 4000,
    };

    // Add response format if specified
    if (options.responseFormat === 'json_object') {
      requestBody.response_format = { type: 'json_object' };
    }

    // Add JSON schema if specified (for structured output)
    if (options.jsonSchema) {
      requestBody.response_format = {
        type: 'json_schema',
        json_schema: options.jsonSchema,
      };
    }

    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      requestBody,
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        timeout: 120000, // 2 minutes
      }
    );

    const content = response.data.choices[0]?.message?.content;
    if (!content) {
      throw new ExternalServiceError('No response from OpenAI API');
    }

    return content;
  } catch (error: any) {
    console.error('LLM invocation error:', error.response?.data || error.message);
    throw new ExternalServiceError(
      `OpenAI API error: ${error.response?.data?.error?.message || error.message}`
    );
  }
}

export async function invokeLLMWithJSON<T = any>(
  messages: LLMMessage[],
  options: LLMOptions = {}
): Promise<T> {
  const response = await invokeLLM(messages, {
    ...options,
    responseFormat: 'json_object',
  });

  try {
    return JSON.parse(response);
  } catch (error) {
    console.error('Failed to parse LLM JSON response:', response);
    throw new ExternalServiceError('Invalid JSON response from LLM');
  }
}
