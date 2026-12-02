import { type EmailMessage } from './emailSender';

export type ActionEmailInput = {
  to: string;
  subject: string;
  greetingName: string;
  intro: string;
  actionLabel: string;
  actionUrl: string;
  footnote?: string;
};

const HTML_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => HTML_ESCAPES[char] ?? char);
}

function assertSafeActionUrl(value: string): void {
  const url = new URL(value);
  const isLocal = url.hostname === 'localhost' || url.hostname === '127.0.0.1';
  if (url.protocol !== 'https:' && !(isLocal && url.protocol === 'http:')) {
    throw new Error('Email action URL must use https');
  }
}

// One layout for every transactional email: greeting, explanation, a single button, and the
// raw link for clients that block buttons. All dynamic values are HTML-escaped.
export function renderActionEmail(input: ActionEmailInput): EmailMessage {
  assertSafeActionUrl(input.actionUrl);
  const footnote = input.footnote ?? 'If you did not expect this email, you can ignore it.';
  const text = [
    `Hi ${input.greetingName},`,
    '',
    input.intro,
    '',
    `${input.actionLabel}: ${input.actionUrl}`,
    '',
    footnote,
    '',
    '— TillTally',
  ].join('\n');

  return { to: input.to, subject: input.subject, text, html: renderHtml(input, footnote) };
}

function renderHtml(input: ActionEmailInput, footnote: string): string {
  const url = escapeHtml(input.actionUrl);
  return `<!doctype html>
<html lang="en"><body style="margin:0;background:#f1f5f9;font-family:Arial,Helvetica,sans-serif;color:#0f172a">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" style="max-width:520px;background:#ffffff;border-radius:8px;padding:32px">
<tr><td style="font-size:20px;font-weight:bold;padding-bottom:16px">TillTally</td></tr>
<tr><td style="font-size:15px;line-height:24px">
<p style="margin:0 0 12px">Hi ${escapeHtml(input.greetingName)},</p>
<p style="margin:0 0 24px">${escapeHtml(input.intro)}</p>
<p style="margin:0 0 24px"><a href="${url}" style="display:inline-block;background:#0f172a;color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:6px;font-weight:bold">${escapeHtml(input.actionLabel)}</a></p>
<p style="margin:0 0 12px;font-size:13px;color:#475569">Or paste this link into your browser:<br><a href="${url}" style="color:#1d4ed8;word-break:break-all">${url}</a></p>
<p style="margin:0;font-size:13px;color:#475569">${escapeHtml(footnote)}</p>
</td></tr></table></td></tr></table></body></html>`;
}
