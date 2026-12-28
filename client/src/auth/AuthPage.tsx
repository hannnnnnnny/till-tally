import { t } from '../i18n';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation } from 'react-router-dom';
import { getDemoInfo } from '../config/demoInfo';
import { runtimeConfig } from '../config/runtime';
import { InlineNotice } from '../ui/StatePanel';
import { useAuth } from './AuthContext';
import { type AuthFormValues, type AuthMode } from './types';

export function AuthPage() {
  const { signIn, authNotice: notice } = useAuth();
  // Arriving from an invitation pre-selects the mode and the invited email.
  const prefill = (useLocation().state ?? {}) as { mode?: AuthMode; email?: string };
  const [mode, setMode] = useState<AuthMode>(prefill.mode === 'register' ? 'register' : 'login');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const demoInfo = runtimeConfig.isDemo ? getDemoInfo() : null;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AuthFormValues>({
    defaultValues: demoInfo
      ? { email: demoInfo.credentials.email, password: demoInfo.credentials.password }
      : { email: typeof prefill.email === 'string' ? prefill.email : '', password: '' },
  });

  function handleModeChange(nextMode: AuthMode) {
    setMode(nextMode);
    setSubmitError(null);
    reset();
  }

  async function onSubmit(values: AuthFormValues) {
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      await signIn(mode, values);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : t('Something went wrong'));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <section className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-bold text-slate-900">TillTally</h1>
          <p className="mt-2 text-sm text-slate-600">
            {mode === 'login' ? t('Sign in to your dashboard') : t('Create your account')}
          </p>
          {demoInfo ? (
            <p className="mt-2 rounded-md bg-blue-50 px-3 py-2 text-xs leading-5 text-blue-900">
              {t('Demo workspace credentials are pre-filled — just press Sign in.')}
            </p>
          ) : null}
        </div>

        <div className="mb-6 grid grid-cols-2 rounded-md bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => handleModeChange('login')}
            className={`rounded px-3 py-2 text-sm font-medium ${
              mode === 'login' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            {t('Login')}
          </button>

          <button
            type="button"
            onClick={() => handleModeChange('register')}
            className={`rounded px-3 py-2 text-sm font-medium ${
              mode === 'register' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            {t('Register')}
          </button>
        </div>

        {notice && !submitError && (
          <InlineNotice tone="success" className="mb-4">
            {notice}
          </InlineNotice>
        )}

        {submitError && (
          <InlineNotice tone="error" className="mb-4">
            {t(submitError)}
          </InlineNotice>
        )}

        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          {mode === 'register' && (
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-slate-700">
                {t('Name')}
              </label>
              <input
                id="name"
                type="text"
                autoComplete="name"
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                {...register('name', {
                  required: mode === 'register' ? t('Name is required') : false,
                  maxLength: {
                    value: 120,
                    message: t('Name must be 120 characters or less'),
                  },
                })}
              />
              {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>}
            </div>
          )}

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-700">
              {t('Email')}
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              {...register('email', {
                required: t('Email is required'),
                pattern: {
                  value: /^\S+@\S+\.\S+$/,
                  message: t('Enter a valid email'),
                },
              })}
            />
            {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>}
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-slate-700">
              {t('Password')}
            </label>
            <input
              id="password"
              type="password"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              {...register('password', {
                required: t('Password is required'),
                minLength:
                  mode === 'register'
                    ? {
                        value: 10,
                        message: t('Use at least 10 characters. A short phrase works well.'),
                      }
                    : undefined,
              })}
            />
            {errors.password && (
              <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>
            )}
            {mode === 'login' && !demoInfo && (
              <p className="mt-2 text-right text-sm">
                <Link
                  to="/forgot-password"
                  className="font-medium text-blue-700 underline-offset-2 hover:underline"
                >
                  {t('Forgot your password?')}
                </Link>
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            {isSubmitting
              ? mode === 'login'
                ? t('Signing in...')
                : t('Creating account...')
              : mode === 'login'
                ? t('Sign in')
                : t('Create account')}
          </button>
        </form>

        {mode === 'register' && (
          <p className="mt-4 text-center text-xs leading-5 text-slate-600">
            {t('By creating an account you agree to the')}{' '}
            <Link
              to="/terms"
              className="font-medium text-blue-700 underline-offset-2 hover:underline"
            >
              {t('Terms of service')}
            </Link>{' '}
            {t('and')}{' '}
            <Link
              to="/privacy"
              className="font-medium text-blue-700 underline-offset-2 hover:underline"
            >
              {t('Privacy policy')}
            </Link>
            .
          </p>
        )}
      </section>
    </main>
  );
}
