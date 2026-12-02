import { getEmailConfig, getEmailSender } from '../email/emailSender';
import { renderActionEmail } from '../email/templates';
import { logger } from '../observability/logger';

type Recipient = { name: string; email: string };

function appLink(path: string, token?: string): string {
  const url = new URL(path, getEmailConfig().publicAppUrl);
  if (token) url.searchParams.set('token', token);
  return url.toString();
}

// Email delivery problems must not break the request that triggered them; the user can
// always ask for the email again.
async function deliver(message: Parameters<typeof renderActionEmail>[0]): Promise<boolean> {
  try {
    await getEmailSender().send(renderActionEmail(message));
    return true;
  } catch (error) {
    logger.error({ err: error, subject: message.subject }, 'Failed to send email');
    return false;
  }
}

export function sendVerificationEmail(user: Recipient, token: string): Promise<boolean> {
  return deliver({
    to: user.email,
    subject: 'Verify your email for TillTally',
    greetingName: user.name,
    intro: 'Please confirm this is your email address to finish setting up your TillTally account.',
    actionLabel: 'Verify email',
    actionUrl: appLink('/verify-email', token),
    footnote: 'This link expires in 24 hours. If you did not create an account, ignore this email.',
  });
}

export function sendPasswordResetEmail(user: Recipient, token: string): Promise<boolean> {
  return deliver({
    to: user.email,
    subject: 'Reset your TillTally password',
    greetingName: user.name,
    intro: 'We received a request to reset your password. Choose a new one using the button below.',
    actionLabel: 'Choose a new password',
    actionUrl: appLink('/reset-password', token),
    footnote:
      'This link expires in 1 hour and can be used once. If you did not ask for this, ignore this email: your password stays the same.',
  });
}

export function sendPasswordChangedEmail(user: Recipient): Promise<boolean> {
  return deliver({
    to: user.email,
    subject: 'Your TillTally password was changed',
    greetingName: user.name,
    intro:
      'Your password was just changed and you were signed out on every device. If this was you, there is nothing else to do.',
    actionLabel: 'I did not do this: reset my password',
    actionUrl: appLink('/forgot-password'),
    footnote: 'If you did not change your password, reset it now and contact support.',
  });
}

export function sendEmailChangeConfirmation(
  user: Recipient,
  newEmail: string,
  token: string,
): Promise<boolean> {
  return deliver({
    to: newEmail,
    subject: 'Confirm your new TillTally email',
    greetingName: user.name,
    intro: `Confirm that you want to use ${newEmail} to sign in to TillTally. Your old address keeps working until you confirm.`,
    actionLabel: 'Confirm new email',
    actionUrl: appLink('/confirm-email-change', token),
    footnote: 'This link expires in 24 hours. If you did not ask for this, ignore this email.',
  });
}

export function sendEmailChangeNotice(user: Recipient, newEmail: string): Promise<boolean> {
  return deliver({
    to: user.email,
    subject: 'Your TillTally email is being changed',
    greetingName: user.name,
    intro: `Someone signed in to your account asked to change its email to ${newEmail}. Nothing changes until that address is confirmed.`,
    actionLabel: 'I did not do this: secure my account',
    actionUrl: appLink('/forgot-password'),
    footnote: 'If this was you, there is nothing else to do.',
  });
}

export function sendAccountDeletedEmail(user: Recipient): Promise<boolean> {
  return deliver({
    to: user.email,
    subject: 'Your TillTally account was deleted',
    greetingName: user.name,
    intro:
      'Your TillTally account and the workspaces you owned alone have been permanently deleted. We are sorry to see you go.',
    actionLabel: 'Create a new account',
    actionUrl: appLink('/auth'),
    footnote: 'If you did not delete your account, contact support immediately.',
  });
}

export function sendInviteEmail(
  to: string,
  invite: { inviterName: string; businessName: string; roleLabel: string },
  token: string,
): Promise<boolean> {
  return deliver({
    to,
    subject: `${invite.inviterName} invited you to ${invite.businessName} on TillTally`,
    greetingName: 'there',
    intro: `${invite.inviterName} invited you to join ${invite.businessName} on TillTally as ${invite.roleLabel}. TillTally turns sales and stock exports into clear retail insights.`,
    actionLabel: 'Accept invitation',
    actionUrl: appLink('/invite', token),
    footnote: `This invitation is for ${to} and expires in 7 days. If you were not expecting it, you can ignore this email.`,
  });
}
