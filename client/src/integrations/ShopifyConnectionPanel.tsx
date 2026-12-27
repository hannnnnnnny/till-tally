import { t } from '../i18n';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import { useBusinesses } from '../businesses/BusinessContext';
import { announceImportsChanged } from '../imports/importEvents';
import { SectionHeader, Surface } from '../ui/PageLayout';
import { InlineNotice, StatePanel } from '../ui/StatePanel';
import {
  fetchShopifyConnection,
  startShopifySync,
  type ShopifyConnectionState,
} from './shopifyApi';
import { ShopifyConnectForm } from './ShopifyConnectForm';
import { ShopifyConnectionSummary } from './ShopifyConnectionSummary';

const POLL_INTERVAL_MS = 3000;

type LoadState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; value: ShopifyConnectionState };

type Notice = { tone: 'success' | 'error'; message: string } | null;

function useShopifyConnection(businessId: string | undefined, accessToken: string | null) {
  const [state, setState] = useState<LoadState>({ status: 'loading' });

  const load = useCallback(
    async (quiet = false) => {
      if (!businessId || !accessToken) return;
      if (!quiet) setState({ status: 'loading' });
      try {
        setState({ status: 'ready', value: await fetchShopifyConnection(accessToken, businessId) });
      } catch (error) {
        // A failed background poll keeps showing the last known state instead of an error page.
        if (quiet) return;
        setState({
          status: 'error',
          message:
            error instanceof Error ? error.message : t('Could not load the Shopify connection'),
        });
      }
    },
    [businessId, accessToken],
  );

  useEffect(() => {
    void load();
  }, [load]);

  const replace = (value: ShopifyConnectionState) => setState({ status: 'ready', value });
  return { state, load, replace };
}

// Polls while a sync runs and reports the outcome once it finishes.
function useSyncWatcher(state: LoadState, poll: () => void, report: (notice: Notice) => void) {
  const syncing = state.status === 'ready' && Boolean(state.value.connection?.syncing);
  const wasSyncing = useRef(false);

  useEffect(() => {
    if (!syncing) return undefined;
    const timer = window.setTimeout(poll, POLL_INTERVAL_MS);
    return () => window.clearTimeout(timer);
  }, [syncing, poll, state]);

  useEffect(() => {
    if (syncing) {
      wasSyncing.current = true;
      return;
    }
    if (!wasSyncing.current || state.status !== 'ready') return;
    wasSyncing.current = false;
    announceImportsChanged();
    const connection = state.value.connection;
    if (connection?.lastSyncStatus === 'FAILED') {
      report({ tone: 'error', message: connection.lastSyncError ?? t('The Shopify sync failed.') });
    } else if (connection) {
      report({
        tone: 'success',
        message: t('Shopify sync finished. See import history for details.'),
      });
    }
  }, [syncing, state, report]);
}

export function ShopifyConnectionPanel() {
  const { accessToken } = useAuth();
  const { activeBusiness } = useBusinesses();
  const businessId = activeBusiness?.id;
  const { state, load, replace } = useShopifyConnection(businessId, accessToken);
  const [notice, setNotice] = useState<Notice>(null);
  const poll = useCallback(() => void load(true), [load]);
  useSyncWatcher(state, poll, setNotice);

  const startSync = useCallback(async () => {
    if (!businessId || !accessToken) return;
    try {
      await startShopifySync(accessToken, businessId);
    } catch (error) {
      setNotice({
        tone: 'error',
        message: error instanceof Error ? error.message : t('Could not start the sync'),
      });
    }
    await load(true);
  }, [businessId, accessToken, load]);

  if (!activeBusiness || !accessToken) return null;

  return (
    <Surface>
      <SectionHeader
        eyebrow={t('Integrations')}
        title="Shopify"
        description={t(
          'Connect your Shopify store so products, stock and orders come in without CSV files.',
        )}
      />
      {notice && (
        <InlineNotice tone={notice.tone} className="mt-4">
          {notice.message}
        </InlineNotice>
      )}
      <div className="mt-5">
        {state.status === 'loading' && (
          <StatePanel tone="loading" minHeight="sm" message={t('Checking Shopify connection...')} />
        )}
        {state.status === 'error' && (
          <StatePanel
            tone="error"
            minHeight="sm"
            message={state.message}
            action={{ label: t('Try again'), onClick: () => void load() }}
          />
        )}
        {state.status === 'ready' && (
          <ShopifyConnectionBody
            businessId={activeBusiness.id}
            workspaceCurrency={activeBusiness.currency}
            value={state.value}
            onSync={() => {
              setNotice(null);
              void startSync();
            }}
            onChange={(value, message) => {
              replace(value);
              setNotice({ tone: 'success', message });
              if (value.connection) void startSync();
            }}
          />
        )}
      </div>
    </Surface>
  );
}

type BodyProps = {
  businessId: string;
  workspaceCurrency: string | undefined;
  value: ShopifyConnectionState;
  onSync: () => void;
  onChange: (value: ShopifyConnectionState, message: string) => void;
};

function ShopifyConnectionBody({
  businessId,
  workspaceCurrency,
  value,
  onSync,
  onChange,
}: BodyProps) {
  if (value.connection) {
    return (
      <ShopifyConnectionSummary
        businessId={businessId}
        connection={value.connection}
        canManage={value.canManage}
        workspaceCurrency={workspaceCurrency}
        onSync={onSync}
        onDisconnected={() =>
          onChange({ connection: null, canManage: value.canManage }, t('Shopify was disconnected.'))
        }
      />
    );
  }
  if (!value.canManage) {
    return (
      <StatePanel
        minHeight="sm"
        message={t('Shopify is not connected. Ask an admin or the owner to connect it.')}
      />
    );
  }
  return (
    <ShopifyConnectForm
      businessId={businessId}
      onConnected={(next) =>
        onChange(
          next,
          `${t('Connected to ')}${next.connection?.shopName ?? 'Shopify'}${t('. The first sync has started.')}`,
        )
      }
    />
  );
}
