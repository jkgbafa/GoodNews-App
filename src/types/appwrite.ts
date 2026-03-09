/**
 * TypeScript interfaces for Appwrite collections
 */

export interface Profile {
  $id: string;
  $createdAt: string;
  $updatedAt: string;
  user_id: string;
  role: 'admin' | 'creator';
  preferences: string; // JSON string
}

export interface ProcessedVideo {
  $id: string;
  $createdAt: string;
  $updatedAt: string;
  video_url: string;
  source: 'dhm' | 'flow' | 'custom';
  processed_by: string;
  clip_count: number;
  heatmap_available: boolean;
  title: string;
  processed_at: string;
}

export interface GenerationHistory {
  $id: string;
  $createdAt: string;
  $updatedAt: string;
  module: 'video_clips' | 'quotes' | 'graphics' | 'thumbnails';
  user_id: string;
  settings: string; // JSON string
  output_meta: string; // JSON string
  status: 'pending' | 'processing' | 'completed' | 'failed';
  clip_type: 'heatmap' | 'manual' | 'full';
  started_at: string;
  completed_at: string;
}

export interface ClipOutput {
  $id: string;
  $createdAt: string;
  $updatedAt: string;
  history_id: string;
  clip_url: string;
  duration: number;
  heatmap_score: number;
  badge_type: string;
  title_package: string; // JSON string with platform-specific titles
  start_time: number;
  end_time: number;
}

export interface QuoteGeneration {
  $id: string;
  $createdAt: string;
  $updatedAt: string;
  history_id: string;
  books_used: string; // JSON string
  quotes: string; // JSON string array of quotes
}

export interface TitleRegeneration {
  $id: string;
  $createdAt: string;
  $updatedAt: string;
  clip_id: string;
  generation_number: number;
  package: string; // JSON string
}

export interface Feedback {
  $id: string;
  $createdAt: string;
  $updatedAt: string;
  module: 'video_clips' | 'quotes' | 'graphics' | 'thumbnails' | 'general';
  type: 'bug' | 'feature' | 'improvement' | 'other';
  message: string;
  generation_id: string;
  status: 'new' | 'reviewed' | 'resolved';
  user_id: string;
}

export interface ErrorLog {
  $id: string;
  $createdAt: string;
  $updatedAt: string;
  module:
    | 'video_clips'
    | 'quotes'
    | 'graphics'
    | 'thumbnails'
    | 'auth'
    | 'system';
  error_code: string;
  error_message: string;
  context: string; // JSON string
  user_id: string;
}
