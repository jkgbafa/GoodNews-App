'use server';

import { Query } from 'node-appwrite';
import { createAdminClient } from '@/lib/appwrite/server';
import { DATABASE_ID, COLLECTIONS } from '@/lib/appwrite/constants';

export interface HistoryEntry {
  id: string;
  module: string;
  status: string;
  clipType: string;
  settings: Record<string, unknown>;
  outputMeta: Record<string, unknown>;
  startedAt: string;
  completedAt: string;
  createdAt: string;
}

export interface HistoryFilters {
  module?: string;
  status?: string;
  limit?: number;
  offset?: number;
}

/**
 * Get generation history with optional filters.
 */
export async function getGenerationHistory(
  filters?: HistoryFilters
): Promise<{ entries: HistoryEntry[]; total: number }> {
  try {
    const { databases } = await createAdminClient();

    const queries: string[] = [
      Query.orderDesc('$createdAt'),
      Query.limit(filters?.limit || 25)
    ];

    if (filters?.offset) {
      queries.push(Query.offset(filters.offset));
    }

    if (filters?.module && filters.module !== 'all') {
      queries.push(Query.equal('module', filters.module));
    }

    if (filters?.status && filters.status !== 'all') {
      queries.push(Query.equal('status', filters.status));
    }

    const result = await databases.listDocuments(
      DATABASE_ID,
      COLLECTIONS.GENERATION_HISTORY,
      queries
    );

    const entries: HistoryEntry[] = result.documents.map((doc) => ({
      id: doc.$id,
      module: doc.module,
      status: doc.status,
      clipType: doc.clip_type,
      settings: safeJsonParse(doc.settings),
      outputMeta: safeJsonParse(doc.output_meta),
      startedAt: doc.started_at,
      completedAt: doc.completed_at,
      createdAt: doc.$createdAt
    }));

    return { entries, total: result.total };
  } catch {
    return { entries: [], total: 0 };
  }
}

/**
 * Get detailed output for a specific generation.
 * For video_clips: returns clip outputs.
 * For quotes: returns quote generations.
 */
export async function getGenerationDetails(
  historyId: string,
  module: string
): Promise<Record<string, unknown> | null> {
  try {
    const { databases } = await createAdminClient();

    if (module === 'video_clips') {
      const clips = await databases.listDocuments(
        DATABASE_ID,
        COLLECTIONS.CLIP_OUTPUTS,
        [Query.equal('history_id', historyId)]
      );
      return {
        type: 'clips',
        items: clips.documents.map((doc) => ({
          id: doc.$id,
          startTime: doc.start_time,
          endTime: doc.end_time,
          duration: doc.duration,
          heatmapScore: doc.heatmap_score,
          badgeType: doc.badge_type,
          titlePackage: safeJsonParse(doc.title_package)
        }))
      };
    }

    if (module === 'quotes') {
      const quotes = await databases.listDocuments(
        DATABASE_ID,
        COLLECTIONS.QUOTE_GENERATIONS,
        [Query.equal('history_id', historyId)]
      );
      if (quotes.documents.length > 0) {
        const doc = quotes.documents[0];
        return {
          type: 'quotes',
          booksUsed: safeJsonParse(doc.books_used),
          quotes: safeJsonParse(doc.quotes)
        };
      }
    }

    return null;
  } catch {
    return null;
  }
}

function safeJsonParse(str: string): Record<string, unknown> {
  try {
    const parsed = JSON.parse(str || '{}');
    if (Array.isArray(parsed)) return { items: parsed };
    return parsed as Record<string, unknown>;
  } catch {
    return {};
  }
}
