import { t } from '../i18n';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { InlineNotice } from '../ui/StatePanel';
import { AuthCard, authLinkClass } from './AuthCard';
import { useAuth } from './AuthContext';
import { readLinkToken, stripLinkTokenFromAddressBar } from './linkToken';

type LinkState = 'working' | 'done' | 'failed';

type LinkActionPageProps = {
  title: string;
  submit: (token: string) => Promise<string>;
  failureHint: string;
};

// Shared flow for one-time email links: read the token, strip it from the address bar,
// submit it exactly once, then show the outcome.
export function LinkActionPage({ title, submit, failureHint }: LinkActionPageProps) {
  const { status } = useAuth();
  const [token] = useState(() => readLinkToken(window.location.search));
  const [state, setState] = useState<LinkState>('working');
  const [message, setMessage] = useState('');
  const requested = useRef(false);

  useEffect(() => {
    stripLinkTokenFromAddressBar(window.location, window.history);
    if (requested.current) return;
    requested.current = true;
    if (!token) {
      setState('failed');
      setMessage(t('This link is incomplete. Open the latest email we sent you.'));
      return;
    }

    submit(token)
      .then((successMessage) => {
        setMessage(successMessage);
        setState('done');
      })
      .catch((error: unknown) => {
        setMessage(error instanceof Error ? error.message : t('Something went wrong'));
        setState('failed');
      });
  }, [submit, token]);

  const signedIn = status === 'authenticated';

  return (
    <AuthCard
      title={title}
      footer={
        <Link to={signedIn ? '/dashboard' : '/auth'} className={authLinkClass}>
          {signedIn ? t('Go to your dashboard') : t('Go to sign in')}
        </Link>
      }
    >
      {state === 'working' && (
        <InlineNotice tone="loading">{t('Checking your link...')}</InlineNotice>
      )}
      {state === 'done' && <InlineNotice tone="success">{message}</InlineNotice>}
      {state === 'failed' && (
        <InlineNotice tone="error">
          {message} {failureHint}
        </InlineNotice>
      )}
    </AuthCard>
  );
}
