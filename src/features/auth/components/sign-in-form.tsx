'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { signInWithEmail } from '@/features/auth/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { IconLoader2 } from '@tabler/icons-react';

export function SignInForm() {
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(formData: FormData) {
    setIsLoading(true);
    setError(null);

    const result = await signInWithEmail(formData);

    if (result?.error) {
      setError(result.error);
      setIsLoading(false);
    } else if (result?.success) {
      router.push('/dashboard');
    }
  }

  return (
    <form action={handleSubmit} className='space-y-4'>
      <div className='space-y-2'>
        <Label htmlFor='email' className='text-sm font-medium text-zinc-300'>
          Email
        </Label>
        <Input
          id='email'
          name='email'
          type='email'
          placeholder='you@example.com'
          required
          autoComplete='email'
          className='border-zinc-700 bg-zinc-800/50 text-zinc-100 placeholder:text-zinc-500 focus:border-cyan-500 focus:ring-cyan-500/20'
        />
      </div>

      <div className='space-y-2'>
        <Label htmlFor='password' className='text-sm font-medium text-zinc-300'>
          Password
        </Label>
        <Input
          id='password'
          name='password'
          type='password'
          placeholder='Enter your password'
          required
          autoComplete='current-password'
          className='border-zinc-700 bg-zinc-800/50 text-zinc-100 placeholder:text-zinc-500 focus:border-cyan-500 focus:ring-cyan-500/20'
        />
      </div>

      {error && (
        <div className='rounded-md border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-400'>
          {error}
        </div>
      )}

      <Button
        type='submit'
        disabled={isLoading}
        className='w-full bg-cyan-600 text-white hover:bg-cyan-500 disabled:opacity-50'
      >
        {isLoading ? (
          <>
            <IconLoader2 className='mr-2 h-4 w-4 animate-spin' />
            Signing in...
          </>
        ) : (
          'Sign in'
        )}
      </Button>

      <p className='text-center text-xs text-zinc-500'>
        Invite-only access. Contact your admin for an account.
      </p>
    </form>
  );
}
