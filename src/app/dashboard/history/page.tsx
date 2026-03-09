import PageContainer from '@/components/layout/page-container';
import { IconHistory } from '@tabler/icons-react';

export const metadata = {
  title: 'History - GoodNews'
};

export default function HistoryPage() {
  return (
    <PageContainer
      pageTitle='History'
      pageDescription='View all past generations across modules with filtering and search.'
    >
      <div className='flex flex-1 flex-col items-center justify-center gap-4 py-20'>
        <div className='flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-500/10'>
          <IconHistory className='h-8 w-8 text-cyan-400' />
        </div>
        <h3 className='text-lg font-medium text-zinc-200'>
          Generation History
        </h3>
        <p className='max-w-md text-center text-sm text-zinc-500'>
          Track all content generations across every module. Filter by date,
          type, or status. Re-run previous configurations or download past
          outputs.
        </p>
        <div className='mt-2 rounded-full border border-cyan-500/20 bg-cyan-500/5 px-4 py-1.5 text-xs font-medium text-cyan-400'>
          Coming in Phase 2
        </div>
      </div>
    </PageContainer>
  );
}
