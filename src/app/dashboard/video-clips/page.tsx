import PageContainer from '@/components/layout/page-container';
import { IconVideo } from '@tabler/icons-react';

export const metadata = {
  title: 'Video Clips - GoodNews'
};

export default function VideoClipsPage() {
  return (
    <PageContainer
      pageTitle='Video Clips'
      pageDescription='Extract viral clips from long-form videos using heatmap-based engagement detection.'
    >
      <div className='flex flex-1 flex-col items-center justify-center gap-4 py-20'>
        <div className='flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-500/10'>
          <IconVideo className='h-8 w-8 text-cyan-400' />
        </div>
        <h3 className='text-lg font-medium text-zinc-200'>
          Video Clip Generator
        </h3>
        <p className='max-w-md text-center text-sm text-zinc-500'>
          Paste a YouTube URL to automatically detect the most engaging moments
          using heatmap data, extract clips with smart boundaries, and generate
          platform-optimized titles.
        </p>
        <div className='mt-2 rounded-full border border-cyan-500/20 bg-cyan-500/5 px-4 py-1.5 text-xs font-medium text-cyan-400'>
          Coming in Phase 2
        </div>
      </div>
    </PageContainer>
  );
}
