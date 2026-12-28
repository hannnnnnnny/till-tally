import { t } from '../i18n';
import { useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { useBusinesses } from './BusinessContext';
import { removeMember, transferOwnership, type WorkspaceMember } from './membersApi';

type Dialog = 'leave' | 'transfer' | null;

export function WorkspaceExitControls({
  members,
  onChanged,
}: {
  members: WorkspaceMember[];
  onChanged: () => Promise<void>;
}) {
  const { accessToken, user } = useAuth();
  const { activeBusiness, reloadBusinesses } = useBusinesses();
  const [dialog, setDialog] = useState<Dialog>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successorId, setSuccessorId] = useState('');
  const [password, setPassword] = useState('');

  if (!activeBusiness || !accessToken) return null;
  const isOwner = activeBusiness.role === 'OWNER';
  const others = members.filter((member) => member.id !== user?.id);

  function open(next: Dialog) {
    setError(null);
    setPassword('');
    setSuccessorId(others[0]?.id ?? '');
    setDialog(next);
  }

  async function confirm(action: () => Promise<void>, after: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await action();
      setDialog(null);
      await after();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : t('Something went wrong'));
    } finally {
      setBusy(false);
    }
  }

  const businessId = activeBusiness.id;

  return (
    <div className="mt-6 border-t border-slate-100 pt-4">
      {isOwner ? (
        <button
          type="button"
          disabled={others.length === 0}
          onClick={() => open('transfer')}
          className="text-sm font-medium text-slate-800 underline-offset-2 hover:underline disabled:text-slate-500 disabled:no-underline"
        >
          {others.length === 0
            ? t('Invite someone before transferring ownership')
            : t('Transfer ownership')}
        </button>
      ) : (
        <button
          type="button"
          onClick={() => open('leave')}
          className="text-sm font-medium text-red-700 underline-offset-2 hover:underline"
        >
          {t('Leave this workspace')}
        </button>
      )}

      {dialog === 'leave' && (
        <ConfirmDialog
          title={`${t('Leave ')}${activeBusiness.name}?`}
          description={t(
            'You will lose access straight away. An admin or the owner can invite you again later.',
          )}
          confirmLabel={t('Leave workspace')}
          busyLabel={t('Leaving...')}
          busy={busy}
          error={error}
          onCancel={() => setDialog(null)}
          onConfirm={() =>
            void confirm(() => removeMember(accessToken, businessId, 'me'), reloadBusinesses)
          }
        />
      )}

      {dialog === 'transfer' && (
        <ConfirmDialog
          title={t('Transfer ownership?')}
          description={t(
            'The new owner gets full control, including deleting the workspace. You will become an admin.',
          )}
          confirmLabel={t('Transfer ownership')}
          busyLabel={t('Transferring...')}
          busy={busy}
          error={error}
          canConfirm={Boolean(successorId && password)}
          onCancel={() => setDialog(null)}
          onConfirm={() =>
            void confirm(
              () => transferOwnership(accessToken, businessId, successorId, password),
              async () => {
                await reloadBusinesses();
                await onChanged();
              },
            )
          }
        >
          <div>
            <label htmlFor="successor" className="block text-sm font-medium text-slate-700">
              {t('New owner')}
            </label>
            <select
              id="successor"
              value={successorId}
              onChange={(event) => setSuccessorId(event.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            >
              {others.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name} ({member.email})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="transfer-password" className="block text-sm font-medium text-slate-700">
              {t('Your password')}
            </label>
            <input
              id="transfer-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </ConfirmDialog>
      )}
    </div>
  );
}
