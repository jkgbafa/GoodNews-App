import PageContainer from '@/components/layout/page-container';
import GraphicsClient from '@/features/graphics/components/graphics-client';

export const metadata = {
  title: 'Graphics - GoodNews'
};

export default function GraphicsPage() {
  return (
    <PageContainer
      pageTitle='Graphics'
      pageDescription='Create branded quote cards and social media graphics from your extracted quotes.'
    >
      <GraphicsClient />
    </PageContainer>
  );
}
