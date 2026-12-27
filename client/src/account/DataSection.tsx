import { t } from '../i18n';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { downloadWithAuth } from '../lib/download';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { SectionHeader, Surface } from '../ui/PageLayout';
import { InlineNotice } from '../ui/StatePanel';
import { deleteAccount } from './api';

export function DataSection() {
  const { accessToken, endLocalSession } = useAuth();
  const navigate = useNavigate();
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function downloadMyData() {
    if (!accessToken) return;
    setDownloadError(null);
    try {
      await downloadWithAuth('/api/account/export', accessToken, 'tilltally-my-data.json');
    } catch (downloadFailure) {
      setDownloadError(
        downloadFailure instanceof Error ? downloadFailure.message : t('Download failed'),
      );
    }
  }

  async function confirmDeletion() {
    if (!accessToken) return;
    setBusy(true);
    setError(null);
    try {
      await deleteAccount(accessToken, password);
      endLocalSession(t('Your account has been deleted.'));
      navigate('/auth', { replace: true });
    } catch (deleteError) {
      setError(
        deleteError instanceof Error ? deleteError.message : t('Could not delete the account'),
      );
      setBusy(false);
    }
  }

  return (
    <Surface>
      <SectionHeader
        eyebrow={t('Privacy')}
        title={t('Your data')}
        description={t('Download a copy of your personal data, or delete your account.')}
      />
      {downloadError && (
        <InlineNotice tone="error" className="mt-4">
          {downloadError}
        </InlineNotice>
      )}
      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={() => void downloadMyData()}
          className="min-h-10 rounded-md border border-slate-300 px-4 text-sm font-semibold text-slate-800 hover:bg-slate-50"
        >
          {t('Download my data')}
        </button>
        <button
          type="button"
          onClick={() => {
            setError(null);
            setPassword('');
            setDialogOpen(true);
          }}
          className="min-h-10 rounded-md border border-red-300 px-4 text-sm font-semibold text-red-700 hover:bg-red-50"
        >
          {t('Delete my account')}
        </button>
      </div>
      <p className="mt-3 text-xs text-slate-600">
        {t('Workspace data is exported separately from')}{' '}
        <Link
          to="/workspace"
          className="font-medium text-blue-700 underline-offset-2 hover:underline"
        >
          {t('Workspace settings')}
        </Link>
        .
      </p>
      {dialogOpen && (
        <ConfirmDialog
          title={t('Delete your account?')}
          description={t(
            'This permanently deletes your account, your saved reports and any workspace you own alone. Workspaces shared with others must be transferred or deleted first. This cannot be undone.',
          )}
          requireText="DELETE"
          canConfirm={password.length > 0}
          confirmLabel={t('Delete my account')}
          busyLabel={t('Deleting...')}
          busy={busy}
          error={error}
          onCancel={() => setDialogOpen(false)}
          onConfirm={() => void confirmDeletion()}
        >
          <div>
            <label htmlFor="delete-password" className="block text-sm font-medium text-slate-700">
              {t('Your password')}
            </label>
            <input
              id="delete-password"
              type="password"
              autoFocus
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </ConfirmDialog>
      )}
    </Surface>
  );
}
