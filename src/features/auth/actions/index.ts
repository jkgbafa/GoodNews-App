'use server';

import { createAdminClient, createSessionClient } from '@/lib/appwrite/server';
import {
  APPWRITE_ENDPOINT,
  APPWRITE_PROJECT,
  SESSION_COOKIE
} from '@/lib/appwrite/constants';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

/**
 * Sign in with email and password.
 * Creates an Appwrite session and stores it in an httpOnly cookie.
 */
export async function signInWithEmail(formData: FormData) {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  if (!email || !password) {
    return { error: 'Email and password are required' };
  }

  try {
    const { account } = await createAdminClient();

    const session = await account.createEmailPasswordSession(email, password);

    const cookieStore = await cookies();
    cookieStore.set(SESSION_COOKIE, session.secret, {
      path: '/',
      httpOnly: true,
      sameSite: 'strict',
      secure: false, // Set to true when using HTTPS/domain
      maxAge: 60 * 60 * 24 * 30 // 30 days
    });

    return { success: true };
  } catch (error: any) {
    console.error('Sign in error:', error);
    if (error?.code === 401) {
      return { error: 'Invalid email or password' };
    }
    return { error: 'Something went wrong. Please try again.' };
  }
}

/**
 * Sign out the current user.
 * Deletes the Appwrite session and removes the cookie.
 */
export async function signOut() {
  try {
    const { account } = await createSessionClient();
    await account.deleteSession('current');
  } catch {
    // Session may already be invalid
  }

  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);

  redirect('/auth/sign-in');
}
