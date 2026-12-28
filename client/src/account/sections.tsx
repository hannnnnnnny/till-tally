import { t } from '../i18n';
import { useState, type ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { SectionHeader, Surface } from '../ui/PageLayout';
import { InlineNotice } from '../ui/StatePanel';
import {
  changePassword,
  requestEmailChange,
  revokeAllSessions,
  updateProfileName,
  type AccountProfile,
} from './api';

const inputClass =
  'mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600';
const primaryButton =
  'min-h-10 rounded-md bg-slate-900 px-4 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400';

type Feedback = { tone: 'success' | 'error'; message: () => string } | null;

function toMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong';
}

type FieldProps = {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: (describedBy: string | undefined) => ReactNode;
};

function Field({ id, label, error, hint, children }: FieldProps) {
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ');
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-slate-700">
        {label}
      </label>
      {children(describedBy || undefined)}
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-xs text-slate-600">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm text-red-700">
          {t(error)}
        </p>
      )}
    </div>
  );
}

export function ProfileSection({
  profile,
  onSaved,
}: {
  profile: AccountProfile;
  onSaved: (profile: AccountProfile) => void;
}) {
  const { accessToken, updateUser } = useAuth();
  const [feedback, setFeedback] = useState<Feedback>(null);
  const { register, handleSubmit, formState } = useForm<{ name: string }>({
    defaultValues: { name: profile.name },
  });

  async function onSubmit({ name }: { name: string }) {
    if (!accessToken) return;
    try {
      const saved = await updateProfileName(accessToken, name.trim());
      onSaved(saved);
      updateUser({ name: saved.name });
      setFeedback({ tone: 'success', message: () => t('Your name was updated.') });
    } catch (error) {
      setFeedback({ tone: 'error', message: () => t(toMessage(error)) });
    }
  }

  return (
    <Surface>
      <SectionHeader eyebrow={t('Profile')} title={t('Your name')} />
      <form className="mt-5 space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
        {feedback && <InlineNotice tone={feedback.tone}>{feedback.message()}</InlineNotice>}
        <Field id="profile-name" label={t('Name')} error={formState.errors.name?.message}>
          {(describedBy) => (
            <input
              id="profile-name"
              autoComplete="name"
              aria-describedby={describedBy}
              aria-invalid={formState.errors.name ? true : undefined}
              className={inputClass}
              {...register('name', {
                validate: (value) => value.trim().length > 0 || 'Enter your name',
                maxLength: { value: 120, message: 'Use 120 characters or fewer' },
              })}
            />
          )}
        </Field>
        <button type="submit" disabled={formState.isSubmitting} className={primaryButton}>
          {formState.isSubmitting ? t('Saving...') : t('Save name')}
        </button>
      </form>
    </Surface>
  );
}

type EmailValues = { newEmail: string; currentPassword: string };

export function EmailSection({
  profile,
  onRequested,
}: {
  profile: AccountProfile;
  onRequested: (pendingEmail: string) => void;
}) {
  const { accessToken } = useAuth();
  const [feedback, setFeedback] = useState<Feedback>(null);
  const { register, handleSubmit, reset, formState } = useForm<EmailValues>();

  async function onSubmit(values: EmailValues) {
    if (!accessToken) return;
    try {
      const { pendingEmail } = await requestEmailChange(
        accessToken,
        values.newEmail.trim(),
        values.currentPassword,
      );
      onRequested(pendingEmail);
      reset();
      setFeedback({
        tone: 'success',
        message: () =>
          `${t('We sent a confirmation link to ')}${pendingEmail}${t('. Your current email keeps working until you confirm.')}`,
      });
    } catch (error) {
      setFeedback({ tone: 'error', message: () => t(toMessage(error)) });
    }
  }

  return (
    <Surface>
      <SectionHeader
        eyebrow={t('Sign-in email')}
        title={profile.email}
        description={profile.emailVerified ? t('Verified') : t('Not verified yet')}
      />
      {profile.pendingEmail && !feedback && (
        <InlineNotice tone="info" className="mt-4">
          {t('Waiting for you to confirm')} {profile.pendingEmail} {t('from the link we emailed.')}
        </InlineNotice>
      )}
      <form className="mt-5 space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
        {feedback && <InlineNotice tone={feedback.tone}>{feedback.message()}</InlineNotice>}
        <Field id="new-email" label={t('New email')} error={formState.errors.newEmail?.message}>
          {(describedBy) => (
            <input
              id="new-email"
              type="email"
              autoComplete="email"
              aria-describedby={describedBy}
              aria-invalid={formState.errors.newEmail ? true : undefined}
              className={inputClass}
              {...register('newEmail', {
                required: 'Enter the new email',
                pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' },
              })}
            />
          )}
        </Field>
        <Field
          id="email-current-password"
          label={t('Current password')}
          error={formState.errors.currentPassword?.message}
        >
          {(describedBy) => (
            <input
              id="email-current-password"
              type="password"
              autoComplete="current-password"
              aria-describedby={describedBy}
              aria-invalid={formState.errors.currentPassword ? true : undefined}
              className={inputClass}
              {...register('currentPassword', { required: 'Enter your current password' })}
            />
          )}
        </Field>
        <button type="submit" disabled={formState.isSubmitting} className={primaryButton}>
          {formState.isSubmitting ? t('Sending...') : t('Send confirmation link')}
        </button>
      </form>
    </Surface>
  );
}

type PasswordValues = { currentPassword: string; newPassword: string; confirmPassword: string };

export function PasswordSection({ email }: { email: string }) {
  const { accessToken, replaceAccessToken } = useAuth();
  const [feedback, setFeedback] = useState<Feedback>(null);
  const { register, handleSubmit, reset, getValues, formState } = useForm<PasswordValues>();
  const { errors } = formState;

  async function onSubmit(values: PasswordValues) {
    if (!accessToken) return;
    try {
      const session = await changePassword(accessToken, values.currentPassword, values.newPassword);
      replaceAccessToken(session.accessToken);
      reset();
      setFeedback({
        tone: 'success',
        message: () =>
          `${t('Password changed. Other devices were signed out and we emailed ')}${email}.`,
      });
    } catch (error) {
      setFeedback({ tone: 'error', message: () => t(toMessage(error)) });
    }
  }

  const passwordInput = (
    id: string,
    name: keyof PasswordValues,
    autoComplete: string,
    describedBy: string | undefined,
  ) => (
    <input
      id={id}
      type="password"
      autoComplete={autoComplete}
      aria-describedby={describedBy}
      aria-invalid={errors[name] ? true : undefined}
      className={inputClass}
      {...register(name, {
        required: 'This field is required',
        ...(name === 'newPassword'
          ? { minLength: { value: 10, message: 'Use at least 10 characters' } }
          : {}),
        ...(name === 'confirmPassword'
          ? {
              validate: (value: string) =>
                value === getValues('newPassword') || 'Passwords do not match',
            }
          : {}),
      })}
    />
  );

  return (
    <Surface>
      <SectionHeader eyebrow={t('Security')} title={t('Password')} />
      <form className="mt-5 space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
        {feedback && <InlineNotice tone={feedback.tone}>{feedback.message()}</InlineNotice>}
        <Field
          id="current-password"
          label={t('Current password')}
          error={errors.currentPassword?.message}
        >
          {(describedBy) =>
            passwordInput('current-password', 'currentPassword', 'current-password', describedBy)
          }
        </Field>
        <Field
          id="new-password"
          label={t('New password')}
          hint={t('At least 10 characters. A phrase of unrelated words works well.')}
          error={errors.newPassword?.message}
        >
          {(describedBy) =>
            passwordInput('new-password', 'newPassword', 'new-password', describedBy)
          }
        </Field>
        <Field
          id="confirm-password"
          label={t('Confirm new password')}
          error={errors.confirmPassword?.message}
        >
          {(describedBy) =>
            passwordInput('confirm-password', 'confirmPassword', 'new-password', describedBy)
          }
        </Field>
        <button type="submit" disabled={formState.isSubmitting} className={primaryButton}>
          {formState.isSubmitting ? t('Saving...') : t('Change password')}
        </button>
      </form>
    </Surface>
  );
}

export function SessionsSection() {
  const { accessToken, endLocalSession } = useAuth();
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function signOutEverywhere() {
    if (!accessToken) return;
    setBusy(true);
    try {
      await revokeAllSessions(accessToken);
      endLocalSession(t('You were signed out on every device.'));
      navigate('/auth', { replace: true });
    } catch (revokeError) {
      setError(toMessage(revokeError));
      setBusy(false);
    }
  }

  return (
    <Surface>
      <SectionHeader
        eyebrow={t('Devices')}
        title={t('Sign out everywhere')}
        description={t('Use this if you signed in on a shared computer or lost a device.')}
      />
      {error && (
        <InlineNotice tone="error" className="mt-4">
          {t(error)}
        </InlineNotice>
      )}
      {!confirming ? (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="mt-5 min-h-10 rounded-md border border-red-300 px-4 text-sm font-semibold text-red-700 hover:bg-red-50"
        >
          {t('Sign out of all devices')}
        </button>
      ) : (
        <div
          role="group"
          aria-label={t('Confirm signing out everywhere')}
          className="mt-5 space-y-3"
        >
          <p className="text-sm text-slate-700">
            {t('You will be signed out here too and need your password to sign back in.')}
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              autoFocus
              onClick={() => setConfirming(false)}
              className="min-h-10 rounded-md border border-slate-300 px-4 text-sm font-medium text-slate-700"
            >
              {t('Keep me signed in')}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => void signOutEverywhere()}
              className="min-h-10 rounded-md bg-red-700 px-4 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-60"
            >
              {busy ? t('Signing out...') : t('Sign out everywhere')}
            </button>
          </div>
        </div>
      )}
    </Surface>
  );
}
