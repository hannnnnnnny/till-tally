import { t } from '../i18n';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../auth/AuthContext';
import { InlineNotice } from '../ui/StatePanel';
import { getActionClassName } from '../ui/layout';
import { connectShopify, ShopifyRequestError, type ShopifyConnectionState } from './shopifyApi';

type FormValues = { shopDomain: string; accessToken: string };

const INPUT_CLASS =
  'mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900';

type Props = {
  businessId: string;
  onConnected: (value: ShopifyConnectionState) => void;
};

export function ShopifyConnectForm({ businessId, onConnected }: Props) {
  const { accessToken } = useAuth();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    resetField,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ defaultValues: { shopDomain: '', accessToken: '' } });

  async function onSubmit(values: FormValues) {
    if (!accessToken) return;
    setSubmitError(null);
    try {
      onConnected(await connectShopify(accessToken, businessId, values));
    } catch (error) {
      const message = error instanceof Error ? error.message : t('Could not connect to Shopify');
      if (error instanceof ShopifyRequestError && error.field) {
        setError(error.field, { message });
      } else {
        setSubmitError(message);
      }
    } finally {
      // The token never stays in the page longer than the request needs it.
      resetField('accessToken');
    }
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
      <ShopifySetupSteps />
      {submitError && <InlineNotice tone="error">{submitError}</InlineNotice>}
      <div>
        <label htmlFor="shopify-domain" className="block text-sm font-medium text-slate-700">
          {t('Store address')}
        </label>
        <input
          id="shopify-domain"
          type="text"
          inputMode="url"
          autoComplete="off"
          placeholder="your-store.myshopify.com"
          aria-invalid={errors.shopDomain ? 'true' : 'false'}
          className={INPUT_CLASS}
          {...register('shopDomain', { required: t('Enter your store address') })}
        />
        {errors.shopDomain && (
          <p className="mt-1 text-sm text-red-600">{errors.shopDomain.message}</p>
        )}
      </div>
      <div>
        <label htmlFor="shopify-token" className="block text-sm font-medium text-slate-700">
          {t('Admin API access token')}
        </label>
        <input
          id="shopify-token"
          type="password"
          autoComplete="off"
          spellCheck={false}
          placeholder="shpat_..."
          aria-invalid={errors.accessToken ? 'true' : 'false'}
          className={INPUT_CLASS}
          {...register('accessToken', { required: t('Paste the access token') })}
        />
        {errors.accessToken && (
          <p className="mt-1 text-sm text-red-600">{errors.accessToken.message}</p>
        )}
        <p className="mt-1 text-xs text-slate-600">
          {t('Stored encrypted. It is never shown again, and disconnecting deletes it.')}
        </p>
      </div>
      <button
        type="submit"
        disabled={isSubmitting}
        className={getActionClassName('primary', 'w-full sm:w-auto')}
      >
        {isSubmitting ? t('Checking with Shopify...') : t('Connect Shopify')}
      </button>
    </form>
  );
}

function ShopifySetupSteps() {
  return (
    <details className="rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
      <summary className="cursor-pointer font-medium text-slate-900">
        {t('How to get an access token')}
      </summary>
      <ol className="mt-2 list-decimal space-y-1 pl-5">
        <li>{t('In Shopify admin, open Settings → Apps and sales channels → Develop apps.')}</li>
        <li>{t('Create an app called TillTally and choose Configure Admin API scopes.')}</li>
        <li>
          {t('Tick')} <code>read_products</code>, <code>read_inventory</code> {t('and')}{' '}
          <code>read_orders</code> {t('(add')} <code>read_all_orders</code>{' '}
          {t('for history older than 60 days), then save.')}
        </li>
        <li>
          {t('Install the app and copy the Admin API access token. Shopify shows it only once.')}
        </li>
      </ol>
    </details>
  );
}
