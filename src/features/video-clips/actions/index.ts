'use server';

import { ID, Query } from 'node-appwrite';
import { createAdminClient } from '@/lib/appwrite/server';
import { DATABASE_ID, COLLECTIONS } from '@/lib/appwrite/constants';
import {
  generateText,
  generateTitlePackage,
  DEFAULT_MODEL
} from '@/lib/groq/client';

export interface ClipSuggestion {
  start_time: number;
  end_time: number;
  hook_text: string;
  summary: string;
  engagement_score: number;
}

export interface TitlePackage {
  youtube_shorts: { title: string; description: string; hashtags: string[] };
  instagram_reels: { caption: string; hashtags: string[] };
  tiktok: { caption: string; hashtags: string[] };
  facebook: { title: string; description: string };
}

export interface ProcessedClip extends ClipSuggestion {
  id: string;
  titles: TitlePackage | null;
  titlesLoading: boolean;
}

/**
 * Analyze a sermon transcript and find the best clip opportunities.
 * Returns 3-5 clip suggestions with timestamps, hooks, and summaries.
 */
export async function analyzeTranscript(
  transcript: string,
  source: 'dhm' | 'flow' | 'custom',
  videoUrl?: string,
  clipCount: number = 5,
  clipDuration: number = 60
): Promise<{
  clips: ClipSuggestion[];
  historyId: string;
  videoId: string;
}> {
  const { databases } = await createAdminClient();

  // Create generation history entry
  const history = await databases.createDocument(
    DATABASE_ID,
    COLLECTIONS.GENERATION_HISTORY,
    ID.unique(),
    {
      module: 'video_clips',
      user_id: 'system',
      settings: JSON.stringify({
        source,
        clipCount,
        clipDuration,
        videoUrl: videoUrl || '',
        transcriptLength: transcript.length
      }),
      output_meta: '{}',
      status: 'processing',
      clip_type: 'manual',
      started_at: new Date().toISOString(),
      completed_at: ''
    }
  );

  // If URL provided, save to processed_videos
  let videoId = '';
  if (videoUrl) {
    try {
      const video = await databases.createDocument(
        DATABASE_ID,
        COLLECTIONS.PROCESSED_VIDEOS,
        ID.unique(),
        {
          video_url: videoUrl,
          source,
          processed_by: 'system',
          clip_count: 0,
          heatmap_available: false,
          title: videoUrl,
          processed_at: new Date().toISOString()
        }
      );
      videoId = video.$id;
    } catch {
      // URL might already exist, continue
    }
  }

  try {
    // Use Groq to analyze the transcript and find clip opportunities
    const result = await generateText(
      `Analyze this ministry sermon transcript and identify the ${clipCount} most engaging, viral-worthy moments for short-form clips (~${clipDuration} seconds each).

Transcript:
${transcript.slice(0, 8000)}

For each clip, return:
- start_time: estimated seconds from start (based on word position in transcript)
- end_time: estimated end time
- hook_text: the first compelling phrase that hooks viewers (max 10 words)
- summary: what the clip is about (1 sentence)
- engagement_score: 1-10 how viral/shareable this moment is

Return a JSON object with key "clips" containing an array of clip objects. Order by engagement_score descending.`,
      {
        system:
          'You are a viral content strategist for Christian ministry. Identify the most powerful, shareable moments from sermons that would perform well as short-form video clips on YouTube Shorts, Instagram Reels, and TikTok. Look for emotional peaks, powerful declarations, memorable quotes, humor, and call-to-action moments.',
        model: DEFAULT_MODEL,
        temperature: 0.4,
        maxTokens: 4096,
        jsonMode: true
      }
    );

    let clips: ClipSuggestion[] = [];
    try {
      const parsed = JSON.parse(result.content);
      clips = parsed.clips || parsed;
    } catch {
      clips = [];
    }

    // Update history with results
    await databases.updateDocument(
      DATABASE_ID,
      COLLECTIONS.GENERATION_HISTORY,
      history.$id,
      {
        status: 'completed',
        output_meta: JSON.stringify({ clipCount: clips.length }),
        completed_at: new Date().toISOString()
      }
    );

    return { clips, historyId: history.$id, videoId };
  } catch (error) {
    // Update history as failed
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
 * Generate platform-specific titles for a single clip.
 */
export async function generateClipTitles(
  transcript: string,
  clip: ClipSuggestion,
  historyId: string
): Promise<TitlePackage> {
  // Estimate which portion of transcript corresponds to the clip
  const totalLength = transcript.length;
  const estimatedStart = Math.floor(
    (clip.start_time / (clip.end_time + 60)) * totalLength
  );
  const estimatedEnd = Math.min(estimatedStart + 3000, totalLength);
  const clipTranscript = transcript.slice(estimatedStart, estimatedEnd);

  const result = await generateTitlePackage(
    clipTranscript || transcript.slice(0, 3000),
    {
      startTime: clip.start_time,
      endTime: clip.end_time,
      heatmapScore: clip.engagement_score
    }
  );

  let titles: TitlePackage;
  try {
    titles = JSON.parse(result.content);
  } catch {
    titles = {
      youtube_shorts: {
        title: clip.hook_text,
        description: clip.summary,
        hashtags: ['#sermon', '#faith', '#ministry']
      },
      instagram_reels: {
        caption: clip.summary,
        hashtags: ['#sermon', '#faith', '#ministry']
      },
      tiktok: {
        caption: clip.summary,
        hashtags: ['#sermon', '#faith', '#ministry']
      },
      facebook: { title: clip.hook_text, description: clip.summary }
    };
  }

  // Save clip output to Appwrite
  try {
    const { databases } = await createAdminClient();
    await databases.createDocument(
      DATABASE_ID,
      COLLECTIONS.CLIP_OUTPUTS,
      ID.unique(),
      {
        history_id: historyId,
        clip_url: '',
        duration: clip.end_time - clip.start_time,
        heatmap_score: clip.engagement_score,
        badge_type:
          clip.engagement_score >= 8
            ? 'fire'
            : clip.engagement_score >= 6
              ? 'trending'
              : 'good',
        title_package: JSON.stringify(titles),
        start_time: clip.start_time,
        end_time: clip.end_time
      }
    );
  } catch {
    // Non-critical, continue even if save fails
  }

  return titles;
}

/**
 * Regenerate titles for a clip (creates a new title_regenerations entry).
 */
export async function regenerateClipTitles(
  transcript: string,
  clip: ClipSuggestion,
  clipId: string
): Promise<TitlePackage> {
  const result = await generateTitlePackage(transcript.slice(0, 3000), {
    startTime: clip.start_time,
    endTime: clip.end_time,
    heatmapScore: clip.engagement_score
  });

  let titles: TitlePackage;
  try {
    titles = JSON.parse(result.content);
  } catch {
    titles = {
      youtube_shorts: {
        title: clip.hook_text,
        description: clip.summary,
        hashtags: ['#sermon', '#faith']
      },
      instagram_reels: {
        caption: clip.summary,
        hashtags: ['#sermon', '#faith']
      },
      tiktok: { caption: clip.summary, hashtags: ['#sermon', '#faith'] },
      facebook: { title: clip.hook_text, description: clip.summary }
    };
  }

  // Save regeneration record
  try {
    const { databases } = await createAdminClient();

    // Count existing regenerations for this clip
    const existing = await databases.listDocuments(
      DATABASE_ID,
      COLLECTIONS.TITLE_REGENERATIONS,
      [Query.equal('clip_id', clipId)]
    );

    await databases.createDocument(
      DATABASE_ID,
      COLLECTIONS.TITLE_REGENERATIONS,
      ID.unique(),
      {
        clip_id: clipId,
        generation_number: existing.total + 1,
        package: JSON.stringify(titles)
      }
    );
  } catch {
    // Non-critical
  }

  return titles;
}
