import { SignInForm } from '@/features/auth/components/sign-in-form';

export const metadata = {
  title: 'Sign In - GoodNews'
};

export default function SignInPage() {
  return (
    <div className='flex min-h-screen items-center justify-center bg-[#09090b] px-4'>
      <div className='w-full max-w-sm space-y-6'>
        {/* Logo / Branding */}
        <div className='space-y-2 text-center'>
          <div className='mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-500/10'>
            <svg
              className='h-7 w-7 text-cyan-400'
              viewBox='0 0 24 24'
              fill='none'
              stroke='currentColor'
              strokeWidth='2'
              strokeLinecap='round'
              strokeLinejoin='round'
            >
              <path d='M12 2L2 7l10 5 10-5-10-5z' />
              <path d='M2 17l10 5 10-5' />
              <path d='M2 12l10 5 10-5' />
            </svg>
          </div>
          <h1 className='text-2xl font-semibold tracking-tight text-zinc-100'>
            GoodNews
          </h1>
          <p className='text-sm text-zinc-500'>
            Ministry Content Automation Platform
          </p>
        </div>

        {/* Sign In Card */}
        <div className='rounded-lg border border-zinc-800 bg-zinc-900/50 p-6'>
          <SignInForm />
        </div>
      </div>
    </div>
  );
}
