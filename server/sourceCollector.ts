import axios from 'axios';
import { env } from './_core/env.js';
import { getApiKey } from './db.js';
import { ExternalServiceError } from '../shared/_core/errors.js';
import { ANALYSIS_CONFIG } from '../shared/const.js';

export interface SearchResult {
  title: string;
  url: string;
  description: string;
  publishedDate?: string;
  language?: string;
  country?: string;
}

export interface SourceCollectionResult {
  sources: SearchResult[];
  totalSources: number;
  languages: Record<string, number>;
  countries: Record<string, number>;
}

export async function collectSources(
  query: string,
  options: {
    count?: number;
    languages?: string[];
    countries?: string[];
  } = {}
): Promise<SourceCollectionResult> {
  const {
    count = 20,
    languages = ANALYSIS_CONFIG.SUPPORTED_LANGUAGES,
    countries = ANALYSIS_CONFIG.SUPPORTED_COUNTRIES,
  } = options;

  // Get API key
  let apiKey = await getApiKey('BRAVE_API_KEY');
  if (!apiKey) {
    apiKey = env.BRAVE_API_KEY;
  }

  if (!apiKey) {
    throw new ExternalServiceError('Brave API key not configured');
  }

  const sources: SearchResult[] = [];
  const languageStats: Record<string, number> = {};
  const countryStats: Record<string, number> = {};

  // Collect sources from multiple languages
  for (const lang of languages) {
    for (const country of countries) {
      try {
        const response = await axios.get('https://api.search.brave.com/res/v1/web/search', {
          params: {
            q: query,
            count: Math.min(count, 20), // Brave API limit per request
            country,
            search_lang: lang,
          },
          headers: {
            'X-Subscription-Token': apiKey,
            Accept: 'application/json',
          },
          timeout: 30000,
        });

        const results = response.data.web?.results || [];
        for (const result of results) {
          sources.push({
            title: result.title,
            url: result.url,
            description: result.description,
            publishedDate: result.age,
            language: lang,
            country,
          });

          languageStats[lang] = (languageStats[lang] || 0) + 1;
          countryStats[country] = (countryStats[country] || 0) + 1;
        }

        // Stop if we have enough sources
        if (sources.length >= ANALYSIS_CONFIG.MAX_SOURCES) {
          break;
        }
      } catch (error: any) {
        console.error(`Error collecting sources for ${lang}/${country}:`, error.message);
        // Continue with other languages/countries
      }
    }

    if (sources.length >= ANALYSIS_CONFIG.MAX_SOURCES) {
      break;
    }
  }

  // Deduplicate by URL
  const uniqueSources = Array.from(
    new Map(sources.map((s) => [s.url, s])).values()
  );

  return {
    sources: uniqueSources.slice(0, ANALYSIS_CONFIG.MAX_SOURCES),
    totalSources: uniqueSources.length,
    languages: languageStats,
    countries: countryStats,
  };
}

export async function collectNewsArticles(
  keywords: string,
  count: number = 20
): Promise<SearchResult[]> {
  // Get API key
  let apiKey = await getApiKey('BRAVE_API_KEY');
  if (!apiKey) {
    apiKey = env.BRAVE_API_KEY;
  }

  if (!apiKey) {
    throw new ExternalServiceError('Brave API key not configured');
  }

  try {
    const response = await axios.get('https://api.search.brave.com/res/v1/news/search', {
      params: {
        q: keywords,
        count: Math.min(count, 100),
      },
      headers: {
        'X-Subscription-Token': apiKey,
        Accept: 'application/json',
      },
      timeout: 30000,
    });

    const results = response.data.results || [];
    return results.map((result: any) => ({
      title: result.title,
      url: result.url,
      description: result.description,
      publishedDate: result.age,
    }));
  } catch (error: any) {
    console.error('Error collecting news articles:', error.message);
    throw new ExternalServiceError('Failed to collect news articles');
  }
}
