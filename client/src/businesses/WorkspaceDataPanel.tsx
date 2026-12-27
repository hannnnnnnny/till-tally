import { t } from '../i18n';
import { useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import { downloadWithAuth } from '../lib/download';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { SectionHeader, Surface } from '../ui/PageLayout';
import { InlineNotice } from '../ui/StatePanel';
import { deleteBusiness } from './api';
import { useBusinesses } from './BusinessContext';

type Notice = { tone: 'success' | 'error'; message: string } | null;

export function WorkspaceDataPanel() {
  const { accessToken } = useAuth();
  const { activeBusiness, reloadBusinesses } = useBusinesses();
  const [notice, setNotice] = useState<Notice>(null);
  const [exporting, setExporting] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  if (!activeBusiness || !accessToken) return null;
  const canExport = activeBusiness.role === 'OWNER' || activeBusiness.role === 'ADMIN';
  const isOwner = activeBusiness.role === 'OWNER';
  if (!canExport) return null;

  async function exportData() {
    if (!activeBusiness || !accessToken) return;
    setExporting(true);
    setNotice(null);
    try {
      await downloadWithAuth(
        `/api/businesses/${activeBusiness.id}/export`,
        accessToken,
        'tilltally-export.zip',
      );
      setNotice({ tone: 'success', message: t('Your export has been downloaded.') });
    } catch (error) {
      setNotice({
        tone: 'error',
        message: error instanceof Error ? error.message : t('Export failed'),
      });
    } finally {
      setExporting(false);
    }
  }

  async function confirmDelete() {
    if (!activeBusiness || !accessToken) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteBusiness(accessToken, activeBusiness.id, activeBusiness.name);
      setDeleteOpen(false);
      await reloadBusinesses();
      setNotice({ tone: 'success', message: `"${activeBusiness.name}${t('" was deleted.')}` });
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : t('Delete failed'));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Surface>
      <SectionHeader
        eyebrow={t('Your data')}
        title={activeBusiness.name}
        description={t(
          'Download everything in this workspace as CSV files you can open in a spreadsheet or import elsewhere.',
        )}
      />
      {notice && (
        <InlineNotice tone={notice.tone} className="mt-4">
          {notice.message}
        </InlineNotice>
      )}
      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={() => void exportData()}
          disabled={exporting}
          className="min-h-11 rounded-md bg-slate-900 px-4 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
        >
          {exporting ? t('Preparing export...') : t('Export workspace data')}
        </button>
        {isOwner && (
          <button
            type="button"
            onClick={() => {
              setDeleteError(null);
              setDeleteOpen(true);
            }}
            className="min-h-11 rounded-md border border-red-300 px-4 text-sm font-semibold text-red-700 hover:bg-red-50"
          >
            {t('Delete workspace')}
          </button>
        )}
      </div>
      {deleteOpen && (
        <ConfirmDialog
          title={t('Delete this workspace?')}
          description={
            <>
              {t('This permanently deletes')} <strong>{activeBusiness.name}</strong>{' '}
              {t(
                'with all its products, orders, imports, reports and saved analysis, for every member. Export your data first if you might need it.',
              )}
            </>
          }
          requireText={activeBusiness.name}
          confirmLabel={t('Delete workspace')}
          busyLabel={t('Deleting...')}
          busy={deleting}
          error={deleteError}
          onCancel={() => setDeleteOpen(false)}
          onConfirm={() => void confirmDelete()}
        />
      )}
    </Surface>
  );
}
