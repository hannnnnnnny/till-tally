import { t } from '../i18n';
import { CheckCircle2, Circle, X } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { fetchOnboarding, loadSampleData, type OnboardingProgress } from '../businesses/api';
import { useBusinesses } from '../businesses/BusinessContext';
import { InlineNotice } from '../ui/StatePanel';

const DISMISS_KEY = 'till-tally.onboarding-dismissed';

function isDismissed(businessId: string): boolean {
  try {
    return window.localStorage.getItem(`${DISMISS_KEY}.${businessId}`) === '1';
  } catch {
    return false;
  }
}

function dismiss(businessId: string): void {
  try {
    window.localStorage.setItem(`${DISMISS_KEY}.${businessId}`, '1');
  } catch {
    // Without storage the checklist simply reappears next visit.
  }
}

const linkClass = 'font-medium text-blue-700 underline-offset-2 hover:underline';

function Step({ done, title, children }: { done: boolean; title: string; children?: ReactNode }) {
  const Icon = done ? CheckCircle2 : Circle;
  return (
    <li className="flex gap-3">
      <Icon
        aria-hidden="true"
        className={`mt-0.5 h-5 w-5 shrink-0 ${done ? 'text-emerald-600' : 'text-slate-500'}`}
      />
      <div className="min-w-0 text-sm">
        <p className={`font-semibold ${done ? 'text-slate-600 line-through' : 'text-slate-900'}`}>
          {title}
          <span className="sr-only">{done ? ' (done)' : t(' (to do)')}</span>
        </p>
        {!done && children && <div className="mt-1 text-slate-700">{children}</div>}
      </div>
    </li>
  );
}

export function OnboardingChecklist({ onDataAdded }: { onDataAdded: () => void }) {
  const { accessToken } = useAuth();
  const { activeBusinessId } = useBusinesses();
  const [progress, setProgress] = useState<OnboardingProgress | null>(null);
  const [hidden, setHidden] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!accessToken || !activeBusinessId) return;
    setHidden(isDismissed(activeBusinessId));
    // The checklist is optional guidance, so a failed request simply hides it.
    fetchOnboarding(accessToken, activeBusinessId).then(setProgress, () => setProgress(null));
  }, [accessToken, activeBusinessId]);

  if (!progress || !activeBusinessId || hidden) return null;
  const complete =
    progress.emailVerified && progress.hasData && (progress.hasTeam || !progress.canInvite);
  if (complete) return null;

  async function addSampleData() {
    if (!accessToken || !activeBusinessId) return;
    setLoading(true);
    setError(null);
    try {
      await loadSampleData(accessToken, activeBusinessId);
      setProgress((current) => (current ? { ...current, hasData: true } : current));
      onDataAdded();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : t('Could not add sample data'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <section
      aria-labelledby="onboarding-title"
      className="rounded-lg border border-blue-200 bg-blue-50/60 p-4 sm:p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 id="onboarding-title" className="text-base font-bold text-slate-950">
            {t('Get started with TillTally')}
          </h2>
          <p className="mt-1 text-sm text-slate-700">
            {t('A few steps to turn your sales exports into decisions.')}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            dismiss(activeBusinessId);
            setHidden(true);
          }}
          className="rounded-md p-2 text-slate-600 hover:bg-white"
          aria-label={t('Hide getting started checklist')}
        >
          <X aria-hidden="true" className="h-4 w-4" />
        </button>
      </div>
      {error && (
        <InlineNotice tone="error" className="mt-3">
          {error}
        </InlineNotice>
      )}
      <ol className="mt-4 space-y-3">
        <Step done={progress.emailVerified} title={t('Verify your email')}>
          {t('Open the link we emailed you. You can resend it from the banner above.')}
        </Step>
        <Step done={progress.hasData} title={t('Add your sales and products')}>
          {progress.canImport ? (
            <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <Link to="/imports" className={linkClass}>
                {t('Import a CSV export')}
              </Link>
              <span aria-hidden="true">{t('or')}</span>
              <button
                type="button"
                disabled={loading}
                onClick={() => void addSampleData()}
                className={linkClass}
              >
                {loading ? t('Adding sample data...') : t('explore with sample data')}
              </button>
            </span>
          ) : (
            t('Ask an admin or the owner to import data.')
          )}
        </Step>
        {progress.canInvite && (
          <Step done={progress.hasTeam} title={t('Invite your team')}>
            <Link to="/workspace" className={linkClass}>
              {t('Invite a teammate')}
            </Link>{' '}
            {t('to share the dashboards.')}
          </Step>
        )}
      </ol>
    </section>
  );
}
