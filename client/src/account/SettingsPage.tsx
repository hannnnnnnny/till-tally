import { t } from '../i18n';
import { LanguagePicker } from '../i18n/LanguagePicker';
import { useLanguage } from '../i18n';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import { PageHeader } from '../ui/PageLayout';
import { StatePanel } from '../ui/StatePanel';
import { fetchProfile, type AccountProfile } from './api';
import { DataSection } from './DataSection';
import { EmailSection, PasswordSection, ProfileSection, SessionsSection } from './sections';

type LoadState = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready' };

export function SettingsPage() {
  useLanguage();
  const { accessToken } = useAuth();
  const [profile, setProfile] = useState<AccountProfile | null>(null);
  const [load, setLoad] = useState<LoadState>({ status: 'loading' });
  // Read through a ref so a token refresh (e.g. after a password change) does not reload the page.
  const tokenRef = useRef(accessToken);
  tokenRef.current = accessToken;

  const loadProfile = useCallback(async () => {
    const token = tokenRef.current;
    if (!token) return;
    setLoad({ status: 'loading' });
    try {
      setProfile(await fetchProfile(token));
      setLoad({ status: 'ready' });
    } catch (error) {
      setLoad({
        status: 'error',
        message: error instanceof Error ? error.message : t('Unable to load'),
      });
    }
  }, []);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t('Account')}
        title={t('Account settings')}
        description={t('Your profile, sign-in email, password and devices.')}
      />
      <LanguagePicker />
      {load.status === 'loading' && (
        <StatePanel tone="loading" minHeight="sm" message={t('Loading your account...')} />
      )}
      {load.status === 'error' && (
        <StatePanel
          tone="error"
          minHeight="sm"
          message={t(load.message)}
          action={{ label: t('Try again'), onClick: () => void loadProfile() }}
        />
      )}
      {load.status === 'ready' && profile && (
        <div className="grid gap-6 xl:grid-cols-2 *:min-w-0">
          <ProfileSection profile={profile} onSaved={setProfile} />
          <EmailSection
            profile={profile}
            onRequested={(pendingEmail) => setProfile({ ...profile, pendingEmail })}
          />
          <PasswordSection email={profile.email} />
          <SessionsSection />
          <DataSection />
        </div>
      )}
    </div>
  );
}
