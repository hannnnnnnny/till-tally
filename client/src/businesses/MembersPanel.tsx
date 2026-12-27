import { t } from '../i18n';
import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { SectionHeader, Surface } from '../ui/PageLayout';
import { InlineNotice, StatePanel } from '../ui/StatePanel';
import { useBusinesses } from './BusinessContext';
import { InviteForm, MemberList, PendingInviteList } from './memberControls';
import * as membersApi from './membersApi';
import { type PendingInvite, type WorkspaceMember } from './membersApi';
import { can } from './permissions';
import { WorkspaceExitControls } from './WorkspaceExitControls';

type Data = { members: WorkspaceMember[]; invites: PendingInvite[] };
type Load =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; data: Data };

function message(error: unknown): string {
  return error instanceof Error ? error.message : t('Something went wrong');
}

export function MembersPanel() {
  const { accessToken, user } = useAuth();
  const { activeBusiness } = useBusinesses();
  const [load, setLoad] = useState<Load>({ status: 'loading' });
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [removing, setRemoving] = useState<WorkspaceMember | null>(null);
  const businessId = activeBusiness?.id;

  const refresh = useCallback(async () => {
    if (!accessToken || !businessId) return;
    try {
      setLoad({ status: 'ready', data: await membersApi.fetchMembers(accessToken, businessId) });
    } catch (error) {
      setLoad({ status: 'error', message: message(error) });
    }
  }, [accessToken, businessId]);

  useEffect(() => {
    setLoad({ status: 'loading' });
    void refresh();
  }, [refresh]);

  if (!activeBusiness || !accessToken || !businessId) return null;
  const role = activeBusiness.role;
  const canManage = can(role, 'members.manage');

  async function run(action: () => Promise<unknown>) {
    setBusy(true);
    setActionError(null);
    try {
      await action();
      await refresh();
    } catch (error) {
      setActionError(message(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Surface>
      <SectionHeader eyebrow={t('Team')} title={t('People in this workspace')} />
      {load.status === 'loading' && (
        <StatePanel
          tone="loading"
          minHeight="sm"
          className="mt-5"
          message={t('Loading members...')}
        />
      )}
      {load.status === 'error' && (
        <StatePanel
          tone="error"
          minHeight="sm"
          className="mt-5"
          message={load.message}
          action={{ label: t('Try again'), onClick: () => void refresh() }}
        />
      )}
      {actionError && (
        <InlineNotice tone="error" className="mt-4">
          {actionError}
        </InlineNotice>
      )}
      {load.status === 'ready' && (
        <>
          <MemberList
            members={load.data.members}
            actorRole={role}
            currentUserId={user?.id}
            busy={busy}
            onRoleChange={(member, nextRole) =>
              void run(() =>
                membersApi.changeMemberRole(accessToken, businessId, member.id, nextRole),
              )
            }
            onRemove={setRemoving}
          />
          {canManage && (
            <>
              <PendingInviteList
                invites={load.data.invites}
                busy={busy}
                onRevoke={(invite) =>
                  void run(() => membersApi.revokeInvite(accessToken, businessId, invite.id))
                }
              />
              <InviteForm
                actorRole={role}
                onInvite={async (email, inviteRole) => {
                  await membersApi.inviteMember(accessToken, businessId, email, inviteRole);
                  await refresh();
                }}
              />
            </>
          )}
          <WorkspaceExitControls members={load.data.members} onChanged={refresh} />
        </>
      )}
      {removing && (
        <ConfirmDialog
          title={`${t('Remove ')}${removing.name}?`}
          description={`${removing.name}${t(' will lose access to ')}${activeBusiness.name}${t(' immediately. Their private saved reports in this workspace are deleted.')}`}
          confirmLabel={t('Remove member')}
          busyLabel={t('Removing...')}
          busy={busy}
          onCancel={() => setRemoving(null)}
          onConfirm={() =>
            void run(async () => {
              await membersApi.removeMember(accessToken, businessId, removing.id);
              setRemoving(null);
            })
          }
        />
      )}
    </Surface>
  );
}
