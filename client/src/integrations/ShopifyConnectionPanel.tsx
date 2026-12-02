import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import { useBusinesses } from '../businesses/BusinessContext';
import { SectionHeader, Surface } from '../ui/PageLayout';
import { InlineNotice, StatePanel } from '../ui/StatePanel';
import { fetchShopifyConnection, type ShopifyConnectionState } from './shopifyApi';
import { ShopifyConnectForm } from './ShopifyConnectForm';
import { ShopifyConnectionSummary } from './ShopifyConnectionSummary';

type LoadState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; value: ShopifyConnectionState };

function useShopifyConnection(businessId: string | undefined, accessToken: string | null) {
  const [state, setState] = useState<LoadState>({ status: 'loading' });

  const load = useCallback(async () => {
    if (!businessId || !accessToken) return;
    setState({ status: 'loading' });
    try {
      setState({ status: 'ready', value: await fetchShopifyConnection(accessToken, businessId) });
    } catch (error) {
      setState({
        status: 'error',
        message: error instanceof Error ? error.message : 'Could not load the Shopify connection',
      });
    }
  }, [businessId, accessToken]);

  useEffect(() => {
    void load();
  }, [load]);

  const replace = (value: ShopifyConnectionState) => setState({ status: 'ready', value });
  return { state, reload: load, replace };
}

export function ShopifyConnectionPanel() {
  const { accessToken } = useAuth();
  const { activeBusiness } = useBusinesses();
  const { state, reload, replace } = useShopifyConnection(activeBusiness?.id, accessToken);
  const [notice, setNotice] = useState<string | null>(null);

  if (!activeBusiness || !accessToken) return null;

  return (
    <Surface>
      <SectionHeader
        eyebrow="Integrations"
        title="Shopify"
        description="Connect your Shopify store so products, stock and orders can be brought in without CSV files."
      />
      {notice && (
        <InlineNotice tone="success" className="mt-4">
          {notice}
        </InlineNotice>
      )}
      <div className="mt-5">
        {state.status === 'loading' && (
          <StatePanel tone="loading" minHeight="sm" message="Checking Shopify connection..." />
        )}
        {state.status === 'error' && (
          <StatePanel
            tone="error"
            minHeight="sm"
            message={state.message}
            action={{ label: 'Try again', onClick: () => void reload() }}
          />
        )}
        {state.status === 'ready' && (
          <ShopifyConnectionBody
            businessId={activeBusiness.id}
            workspaceCurrency={activeBusiness.currency}
            value={state.value}
            onChange={(value, message) => {
              replace(value);
              setNotice(message);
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
  onChange: (value: ShopifyConnectionState, message: string) => void;
};

function ShopifyConnectionBody({ businessId, workspaceCurrency, value, onChange }: BodyProps) {
  if (value.connection) {
    return (
      <ShopifyConnectionSummary
        businessId={businessId}
        connection={value.connection}
        canManage={value.canManage}
        workspaceCurrency={workspaceCurrency}
        onDisconnected={() =>
          onChange({ connection: null, canManage: value.canManage }, 'Shopify was disconnected.')
        }
      />
    );
  }
  if (!value.canManage) {
    return (
      <StatePanel
        minHeight="sm"
        message="Shopify is not connected. Ask an admin or the owner to connect it."
      />
    );
  }
  return (
    <ShopifyConnectForm
      businessId={businessId}
      onConnected={(next) =>
        onChange(next, `Connected to ${next.connection?.shopName ?? 'Shopify'}.`)
      }
    />
  );
}
