import { t } from '../i18n';
import { useCallback } from 'react';
import { confirmEmailChange } from '../account/api';
import { verifyEmail } from './api';
import { useAuth } from './AuthContext';
import { LinkActionPage } from './LinkActionPage';

export function VerifyEmailPage() {
  const { markEmailVerified } = useAuth();
  const submit = useCallback(
    async (token: string) => {
      await verifyEmail(token);
      markEmailVerified();
      return t('Thanks! Your email address is verified.');
    },
    [markEmailVerified],
  );

  return (
    <LinkActionPage
      title={t('Verify your email')}
      submit={submit}
      failureHint={t('You can send a new link from the banner after signing in.')}
    />
  );
}

export function ConfirmEmailChangePage() {
  const { updateUser } = useAuth();
  const submit = useCallback(
    async (token: string) => {
      const { email } = await confirmEmailChange(token);
      updateUser({ email, emailVerified: true });
      return `${t('Done! You now sign in with ')}${email}.`;
    },
    [updateUser],
  );

  return (
    <LinkActionPage
      title={t('Confirm your new email')}
      submit={submit}
      failureHint={t('You can request the change again from your account settings.')}
    />
  );
}
