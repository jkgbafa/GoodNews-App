'use server';

import Groq from 'groq-sdk';

/**
 * Groq LLM Client
 *
 * Uses Groq's free tier to run open-source models (Llama 3.3 70B, etc.)
 * with OpenAI-compatible API. Free tier: 30 req/min, 14,400 req/day.
 *
 * Models available:
 * - llama-3.3-70b-versatile  (best quality, general purpose)
 * - llama-3.1-8b-instant     (fast, good for simple tasks)
 * - mixtral-8x7b-32768       (good for long context)
 * - gemma2-9b-it             (good instruction following)
 */

const GROQ_API_KEY = process.env.GROQ_API_KEY || '';

// Default model for GoodNews tasks
export const DEFAULT_MODEL = 'llama-3.3-70b-versatile';
export const FAST_MODEL = 'llama-3.1-8b-instant';

let _client: Groq | null = null;

function getClient(): Groq {
  if (!_client) {
    if (!GROQ_API_KEY) {
      throw new Error(
        'GROQ_API_KEY is not set. Get a free key at https://console.groq.com'
      );
    }
    _client = new Groq({ apiKey: GROQ_API_KEY });
  }
  return _client;
}

/**
 * Generate a chat completion using Groq.
 */
export async function chatCompletion(
  messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>,
  options?: {
    model?: string;
    temperature?: number;
    maxTokens?: number;
    jsonMode?: boolean;
  }
) {
  const client = getClient();

  const response = await client.chat.completions.create({
    model: options?.model || DEFAULT_MODEL,
    messages,
    temperature: options?.temperature ?? 0.7,
    max_tokens: options?.maxTokens ?? 4096,
    ...(options?.jsonMode && { response_format: { type: 'json_object' } })
  });

  return {
    content: response.choices[0]?.message?.content || '',
    usage: response.usage,
    model: response.model
  };
}

/**
 * Simple text generation helper.
 */
export async function generateText(
  prompt: string,
  options?: {
    system?: string;
    model?: string;
    temperature?: number;
    maxTokens?: number;
    jsonMode?: boolean;
  }
) {
  const messages: Array<{
    role: 'system' | 'user' | 'assistant';
    content: string;
  }> = [];

  if (options?.system) {
    messages.push({ role: 'system', content: options.system });
  }

  messages.push({ role: 'user', content: prompt });

  return chatCompletion(messages, options);
}

/**
 * Extract quotes from a book text.
 * Used by the Quotes module.
 */
export async function extractQuotes(
  bookText: string,
  bookTitle: string,
  count: number = 10
) {
  return generateText(
    `Extract the ${count} most powerful, shareable quotes from this ministry book.

Book: "${bookTitle}"

Text:
${bookText.slice(0, 12000)}

Return a JSON array of objects with: "quote" (the exact text), "page_hint" (approximate location), "category" (e.g. faith, prayer, leadership, evangelism, loyalty), "impact_score" (1-10 how shareable/powerful).

Only return the JSON array, nothing else.`,
    {
      system:
        'You are a ministry content curator specializing in extracting powerful, shareable quotes from Christian leadership books. Focus on quotes that are self-contained, impactful, and suitable for social media sharing.',
      model: DEFAULT_MODEL,
      temperature: 0.3,
      maxTokens: 4096,
      jsonMode: true
    }
  );
}

/**
 * Generate platform-optimized titles for a video clip.
 * Used by the Video Clips module.
 */
export async function generateTitlePackage(
  transcript: string,
  clipContext: { startTime: number; endTime: number; heatmapScore?: number }
) {
  return generateText(
    `Generate a title package for this video clip from a ministry sermon.

Transcript snippet:
"${transcript.slice(0, 3000)}"

Clip info: ${clipContext.startTime}s - ${clipContext.endTime}s, engagement score: ${clipContext.heatmapScore || 'N/A'}

Return JSON with:
{
  "youtube_shorts": { "title": "...", "description": "...", "hashtags": ["..."] },
  "instagram_reels": { "caption": "...", "hashtags": ["..."] },
  "tiktok": { "caption": "...", "hashtags": ["..."] },
  "facebook": { "title": "...", "description": "..." }
}

Make titles attention-grabbing, faith-based, and optimized for each platform's algorithm.`,
    {
      system:
        'You are a social media content strategist for Christian ministry. Generate viral, engaging titles that respect the spiritual content while maximizing reach.',
      model: DEFAULT_MODEL,
      temperature: 0.8,
      maxTokens: 2048,
      jsonMode: true
    }
  );
}

/**
 * Find smart clip boundaries near a heatmap peak.
 * Used by the Video Clips module.
 */
export async function findClipBoundaries(
  transcript: string,
  peakTimestamp: number,
  desiredDuration: number = 60
) {
  return generateText(
    `Given this transcript from a ministry sermon, find the best start and end points for a ${desiredDuration}-second clip near the ${peakTimestamp}s mark.

Transcript (with timestamps):
${transcript.slice(0, 6000)}

Rules:
- Start at the beginning of a complete sentence
- End at the end of a complete sentence
- Keep the most impactful content around the ${peakTimestamp}s peak
- Target ~${desiredDuration} seconds but prioritize clean cuts
- Include a compelling hook in the first 3 seconds

Return JSON: { "start_time": number, "end_time": number, "hook_text": "first few words that hook the viewer", "summary": "brief description of clip content" }`,
    {
      system:
        'You are a video editor specializing in creating viral short-form clips from long sermons. Find natural sentence boundaries that create compelling, complete thought clips.',
      model: DEFAULT_MODEL,
      temperature: 0.2,
      maxTokens: 1024,
      jsonMode: true
    }
  );
}
