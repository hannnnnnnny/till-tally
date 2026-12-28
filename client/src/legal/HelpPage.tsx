import { t } from '../i18n';
import { legalConfig } from '../config/legal';
import { PublicPageLayout } from './PublicPageLayout';

const FAQ: Array<{ question: string; answer: string }> = [
  {
    question: 'What files can I import?',
    answer:
      'Orders (optionally with line items) and products as CSV files up to 25 MB. Most POS and e-commerce exports work: TillTally recognises common column names and lets you map the rest. Download a template from the Imports page if you are starting from scratch.',
  },
  {
    question: 'How does the Shopify connection work?',
    answer:
      'An admin connects the store on the Imports page with an Admin API token from a Shopify custom app (read-only scopes). Each sync refreshes every product’s stock and cost and brings in new or changed orders; cancelled orders are removed and test orders ignored. Every sync appears in import history. Disconnecting deletes the token straight away.',
  },
  {
    question: 'A row failed validation. What now?',
    answer:
      'Open “Fix row” in the row review to correct the value in place, or skip the invalid rows. Nothing is imported until you confirm, and every import is listed in import history with its issues.',
  },
  {
    question: 'How are inventory risks worked out?',
    answer:
      'Low stock means 5 units or fewer. Stockout risk is low stock that sold more than 10 units in the last 30 days. Slow movers have not sold for 60 days and dead stock for 90 days. Overstock means more than 90 days of stock at the current sales pace.',
  },
  {
    question: 'Who can see and change my workspace?',
    answer:
      'Only people you invite. Viewers can look; analysts can also save analysis and generate reports; admins can also import data and manage people; only the owner can delete the workspace or hand it over.',
  },
  {
    question: 'Can I get my data out or delete it?',
    answer:
      'Yes. Owners and admins can export a workspace as CSV files from Workspace settings. Anyone can download their personal data or delete their account from Account settings.',
  },
  {
    question: 'I forgot my password or my account is locked.',
    answer:
      'Use “Forgot your password?” on the sign-in page. After five wrong passwords the account is locked for 15 minutes to protect you; resetting your password unlocks it straight away.',
  },
  {
    question: 'Does Ask TillTally send my data to an AI service?',
    answer:
      'No. Questions are turned into a reviewable analysis plan by TillTally’s own rules and run only against your workspace. An optional self-hosted model can be enabled by the operator; it only sees your question, never your sales data.',
  },
];

export function HelpPage() {
  return (
    <PublicPageLayout title={t('Help and FAQ')}>
      <p>
        {t('Can’t find what you need? Email')}{' '}
        <a
          className="font-medium text-blue-700 underline"
          href={`mailto:${legalConfig.supportEmail}`}
        >
          {legalConfig.supportEmail}
        </a>
        {t(
          '. If something failed, include the reference code shown with the error so we can find it.',
        )}
      </p>
      {FAQ.map(({ question, answer }) => (
        <details key={question} className="rounded-md border border-slate-200 bg-white px-4 py-3">
          <summary className="cursor-pointer font-semibold text-slate-950">{t(question)}</summary>
          <p className="mt-2 text-slate-700">{t(answer)}</p>
        </details>
      ))}
    </PublicPageLayout>
  );
}
