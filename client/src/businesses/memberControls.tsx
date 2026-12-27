import { t } from '../i18n';
import { useState, type FormEvent } from 'react';
import { InlineNotice } from '../ui/StatePanel';
import { type MemberRole, type PendingInvite, type WorkspaceMember } from './membersApi';
import { assignableRoles, outranks, ROLE_LABELS } from './permissions';

const selectClass =
  'min-h-10 rounded-md border border-slate-300 bg-white px-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600';

type MemberListProps = {
  members: WorkspaceMember[];
  actorRole: MemberRole;
  currentUserId: string | undefined;
  busy: boolean;
  onRoleChange: (member: WorkspaceMember, role: MemberRole) => void;
  onRemove: (member: WorkspaceMember) => void;
};

export function MemberList({
  members,
  actorRole,
  currentUserId,
  busy,
  ...actions
}: MemberListProps) {
  return (
    <ul
      className="mt-5 divide-y divide-slate-100 rounded-md border border-slate-200"
      aria-label={t('Members')}
    >
      {members.map((member) => {
        const isSelf = member.id === currentUserId;
        const manageable = !isSelf && outranks(actorRole, member.role) && actorRole !== 'ANALYST';
        return (
          <li
            key={member.id}
            className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0">
              <p className="truncate font-medium text-slate-900">
                {member.name} {isSelf && <span className="text-slate-600">{t('(you)')}</span>}
              </p>
              <p className="truncate text-sm text-slate-600">{member.email}</p>
            </div>
            {manageable ? (
              <div className="flex items-center gap-2">
                <label className="sr-only" htmlFor={`role-${member.id}`}>
                  {t('Role for')} {member.name}
                </label>
                <select
                  id={`role-${member.id}`}
                  value={member.role}
                  disabled={busy}
                  onChange={(event) =>
                    actions.onRoleChange(member, event.target.value as MemberRole)
                  }
                  className={selectClass}
                >
                  {assignableRoles(actorRole).map((role) => (
                    <option key={role} value={role}>
                      {t(ROLE_LABELS[role])}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => actions.onRemove(member)}
                  className="min-h-10 rounded-md border border-red-300 px-3 text-sm font-medium text-red-700 hover:bg-red-50"
                >
                  {t('Remove')}
                  <span className="sr-only"> {member.name}</span>
                </button>
              </div>
            ) : (
              <span className="self-start rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 sm:self-auto">
                {t(ROLE_LABELS[member.role])}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

type InviteFormProps = {
  actorRole: MemberRole;
  onInvite: (email: string, role: MemberRole) => Promise<void>;
};

export function InviteForm({ actorRole, onInvite }: InviteFormProps) {
  const roles = assignableRoles(actorRole);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<MemberRole>(roles.includes('ANALYST') ? 'ANALYST' : 'VIEWER');
  const [state, setState] = useState<{ tone: 'success' | 'error'; message: string } | null>(null);
  const [sending, setSending] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSending(true);
    setState(null);
    try {
      await onInvite(email.trim(), role);
      setState({ tone: 'success', message: `${t('Invitation sent to ')}${email.trim()}.` });
      setEmail('');
    } catch (error) {
      setState({
        tone: 'error',
        message: error instanceof Error ? error.message : t('Could not invite'),
      });
    } finally {
      setSending(false);
    }
  }

  return (
    <form
      onSubmit={(event) => void submit(event)}
      className="mt-6 space-y-3"
      aria-label={t('Invite a teammate')}
    >
      <h3 className="text-sm font-semibold text-slate-900">{t('Invite a teammate')}</h3>
      {state && <InlineNotice tone={state.tone}>{state.message}</InlineNotice>}
      <div className="flex flex-col gap-2 sm:flex-row">
        <label className="sr-only" htmlFor="invite-email">
          {t('Email address')}
        </label>
        <input
          id="invite-email"
          type="email"
          required
          placeholder="name@shop.co.nz"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="min-h-10 flex-1 rounded-md border border-slate-300 px-3 text-sm"
        />
        <label className="sr-only" htmlFor="invite-role">
          {t('Role')}
        </label>
        <select
          id="invite-role"
          value={role}
          onChange={(event) => setRole(event.target.value as MemberRole)}
          className={selectClass}
        >
          {roles.map((option) => (
            <option key={option} value={option}>
              {t(ROLE_LABELS[option])}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={sending || !email.trim()}
          className="min-h-10 rounded-md bg-slate-900 px-4 text-sm font-semibold text-white hover:bg-slate-800 disabled:bg-slate-400"
        >
          {sending ? t('Sending...') : t('Send invite')}
        </button>
      </div>
      <p className="text-xs text-slate-600">
        {t(
          'Analysts can save analysis and generate reports. Viewers can look but not change anything. Admins can also import data and manage people.',
        )}
      </p>
    </form>
  );
}

export function PendingInviteList({
  invites,
  busy,
  onRevoke,
}: {
  invites: PendingInvite[];
  busy: boolean;
  onRevoke: (invite: PendingInvite) => void;
}) {
  if (invites.length === 0) return null;
  return (
    <div className="mt-6">
      <h3 className="text-sm font-semibold text-slate-900">{t('Pending invitations')}</h3>
      <ul className="mt-2 space-y-2" aria-label={t('Pending invitations')}>
        {invites.map((invite) => (
          <li
            key={invite.id}
            className="flex items-center justify-between gap-3 rounded-md bg-slate-50 px-3 py-2 text-sm"
          >
            <span className="min-w-0 truncate text-slate-800">
              {invite.email} · {t(ROLE_LABELS[invite.role])}
            </span>
            <button
              type="button"
              disabled={busy}
              onClick={() => onRevoke(invite)}
              className="shrink-0 font-medium text-slate-700 underline-offset-2 hover:underline"
            >
              {t('Cancel')}
              <span className="sr-only">
                {' '}
                {t('invitation for')} {invite.email}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
