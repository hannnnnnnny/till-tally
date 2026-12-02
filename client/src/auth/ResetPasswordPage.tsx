import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { InlineNotice } from '../ui/StatePanel';
import { resetPassword } from './api';
import { AuthCard, authButtonClass, authInputClass, authLinkClass } from './AuthCard';
import { readLinkToken, stripLinkTokenFromAddressBar } from './linkToken';

type ResetValues = { password: string; confirmPassword: string };

export function ResetPasswordPage() {
  const [token] = useState(() => readLinkToken(window.location.search));
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => stripLinkTokenFromAddressBar(window.location, window.history), []);
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<ResetValues>();

  async function onSubmit({ password }: ResetValues) {
    if (!token) return;
    setError(null);
    try {
      await resetPassword(token, password);
      setDone(true);
    } catch (resetError) {
      setError(resetError instanceof Error ? resetError.message : 'Something went wrong');
    }
  }

  const footer = (
    <Link to={done ? '/auth' : '/forgot-password'} className={authLinkClass}>
      {done ? 'Sign in with your new password' : 'Request a new link'}
    </Link>
  );

  return (
    <AuthCard title="Choose a new password" footer={footer}>
      {!token && (
        <InlineNotice tone="error">
          This reset link is incomplete or has expired. Request a new one below.
        </InlineNotice>
      )}
      {done && (
        <InlineNotice tone="success">
          Your password has been changed and you were signed out on every device.
        </InlineNotice>
      )}
      {token && !done && (
        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
          {error && <InlineNotice tone="error">{error}</InlineNotice>}
          <PasswordField
            id="password"
            label="New password"
            hint="At least 10 characters. A short phrase of unrelated words works well."
            error={errors.password?.message}
            inputProps={register('password', {
              required: 'Choose a new password',
              minLength: { value: 10, message: 'Use at least 10 characters' },
            })}
          />
          <PasswordField
            id="confirmPassword"
            label="Confirm new password"
            error={errors.confirmPassword?.message}
            inputProps={register('confirmPassword', {
              validate: (value) => value === getValues('password') || 'Passwords do not match',
            })}
          />
          <button type="submit" disabled={isSubmitting} className={authButtonClass}>
            {isSubmitting ? 'Saving...' : 'Save new password'}
          </button>
        </form>
      )}
    </AuthCard>
  );
}

type PasswordFieldProps = {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  inputProps: ReturnType<ReturnType<typeof useForm<ResetValues>>['register']>;
};

function PasswordField({ id, label, hint, error, inputProps }: PasswordFieldProps) {
  const describedBy = [hint ? `${id}-hint` : '', error ? `${id}-error` : ''].join(' ').trim();

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-slate-700">
        {label}
      </label>
      <input
        id={id}
        type="password"
        autoComplete="new-password"
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        className={authInputClass}
        {...inputProps}
      />
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-xs text-slate-600">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
