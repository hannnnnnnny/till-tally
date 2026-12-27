import { dateFormatterForLanguage } from '../i18n';
import { t } from '../i18n';
import { useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { InlineNotice } from '../ui/StatePanel';
import { disconnectShopify, type ShopifyConnection } from './shopifyApi';

type Props = {
  businessId: string;
  connection: ShopifyConnection;
  canManage: boolean;
  workspaceCurrency: string | undefined;
  onSync: () => void;
  onDisconnected: () => void;
};

const DATE_FORMAT = dateFormatterForLanguage(undefined, { dateStyle: 'medium' });
const DATE_TIME_FORMAT = dateFormatterForLanguage(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
});

function syncDescription(connection: ShopifyConnection): string {
  if (connection.syncing) return t('Syncing now...');
  if (!connection.lastSyncedAt)
    return connection.lastSyncStatus === 'FAILED' ? t('Failed') : t('Never');
  const when = DATE_TIME_FORMAT.format(new Date(connection.lastSyncedAt));
  return connection.lastSyncStatus === 'FAILED' ? `${t('Failed (last success ')}${when})` : when;
}

export function ShopifyConnectionSummary({
  businessId,
  connection,
  canManage,
  workspaceCurrency,
  onSync,
  onDisconnected,
}: Props) {
  const currencyDiffers = Boolean(
    workspaceCurrency && workspaceCurrency !== connection.shopCurrency,
  );

  return (
    <div className="space-y-4">
      <dl className="grid gap-3 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm sm:grid-cols-2">
        <SummaryItem label={t('Store')} value={connection.shopName} />
        <SummaryItem label={t('Address')} value={connection.shopDomain} />
        <SummaryItem label={t('Store currency')} value={connection.shopCurrency} />
        <SummaryItem
          label={t('Connected')}
          value={`${DATE_FORMAT.format(new Date(connection.connectedAt))}${
            connection.connectedBy ? ` by ${connection.connectedBy}` : ''
          }`}
        />
        <SummaryItem label={t('Last sync')} value={syncDescription(connection)} />
      </dl>
      {connection.lastSyncStatus === 'FAILED' &&
        connection.lastSyncError &&
        !connection.syncing && <InlineNotice tone="error">{connection.lastSyncError}</InlineNotice>}
      {currencyDiffers && (
        <InlineNotice tone="warning">
          {t('This store sells in')} {connection.shopCurrency}
          {t(', but the workspace reports in')} {workspaceCurrency}
          {t('. Change the workspace currency in Workspace settings so figures match.')}
        </InlineNotice>
      )}
      {canManage && (
        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onSync}
            disabled={connection.syncing}
            aria-busy={connection.syncing}
            className="min-h-11 rounded-md bg-slate-900 px-4 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
          >
            {connection.syncing ? t('Syncing...') : t('Sync now')}
          </button>
          <DisconnectButton businessId={businessId} onDisconnected={onDisconnected} />
        </div>
      )}
    </div>
  );
}

function SummaryItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs font-medium uppercase tracking-wide text-emerald-800">{label}</dt>
      <dd className="mt-0.5 break-words font-medium text-slate-900">{value}</dd>
    </div>
  );
}

function DisconnectButton({
  businessId,
  onDisconnected,
}: {
  businessId: string;
  onDisconnected: () => void;
}) {
  const { accessToken } = useAuth();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function confirm() {
    if (!accessToken) return;
    setBusy(true);
    setError(null);
    try {
      await disconnectShopify(accessToken, businessId);
      setOpen(false);
      onDisconnected();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : t('Could not disconnect Shopify'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setError(null);
          setOpen(true);
        }}
        className="min-h-11 rounded-md border border-red-300 px-4 text-sm font-semibold text-red-700 hover:bg-red-50"
      >
        {t('Disconnect Shopify')}
      </button>
      {open && (
        <ConfirmDialog
          title={t('Disconnect Shopify?')}
          description={t(
            'TillTally will delete the stored access token straight away and stop syncing. Products and orders already imported stay in this workspace.',
          )}
          confirmLabel={t('Disconnect')}
          busyLabel={t('Disconnecting...')}
          busy={busy}
          error={error}
          onCancel={() => setOpen(false)}
          onConfirm={() => void confirm()}
        />
      )}
    </>
  );
}
