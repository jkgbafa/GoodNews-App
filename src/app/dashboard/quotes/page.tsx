import PageContainer from '@/components/layout/page-container';
import { IconQuote } from '@tabler/icons-react';

export const metadata = {
  title: 'Quotes - GoodNews'
};

export default function QuotesPage() {
  return (
    <PageContainer
      pageTitle='Quotes'
      pageDescription='Generate shareable quotes from ministry books with AI-powered extraction.'
    >
      <div className='flex flex-1 flex-col items-center justify-center gap-4 py-20'>
        <div className='flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-500/10'>
          <IconQuote className='h-8 w-8 text-cyan-400' />
        </div>
        <h3 className='text-lg font-medium text-zinc-200'>Quote Generator</h3>
        <p className='max-w-md text-center text-sm text-zinc-500'>
          Select from the ministry book library to extract powerful,
          share-worthy quotes. AI analyzes context and impact to surface the
          most compelling passages.
        </p>
        <div className='mt-2 rounded-full border border-cyan-500/20 bg-cyan-500/5 px-4 py-1.5 text-xs font-medium text-cyan-400'>
          Coming in Phase 2
        </div>
      </div>
    </PageContainer>
  );
}
