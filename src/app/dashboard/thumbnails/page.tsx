import PageContainer from '@/components/layout/page-container';
import { IconPhoto } from '@tabler/icons-react';

export const metadata = {
  title: 'Thumbnails - GoodNews'
};

export default function ThumbnailsPage() {
  return (
    <PageContainer
      pageTitle='Thumbnails'
      pageDescription='Generate YouTube thumbnails with face detection, style presets, and brand consistency.'
    >
      <div className='flex flex-1 flex-col items-center justify-center gap-4 py-20'>
        <div className='flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-500/10'>
          <IconPhoto className='h-8 w-8 text-cyan-400' />
        </div>
        <h3 className='text-lg font-medium text-zinc-200'>
          Thumbnail Generator
        </h3>
        <p className='max-w-md text-center text-sm text-zinc-500'>
          Create eye-catching thumbnails with style presets that match each
          video series. Face detection ensures optimal framing, and brand
          presets keep everything consistent.
        </p>
        <div className='mt-2 rounded-full border border-cyan-500/20 bg-cyan-500/5 px-4 py-1.5 text-xs font-medium text-cyan-400'>
          Coming in Phase 3
        </div>
      </div>
    </PageContainer>
  );
}
