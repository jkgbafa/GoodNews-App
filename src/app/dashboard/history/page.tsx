import PageContainer from '@/components/layout/page-container';
import HistoryClient from '@/features/history/components/history-client';

export const metadata = {
  title: 'History - GoodNews'
};

export default function HistoryPage() {
  return (
    <PageContainer
      pageTitle='History'
      pageDescription='View all past generations across modules with filtering and search.'
    >
      <HistoryClient />
    </PageContainer>
  );
}
