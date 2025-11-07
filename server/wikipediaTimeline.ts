import axios from 'axios';
import type { TimelineEvent } from './gdeltTimeline.js';

export async function fetchWikipediaTimeline(query: string): Promise<TimelineEvent[]> {
  try {
    const response = await axios.get('https://ar.wikipedia.org/w/api.php', {
      params: {
        action: 'query',
        list: 'search',
        srsearch: query,
        format: 'json',
        srlimit: 10,
      },
      timeout: 15000,
    });

    const results = response.data.query?.search || [];
    return results.map((result: any) => ({
      date: new Date().toISOString().split('T')[0], // Wikipedia doesn't provide dates
      title: result.title,
      description: result.snippet?.replace(/<[^>]*>/g, ''), // Remove HTML tags
      source: 'wikipedia' as const,
      url: `https://ar.wikipedia.org/wiki/${encodeURIComponent(result.title)}`,
      significance: 1,
    }));
  } catch (error: any) {
    console.error('Error fetching Wikipedia timeline:', error.message);
    return [];
  }
}
