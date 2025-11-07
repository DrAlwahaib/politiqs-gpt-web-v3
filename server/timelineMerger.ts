import { fetchGDELTTimeline, type TimelineEvent } from './gdeltTimeline.js';
import { fetchWikipediaTimeline } from './wikipediaTimeline.js';

export async function getMergedTimeline(query: string): Promise<TimelineEvent[]> {
  // Fetch GDELT timeline first (prioritized)
  const gdeltTimeline = await fetchGDELTTimeline(query);

  // If GDELT has enough events (>= 5), use only GDELT
  if (gdeltTimeline.length >= 5) {
    return gdeltTimeline.sort((a, b) => b.date.localeCompare(a.date));
  }

  // Otherwise, fetch Wikipedia timeline as backup
  const wikipediaTimeline = await fetchWikipediaTimeline(query);

  // Merge timelines (GDELT first, then Wikipedia)
  const mergedTimeline = [...gdeltTimeline, ...wikipediaTimeline];

  // Deduplicate by title
  const uniqueTimeline = Array.from(
    new Map(mergedTimeline.map((event) => [event.title, event])).values()
  );

  // Sort by date (most recent first)
  return uniqueTimeline.sort((a, b) => b.date.localeCompare(a.date));
}
