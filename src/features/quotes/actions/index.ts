'use server';

import { ID, Query } from 'node-appwrite';
import { createAdminClient } from '@/lib/appwrite/server';
import { DATABASE_ID, COLLECTIONS, BUCKETS } from '@/lib/appwrite/constants';
import { extractQuotes as groqExtractQuotes } from '@/lib/groq/client';

export interface ExtractedQuote {
  quote: string;
  page_hint: string;
  category: string;
  impact_score: number;
}

/**
 * Extract quotes from pasted text using Groq AI.
 */
export async function extractQuotesFromText(
  text: string,
  bookTitle: string,
  count: number = 10
): Promise<{
  quotes: ExtractedQuote[];
  historyId: string;
}> {
  const { databases } = await createAdminClient();

  // Create generation history entry
  const history = await databases.createDocument(
    DATABASE_ID,
    COLLECTIONS.GENERATION_HISTORY,
    ID.unique(),
    {
      module: 'quotes',
      user_id: 'system',
      settings: JSON.stringify({
        bookTitle,
        count,
        textLength: text.length,
        inputType: 'paste'
      }),
      output_meta: '{}',
      status: 'processing',
      clip_type: 'full',
      started_at: new Date().toISOString(),
      completed_at: ''
    }
  );

  try {
    const result = await groqExtractQuotes(text, bookTitle, count);

    let quotes: ExtractedQuote[] = [];
    try {
      const parsed = JSON.parse(result.content);
      quotes = Array.isArray(parsed) ? parsed : parsed.quotes || [];
    } catch {
      quotes = [];
    }

    // Save quote generation to Appwrite
    await databases.createDocument(
      DATABASE_ID,
      COLLECTIONS.QUOTE_GENERATIONS,
      ID.unique(),
      {
        history_id: history.$id,
        books_used: JSON.stringify([bookTitle]),
        quotes: JSON.stringify(quotes)
      }
    );

    // Update history as completed
    await databases.updateDocument(
      DATABASE_ID,
      COLLECTIONS.GENERATION_HISTORY,
      history.$id,
      {
        status: 'completed',
        output_meta: JSON.stringify({ quoteCount: quotes.length }),
        completed_at: new Date().toISOString()
      }
    );

    return { quotes, historyId: history.$id };
  } catch (error) {
    await databases.updateDocument(
      DATABASE_ID,
      COLLECTIONS.GENERATION_HISTORY,
      history.$id,
      {
        status: 'failed',
        output_meta: JSON.stringify({
          error: error instanceof Error ? error.message : 'Unknown error'
        }),
        completed_at: new Date().toISOString()
      }
    );
    throw error;
  }
}

/**
 * Extract text from an uploaded PDF file.
 * Uses pdf-parse library for server-side PDF text extraction.
 */
export async function extractTextFromPdf(
  formData: FormData
): Promise<{ text: string; pageCount: number }> {
  const file = formData.get('file') as File;
  if (!file) throw new Error('No file provided');

  const buffer = Buffer.from(await file.arrayBuffer());

  // Dynamic import for pdf-parse
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const pdfParse = require('pdf-parse');
  const data = await pdfParse(buffer);

  return {
    text: data.text,
    pageCount: data.numpages
  };
}

/**
 * Get past quote generations.
 */
export async function getQuoteHistory(): Promise<
  Array<{
    id: string;
    bookTitle: string;
    quoteCount: number;
    createdAt: string;
  }>
> {
  try {
    const { databases } = await createAdminClient();

    const history = await databases.listDocuments(
      DATABASE_ID,
      COLLECTIONS.GENERATION_HISTORY,
      [
        Query.equal('module', 'quotes'),
        Query.equal('status', 'completed'),
        Query.orderDesc('$createdAt'),
        Query.limit(20)
      ]
    );

    return history.documents.map((doc) => {
      const settings = JSON.parse(doc.settings || '{}');
      const meta = JSON.parse(doc.output_meta || '{}');
      return {
        id: doc.$id,
        bookTitle: settings.bookTitle || 'Unknown',
        quoteCount: meta.quoteCount || 0,
        createdAt: doc.$createdAt
      };
    });
  } catch {
    return [];
  }
}
