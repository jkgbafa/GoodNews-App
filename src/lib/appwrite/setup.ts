/**
 * Appwrite Setup Script
 * Run with: npm run setup:appwrite
 *
 * Creates all required databases, collections, and storage buckets
 * for the GoodNews application.
 */

import {
  Client,
  Databases,
  Storage,
  Permission,
  Role,
  IndexType
} from 'node-appwrite';
import {
  APPWRITE_ENDPOINT,
  APPWRITE_PROJECT,
  APPWRITE_API_KEY,
  DATABASE_ID,
  COLLECTIONS,
  BUCKETS
} from './constants';

const client = new Client()
  .setEndpoint(APPWRITE_ENDPOINT)
  .setProject(APPWRITE_PROJECT)
  .setKey(APPWRITE_API_KEY);

const databases = new Databases(client);
const storage = new Storage(client);

async function createDatabase() {
  try {
    await databases.create(DATABASE_ID, 'GoodNews DB');
    console.log('  Database created: goodnews_db');
  } catch (e: any) {
    if (e.code === 409) {
      console.log('  Database already exists: goodnews_db');
    } else {
      throw e;
    }
  }
}

async function createCollection(
  id: string,
  name: string,
  attributes: Array<{
    type: 'string' | 'integer' | 'float' | 'boolean' | 'datetime' | 'enum';
    key: string;
    size?: number;
    required?: boolean;
    default?: any;
    array?: boolean;
    elements?: string[];
  }>,
  indexes?: Array<{
    key: string;
    type: IndexType;
    attributes: string[];
    orders?: string[];
  }>
) {
  try {
    await databases.createCollection(
      DATABASE_ID,
      id,
      name,
      [Permission.read(Role.users()), Permission.create(Role.users())],
      true // Document-level security
    );
    console.log(`  Collection created: ${name}`);
  } catch (e: any) {
    if (e.code === 409) {
      console.log(`  Collection already exists: ${name}`);
      return; // Skip attribute creation if collection exists
    } else {
      throw e;
    }
  }

  // Create attributes
  for (const attr of attributes) {
    try {
      switch (attr.type) {
        case 'string':
          await databases.createStringAttribute(
            DATABASE_ID,
            id,
            attr.key,
            attr.size || 255,
            attr.required ?? false,
            attr.default,
            attr.array
          );
          break;
        case 'integer':
          await databases.createIntegerAttribute(
            DATABASE_ID,
            id,
            attr.key,
            attr.required ?? false,
            undefined,
            undefined,
            attr.default
          );
          break;
        case 'float':
          await databases.createFloatAttribute(
            DATABASE_ID,
            id,
            attr.key,
            attr.required ?? false,
            undefined,
            undefined,
            attr.default
          );
          break;
        case 'boolean':
          await databases.createBooleanAttribute(
            DATABASE_ID,
            id,
            attr.key,
            attr.required ?? false,
            attr.default
          );
          break;
        case 'datetime':
          await databases.createDatetimeAttribute(
            DATABASE_ID,
            id,
            attr.key,
            attr.required ?? false
          );
          break;
        case 'enum':
          await databases.createEnumAttribute(
            DATABASE_ID,
            id,
            attr.key,
            attr.elements || [],
            attr.required ?? false,
            attr.default
          );
          break;
      }
      console.log(`    Attribute: ${attr.key} (${attr.type})`);
    } catch (e: any) {
      if (e.code === 409) {
        console.log(`    Attribute exists: ${attr.key}`);
      } else {
        console.error(`    Error creating ${attr.key}:`, e.message);
      }
    }
  }

  // Wait for attributes to be ready before creating indexes
  if (indexes && indexes.length > 0) {
    console.log('    Waiting for attributes to be ready...');
    await new Promise((resolve) => setTimeout(resolve, 3000));

    for (const idx of indexes) {
      try {
        await databases.createIndex(
          DATABASE_ID,
          id,
          idx.key,
          idx.type,
          idx.attributes,
          idx.orders
        );
        console.log(`    Index: ${idx.key}`);
      } catch (e: any) {
        if (e.code === 409) {
          console.log(`    Index exists: ${idx.key}`);
        } else {
          console.error(`    Error creating index ${idx.key}:`, e.message);
        }
      }
    }
  }
}

async function createBucket(id: string, name: string, maxFileSize?: number) {
  try {
    await storage.createBucket(
      id,
      name,
      [Permission.read(Role.users()), Permission.create(Role.users())],
      false, // fileSecurity
      true, // enabled
      maxFileSize || 100 * 1024 * 1024 // 100MB default
    );
    console.log(`  Bucket created: ${name}`);
  } catch (e: any) {
    if (e.code === 409) {
      console.log(`  Bucket already exists: ${name}`);
    } else {
      throw e;
    }
  }
}

async function main() {
  console.log('\n=== GoodNews Appwrite Setup ===\n');
  console.log(`Endpoint: ${APPWRITE_ENDPOINT}`);
  console.log(`Project: ${APPWRITE_PROJECT}\n`);

  if (!APPWRITE_API_KEY) {
    console.error(
      'ERROR: APPWRITE_API_KEY is not set in environment variables'
    );
    process.exit(1);
  }

  // 1. Create Database
  console.log('Creating database...');
  await createDatabase();

  // 2. Create Collections
  console.log('\nCreating collections...');

  // Profiles
  await createCollection(
    COLLECTIONS.PROFILES,
    'Profiles',
    [
      { type: 'string', key: 'user_id', size: 50, required: true },
      {
        type: 'enum',
        key: 'role',
        elements: ['admin', 'creator'],
        required: true
      },
      { type: 'string', key: 'preferences', size: 5000 }
    ],
    [{ key: 'idx_user_id', type: IndexType.Unique, attributes: ['user_id'] }]
  );

  // Processed Videos
  await createCollection(
    COLLECTIONS.PROCESSED_VIDEOS,
    'Processed Videos',
    [
      { type: 'string', key: 'video_url', size: 500, required: true },
      {
        type: 'enum',
        key: 'source',
        elements: ['dhm', 'flow', 'custom'],
        required: true
      },
      { type: 'string', key: 'processed_by', size: 50 },
      { type: 'integer', key: 'clip_count' },
      { type: 'boolean', key: 'heatmap_available', default: false },
      { type: 'string', key: 'title', size: 500 },
      { type: 'datetime', key: 'processed_at' }
    ],
    [
      {
        key: 'idx_video_url',
        type: IndexType.Unique,
        attributes: ['video_url']
      },
      { key: 'idx_source', type: IndexType.Key, attributes: ['source'] }
    ]
  );

  // Generation History
  await createCollection(
    COLLECTIONS.GENERATION_HISTORY,
    'Generation History',
    [
      {
        type: 'enum',
        key: 'module',
        elements: ['video_clips', 'quotes', 'graphics', 'thumbnails'],
        required: true
      },
      { type: 'string', key: 'user_id', size: 50, required: true },
      { type: 'string', key: 'settings', size: 5000 },
      { type: 'string', key: 'output_meta', size: 5000 },
      {
        type: 'enum',
        key: 'status',
        elements: ['pending', 'processing', 'completed', 'failed'],
        required: true
      },
      {
        type: 'enum',
        key: 'clip_type',
        elements: ['heatmap', 'manual', 'full']
      },
      { type: 'datetime', key: 'started_at' },
      { type: 'datetime', key: 'completed_at' }
    ],
    [
      {
        key: 'idx_user_module',
        type: IndexType.Key,
        attributes: ['user_id', 'module']
      },
      { key: 'idx_status', type: IndexType.Key, attributes: ['status'] }
    ]
  );

  // Clip Outputs
  await createCollection(
    COLLECTIONS.CLIP_OUTPUTS,
    'Clip Outputs',
    [
      { type: 'string', key: 'history_id', size: 50, required: true },
      { type: 'string', key: 'clip_url', size: 500 },
      { type: 'float', key: 'duration' },
      { type: 'float', key: 'heatmap_score' },
      { type: 'string', key: 'badge_type', size: 50 },
      { type: 'string', key: 'title_package', size: 5000 },
      { type: 'float', key: 'start_time' },
      { type: 'float', key: 'end_time' }
    ],
    [{ key: 'idx_history_id', type: IndexType.Key, attributes: ['history_id'] }]
  );

  // Quote Generations
  await createCollection(
    COLLECTIONS.QUOTE_GENERATIONS,
    'Quote Generations',
    [
      { type: 'string', key: 'history_id', size: 50, required: true },
      { type: 'string', key: 'books_used', size: 2000 },
      { type: 'string', key: 'quotes', size: 50000 }
    ],
    [{ key: 'idx_history_id', type: IndexType.Key, attributes: ['history_id'] }]
  );

  // Title Regenerations
  await createCollection(
    COLLECTIONS.TITLE_REGENERATIONS,
    'Title Regenerations',
    [
      { type: 'string', key: 'clip_id', size: 50, required: true },
      { type: 'integer', key: 'generation_number', required: true },
      { type: 'string', key: 'package', size: 5000 }
    ],
    [{ key: 'idx_clip_id', type: IndexType.Key, attributes: ['clip_id'] }]
  );

  // Feedback
  await createCollection(COLLECTIONS.FEEDBACK, 'Feedback', [
    {
      type: 'enum',
      key: 'module',
      elements: ['video_clips', 'quotes', 'graphics', 'thumbnails', 'general'],
      required: true
    },
    {
      type: 'enum',
      key: 'type',
      elements: ['bug', 'feature', 'improvement', 'other'],
      required: true
    },
    { type: 'string', key: 'message', size: 5000, required: true },
    { type: 'string', key: 'generation_id', size: 50 },
    {
      type: 'enum',
      key: 'status',
      elements: ['new', 'reviewed', 'resolved'],
      default: 'new'
    },
    { type: 'string', key: 'user_id', size: 50 }
  ]);

  // Error Logs
  await createCollection(
    COLLECTIONS.ERROR_LOGS,
    'Error Logs',
    [
      {
        type: 'enum',
        key: 'module',
        elements: [
          'video_clips',
          'quotes',
          'graphics',
          'thumbnails',
          'auth',
          'system'
        ],
        required: true
      },
      { type: 'string', key: 'error_code', size: 50 },
      { type: 'string', key: 'error_message', size: 5000, required: true },
      { type: 'string', key: 'context', size: 10000 },
      { type: 'string', key: 'user_id', size: 50 }
    ],
    [{ key: 'idx_module', type: IndexType.Key, attributes: ['module'] }]
  );

  // 3. Create Storage Buckets
  console.log('\nCreating storage buckets...');

  // Note: Appwrite max file size limit is 30MB (30,000,000 bytes) by default
  // Can be increased by setting _APP_STORAGE_LIMIT in Appwrite env
  const MAX_FILE_SIZE = 30_000_000; // 30MB
  await createBucket(BUCKETS.BOOK_LIBRARY, 'Book Library', MAX_FILE_SIZE);
  await createBucket(BUCKETS.PHOTO_ARCHIVE, 'Photo Archive', MAX_FILE_SIZE);
  await createBucket(BUCKETS.CLIP_OUTPUTS, 'Clip Outputs', MAX_FILE_SIZE);
  await createBucket(BUCKETS.GRAPHIC_OUTPUTS, 'Graphic Outputs', MAX_FILE_SIZE);
  await createBucket(
    BUCKETS.THUMBNAIL_OUTPUTS,
    'Thumbnail Outputs',
    MAX_FILE_SIZE
  );
  await createBucket(BUCKETS.TEMP_UPLOADS, 'Temp Uploads', MAX_FILE_SIZE);

  console.log('\n=== Setup Complete! ===\n');
  console.log('Collections: 8');
  console.log('Buckets: 6');
  console.log('\nYou can verify in the Appwrite console at:');
  console.log(`${APPWRITE_ENDPOINT.replace('/v1', '')}\n`);
}

main().catch((error) => {
  console.error('Setup failed:', error);
  process.exit(1);
});
