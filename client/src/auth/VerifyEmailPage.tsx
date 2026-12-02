import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { InlineNotice } from '../ui/StatePanel';
import { verifyEmail } from './api';
import { AuthCard, authLinkClass } from './AuthCard';
import { useAuth } from './AuthContext';
import { readLinkToken, stripLinkTokenFromAddressBar } from './linkToken';

type VerifyState = 'verifying' | 'verified' | 'failed';

export function VerifyEmailPage() {
  const { status, markEmailVerified } = useAuth();
  const [token] = useState(() => readLinkToken(window.location.search));
  const [state, setState] = useState<VerifyState>('verifying');
  const [message, setMessage] = useState('');
  // Links are single-use, so the request must never be sent twice (e.g. StrictMode effects).
  const requested = useRef(false);

  useEffect(() => {
    stripLinkTokenFromAddressBar(window.location, window.history);
    if (requested.current) return;
    requested.current = true;
    if (!token) {
      setState('failed');
      setMessage('This verification link is incomplete. Open the latest email we sent you.');
      return;
    }

    verifyEmail(token)
      .then(() => {
        markEmailVerified();
        setState('verified');
      })
      .catch((error: unknown) => {
        setState('failed');
        setMessage(error instanceof Error ? error.message : 'Verification failed');
      });
  }, [markEmailVerified, token]);

  const continuePath = status === 'authenticated' ? '/dashboard' : '/auth';

  return (
    <AuthCard
      title="Verify your email"
      footer={
        <Link to={continuePath} className={authLinkClass}>
          {status === 'authenticated' ? 'Go to your dashboard' : 'Go to sign in'}
        </Link>
      }
    >
      {state === 'verifying' && <InlineNotice tone="loading">Checking your link...</InlineNotice>}
      {state === 'verified' && (
        <InlineNotice tone="success">Thanks! Your email address is verified.</InlineNotice>
      )}
      {state === 'failed' && (
        <InlineNotice tone="error">
          {message} You can send a new link from the banner after signing in.
        </InlineNotice>
      )}
    </AuthCard>
  );
}
