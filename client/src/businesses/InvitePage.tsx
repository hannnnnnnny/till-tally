import { t } from '../i18n';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthCard, authButtonClass, authLinkClass } from '../auth/AuthCard';
import { useAuth } from '../auth/AuthContext';
import { readLinkToken, stripLinkTokenFromAddressBar } from '../auth/linkToken';
import { clearPendingInvite, readPendingInvite, savePendingInvite } from '../auth/pendingInvite';
import { InlineNotice } from '../ui/StatePanel';
import { storeActiveBusinessId } from './BusinessContext';
import { acceptInvite, previewInvite, type InvitePreview } from './membersApi';

const UNAVAILABLE: Record<Exclude<InvitePreview['status'], 'valid'>, string> = {
  expired: 'This invitation has expired. Ask the person who invited you to send a new one.',
  revoked: 'This invitation was cancelled. Ask for a new one if you still need access.',
  accepted: 'This invitation has already been used.',
};

function useInviteToken(): string | null {
  const [token] = useState(() => readLinkToken(window.location.search) ?? readPendingInvite());
  useEffect(() => {
    stripLinkTokenFromAddressBar(window.location, window.history);
    if (token) savePendingInvite(token);
  }, [token]);
  return token;
}

export function InvitePage() {
  const token = useInviteToken();
  const { status, user, accessToken, signOut } = useAuth();
  const navigate = useNavigate();
  const [preview, setPreview] = useState<InvitePreview | null>(null);
  const [error, setError] = useState<string | null>(
    token ? null : t('This invitation link is incomplete.'),
  );
  const [accepting, setAccepting] = useState(false);

  useEffect(() => {
    if (!token) return;
    previewInvite(token)
      .then(setPreview)
      .catch((failure: unknown) =>
        setError(failure instanceof Error ? failure.message : t('Invalid invitation')),
      );
  }, [token]);

  async function accept() {
    if (!token || !accessToken) return;
    setAccepting(true);
    setError(null);
    try {
      const joined = await acceptInvite(accessToken, token);
      clearPendingInvite();
      storeActiveBusinessId(joined.businessId);
      navigate('/dashboard', { replace: true });
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : t('Could not accept the invitation'));
      setAccepting(false);
    }
  }

  const title = preview ? `${t('Join ')}${preview.businessName}` : t('Workspace invitation');

  return (
    <AuthCard title={title}>
      {!preview && !error && (
        <InlineNotice tone="loading">{t('Checking your invitation...')}</InlineNotice>
      )}
      {error && <InlineNotice tone="error">{error}</InlineNotice>}
      {preview && (
        <InviteDetails
          preview={preview}
          signedInEmail={status === 'authenticated' ? (user?.email ?? null) : null}
          accepting={accepting}
          onAccept={() => void accept()}
          onSignOut={() => void signOut()}
          onAuth={(mode) => navigate('/auth', { state: { mode, email: preview.email } })}
        />
      )}
    </AuthCard>
  );
}

type InviteDetailsProps = {
  preview: InvitePreview;
  signedInEmail: string | null;
  accepting: boolean;
  onAccept: () => void;
  onSignOut: () => void;
  onAuth: (mode: 'login' | 'register') => void;
};

function InviteDetails({ preview, signedInEmail, accepting, ...actions }: InviteDetailsProps) {
  if (preview.status !== 'valid') {
    return (
      <div className="space-y-4">
        <InlineNotice tone="warning">{t(UNAVAILABLE[preview.status])}</InlineNotice>
        <Link to="/dashboard" className={authLinkClass}>
          {t('Go to TillTally')}
        </Link>
      </div>
    );
  }

  const intro = (
    <p className="text-sm leading-6 text-slate-700">
      <strong>{preview.inviterName}</strong> {t('invited')} <strong>{preview.email}</strong>{' '}
      {t('to join')} <strong>{preview.businessName}</strong> {t('as')} {t(preview.roleLabel)}.
    </p>
  );

  if (!signedInEmail) {
    return (
      <div className="space-y-4">
        {intro}
        <button
          type="button"
          className={authButtonClass}
          onClick={() => actions.onAuth('register')}
        >
          {t('Create an account to join')}
        </button>
        <button
          type="button"
          onClick={() => actions.onAuth('login')}
          className="min-h-11 w-full rounded-md border border-slate-300 px-4 text-sm font-semibold text-slate-800 hover:bg-slate-50"
        >
          {t('I already have an account')}
        </button>
      </div>
    );
  }

  if (signedInEmail !== preview.email) {
    return (
      <div className="space-y-4">
        {intro}
        <InlineNotice tone="warning">
          {t('You are signed in as')} {signedInEmail}
          {t('. Sign out, then sign in or create an account with')} {preview.email}{' '}
          {t('to accept.')}
        </InlineNotice>
        <button type="button" className={authButtonClass} onClick={actions.onSignOut}>
          {t('Sign out')}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {intro}
      <button
        type="button"
        className={authButtonClass}
        disabled={accepting}
        onClick={actions.onAccept}
      >
        {accepting ? t('Joining...') : `${t('Join ')}${preview.businessName}`}
      </button>
    </div>
  );
}
