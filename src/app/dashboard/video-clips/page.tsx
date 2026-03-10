import PageContainer from '@/components/layout/page-container';
import VideoClipsClient from '@/features/video-clips/components/video-clips-client';

export const metadata = {
  title: 'Video Clips - GoodNews'
};

export default function VideoClipsPage() {
  return (
    <PageContainer
      pageTitle='Video Clips'
      pageDescription='Analyze sermon transcripts to find viral clip moments and generate platform-optimized titles.'
    >
      <VideoClipsClient />
    </PageContainer>
  );
}
