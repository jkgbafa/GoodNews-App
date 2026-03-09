// Appwrite Configuration Constants

export const APPWRITE_ENDPOINT =
  process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT || 'http://93.188.167.120/v1';
export const APPWRITE_PROJECT =
  process.env.NEXT_PUBLIC_APPWRITE_PROJECT || 'goodnews';
export const APPWRITE_API_KEY = process.env.APPWRITE_API_KEY || '';

// Session cookie name
export const SESSION_COOKIE = 'goodnews-session';

// Database
export const DATABASE_ID = 'goodnews_db';

// Collections
export const COLLECTIONS = {
  PROFILES: 'profiles',
  PROCESSED_VIDEOS: 'processed_videos',
  GENERATION_HISTORY: 'generation_history',
  CLIP_OUTPUTS: 'clip_outputs',
  QUOTE_GENERATIONS: 'quote_generations',
  TITLE_REGENERATIONS: 'title_regenerations',
  FEEDBACK: 'feedback',
  ERROR_LOGS: 'error_logs'
} as const;

// Storage Buckets
export const BUCKETS = {
  BOOK_LIBRARY: 'book_library',
  PHOTO_ARCHIVE: 'photo_archive',
  CLIP_OUTPUTS: 'clip_outputs',
  GRAPHIC_OUTPUTS: 'graphic_outputs',
  THUMBNAIL_OUTPUTS: 'thumbnail_outputs',
  TEMP_UPLOADS: 'temp_uploads'
} as const;
