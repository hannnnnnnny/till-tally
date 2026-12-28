import { t } from '../i18n';
import { useState } from 'react';
import { resendVerificationEmail } from '../auth/api';
import { useAuth } from '../auth/AuthContext';

type ResendState = 'idle' | 'sending' | 'sent' | 'error';

export function EmailVerificationBanner() {
  const { user, accessToken } = useAuth();
  const [state, setState] = useState<ResendState>('idle');
  const [error, setError] = useState('');

  if (!user || user.emailVerified !== false) return null;

  async function resend() {
    if (!accessToken) return;
    setState('sending');
    try {
      await resendVerificationEmail(accessToken);
      setState('sent');
    } catch (resendError) {
      setError(resendError instanceof Error ? resendError.message : t('Could not send the email'));
      setState('error');
    }
  }

  return (
    <div className="border-b border-amber-200 bg-amber-50 px-4 py-3 sm:px-6 lg:px-8">
      <div
        role="status"
        className="mx-auto flex max-w-[1536px] flex-col gap-2 text-sm text-amber-900 sm:flex-row sm:items-center sm:justify-between"
      >
        <p>
          {state === 'sent'
            ? `${t('We sent a new verification link to ')}${user.email}.`
            : `${t('Please verify ')}${user.email}${t(' using the link we emailed you. Some features, such as inviting teammates, need a verified email.')}`}
          {state === 'error' && <span className="mt-1 block font-medium">{error}</span>}
        </p>
        {state !== 'sent' && (
          <button
            type="button"
            onClick={() => void resend()}
            disabled={state === 'sending'}
            className="min-h-10 shrink-0 rounded-md border border-amber-300 bg-white px-3 font-medium text-amber-900 hover:bg-amber-100 disabled:opacity-60"
          >
            {state === 'sending' ? t('Sending...') : t('Resend email')}
          </button>
        )}
      </div>
    </div>
  );
}
