'use server';

import { generateText, DEFAULT_MODEL, FAST_MODEL } from '@/lib/groq/client';

/**
 * Test the Groq API connection by making a simple request.
 */
export async function testGroqConnection(): Promise<{
  success: boolean;
  model: string;
  message: string;
  latencyMs: number;
}> {
  const start = Date.now();

  try {
    const result = await generateText(
      'Say "GoodNews API connection successful!" in exactly those words.',
      {
        model: FAST_MODEL,
        temperature: 0,
        maxTokens: 50
      }
    );

    const latency = Date.now() - start;

    return {
      success: true,
      model: result.model,
      message: result.content.trim(),
      latencyMs: latency
    };
  } catch (error) {
    return {
      success: false,
      model: '',
      message: error instanceof Error ? error.message : 'Connection failed',
      latencyMs: Date.now() - start
    };
  }
}

/**
 * Get current configuration status.
 */
export async function getConfigStatus(): Promise<{
  groqConfigured: boolean;
  appwriteConfigured: boolean;
  defaultModel: string;
  fastModel: string;
}> {
  return {
    groqConfigured: !!process.env.GROQ_API_KEY,
    appwriteConfigured: !!process.env.APPWRITE_API_KEY,
    defaultModel: DEFAULT_MODEL,
    fastModel: FAST_MODEL
  };
}
