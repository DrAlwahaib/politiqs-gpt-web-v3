import axios from 'axios';
import { ExternalServiceError } from '../shared/_core/errors.js';
import { ANALYSIS_CONFIG } from '../shared/const.js';

export interface TimelineEvent {
  date: string;
  title: string;
  description?: string;
  source: 'gdelt' | 'wikipedia';
  url?: string;
  significance?: number;
}

export async function fetchGDELTTimeline(query: string): Promise<TimelineEvent[]> {
  try {
    const response = await axios.get('https://api.gdeltproject.org/api/v2/doc/doc', {
      params: {
        query,
        mode: 'timelinevol',
        maxrecords: ANALYSIS_CONFIG.GDELT_MAX_RECORDS,
        format: 'json',
        timespan: ANALYSIS_CONFIG.GDELT_TIMESPAN,
      },
      timeout: 15000,
    });

    const timeline = response.data.timeline || [];
    return timeline.map((event: any) => ({
      date: event.date,
      title: event.title || query,
      description: event.description,
      source: 'gdelt' as const,
      url: event.url,
      significance: event.volume || 1,
    }));
  } catch (error: any) {
    console.error('Error fetching GDELT timeline:', error.message);
    // Return empty array instead of throwing, as this is optional
    return [];
  }
}
