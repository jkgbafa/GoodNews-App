'use server';

import { Query } from 'node-appwrite';
import { createAdminClient } from '@/lib/appwrite/server';
import { DATABASE_ID, COLLECTIONS } from '@/lib/appwrite/constants';

export interface SavedQuote {
  quote: string;
  category: string;
  impact_score: number;
  bookTitle: string;
}

/**
 * Fetch all available quotes from past quote generations.
 */
export async function getAvailableQuotes(): Promise<SavedQuote[]> {
  try {
    const { databases } = await createAdminClient();

    // Get all completed quote generation history entries
    const history = await databases.listDocuments(
      DATABASE_ID,
      COLLECTIONS.GENERATION_HISTORY,
      [
        Query.equal('module', 'quotes'),
        Query.equal('status', 'completed'),
        Query.orderDesc('$createdAt'),
        Query.limit(50)
      ]
    );

    const allQuotes: SavedQuote[] = [];

    for (const entry of history.documents) {
      const settings = JSON.parse(entry.settings || '{}');
      const bookTitle = settings.bookTitle || 'Unknown';

      // Get the quote_generations for this history entry
      const quoteGens = await databases.listDocuments(
        DATABASE_ID,
        COLLECTIONS.QUOTE_GENERATIONS,
        [Query.equal('history_id', entry.$id)]
      );

      for (const gen of quoteGens.documents) {
        try {
          const quotes = JSON.parse(gen.quotes || '[]');
          for (const q of quotes) {
            allQuotes.push({
              quote: q.quote,
              category: q.category || 'general',
              impact_score: q.impact_score || 5,
              bookTitle
            });
          }
        } catch {
          // Skip malformed quotes
        }
      }
    }

    return allQuotes;
  } catch {
    return [];
  }
}
