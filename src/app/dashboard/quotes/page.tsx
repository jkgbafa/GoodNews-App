import PageContainer from '@/components/layout/page-container';
import QuotesClient from '@/features/quotes/components/quotes-client';

export const metadata = {
  title: 'Quotes - GoodNews'
};

export default function QuotesPage() {
  return (
    <PageContainer
      pageTitle='Quotes'
      pageDescription='Extract powerful, shareable quotes from ministry books using AI.'
    >
      <QuotesClient />
    </PageContainer>
  );
}
