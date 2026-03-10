import PageContainer from '@/components/layout/page-container';
import SettingsClient from '@/features/settings/components/settings-client';

export const metadata = {
  title: 'Settings - GoodNews'
};

export default function SettingsPage() {
  return (
    <PageContainer
      pageTitle='Settings'
      pageDescription='Configure API keys, model preferences, and module defaults.'
    >
      <SettingsClient />
    </PageContainer>
  );
}
