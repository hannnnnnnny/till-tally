import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { InlineNotice } from '../ui/StatePanel';
import { requestPasswordReset } from './api';
import { AuthCard, authButtonClass, authInputClass, authLinkClass } from './AuthCard';

type ForgotValues = { email: string };

export function ForgotPasswordPage() {
  const [sentMessage, setSentMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotValues>();

  async function onSubmit({ email }: ForgotValues) {
    setError(null);
    try {
      setSentMessage((await requestPasswordReset(email.trim())).message);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Something went wrong');
    }
  }

  return (
    <AuthCard
      title="Reset your password"
      subtitle="Enter the email you use for TillTally and we will send you a link to choose a new password."
      footer={
        <Link to="/auth" className={authLinkClass}>
          Back to sign in
        </Link>
      }
    >
      {sentMessage ? (
        <InlineNotice tone="success">
          {sentMessage} The link expires in 1 hour. Check your spam folder if it does not arrive.
        </InlineNotice>
      ) : (
        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
          {error && <InlineNotice tone="error">{error}</InlineNotice>}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-700">
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              aria-invalid={errors.email ? true : undefined}
              aria-describedby={errors.email ? 'email-error' : undefined}
              className={authInputClass}
              {...register('email', {
                required: 'Enter your email',
                pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' },
              })}
            />
            {errors.email && (
              <p id="email-error" className="mt-1 text-sm text-red-700">
                {errors.email.message}
              </p>
            )}
          </div>
          <button type="submit" disabled={isSubmitting} className={authButtonClass}>
            {isSubmitting ? 'Sending...' : 'Send reset link'}
          </button>
        </form>
      )}
    </AuthCard>
  );
}
