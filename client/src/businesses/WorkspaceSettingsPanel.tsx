import { t } from '../i18n';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../auth/AuthContext';
import { WORKSPACE_CURRENCIES, WORKSPACE_TIMEZONES } from '../lib/timezones';
import { SectionHeader, Surface } from '../ui/PageLayout';
import { InlineNotice } from '../ui/StatePanel';
import { updateWorkspaceSettings, type WorkspaceSettings } from './api';
import { useBusinesses } from './BusinessContext';
import { can } from './permissions';

const fieldClass =
  'mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600';

type Feedback = { tone: 'success' | 'error'; message: string } | null;

export function WorkspaceSettingsPanel() {
  const { accessToken } = useAuth();
  const { activeBusiness, reloadBusinesses } = useBusinesses();
  const [feedback, setFeedback] = useState<Feedback>(null);
  const { register, handleSubmit, reset, formState } = useForm<WorkspaceSettings>();

  // Reset only when switching workspace: a reload after saving must keep the success message.
  useEffect(() => {
    if (!activeBusiness) return;
    reset({
      name: activeBusiness.name,
      industry: activeBusiness.industry ?? '',
      city: activeBusiness.city ?? '',
      currency: activeBusiness.currency ?? 'NZD',
      timezone: activeBusiness.timezone ?? 'Pacific/Auckland',
    });
    setFeedback(null);
  }, [activeBusiness?.id, reset]);

  if (!activeBusiness || !accessToken || !can(activeBusiness.role, 'members.manage')) return null;
  const businessId = activeBusiness.id;

  async function onSubmit(values: WorkspaceSettings) {
    if (!accessToken) return;
    try {
      await updateWorkspaceSettings(accessToken, businessId, values);
      await reloadBusinesses();
      setFeedback({ tone: 'success', message: t('Workspace settings saved.') });
    } catch (error) {
      setFeedback({
        tone: 'error',
        message: error instanceof Error ? error.message : t('Could not save'),
      });
    }
  }

  return (
    <Surface>
      <SectionHeader
        eyebrow={t('Settings')}
        title={t('Workspace details')}
        description={t(
          'Money is shown in this currency, and dates like “yesterday” follow this time zone.',
        )}
      />
      <form className="mt-5 grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit(onSubmit)} noValidate>
        {feedback && (
          <InlineNotice tone={feedback.tone} className="sm:col-span-2">
            {feedback.message}
          </InlineNotice>
        )}
        <label className="block text-sm font-medium text-slate-700 sm:col-span-2">
          {t('Workspace name')}
          <input className={fieldClass} {...register('name', { required: true, maxLength: 160 })} />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          {t('Industry')}
          <input className={fieldClass} {...register('industry', { maxLength: 80 })} />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          {t('City')}
          <input className={fieldClass} {...register('city', { maxLength: 80 })} />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          {t('Currency')}
          <select className={fieldClass} {...register('currency')}>
            {WORKSPACE_CURRENCIES.map((currency) => (
              <option key={currency.value} value={currency.value}>
                {t(currency.label)}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-medium text-slate-700">
          {t('Time zone')}
          <select className={fieldClass} {...register('timezone')}>
            {WORKSPACE_TIMEZONES.map((zone) => (
              <option key={zone.value} value={zone.value}>
                {t(zone.label)}
              </option>
            ))}
          </select>
        </label>
        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={formState.isSubmitting}
            className="min-h-10 rounded-md bg-slate-900 px-4 text-sm font-semibold text-white hover:bg-slate-800 disabled:bg-slate-400"
          >
            {formState.isSubmitting ? t('Saving...') : t('Save settings')}
          </button>
        </div>
      </form>
    </Surface>
  );
}
