import { t } from '../i18n';
import { legalConfig } from '../config/legal';
import { PublicPageLayout, Section } from './PublicPageLayout';

export function PrivacyPage() {
  const { companyName, supportEmail } = legalConfig;

  return (
    <PublicPageLayout title={t('Privacy policy')} updated={t('2 December 2026')} legal>
      <p>
        {t('TillTally is operated by')} {companyName}
        {t(
          '. This policy explains what we collect, why, and the choices you have. It is written with the New Zealand Privacy Act 2020 in mind.',
        )}
      </p>
      <Section title={t('What we collect')}>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            {t('Account details: your name, email address and a one-way hash of your password.')}
          </li>
          <li>
            {t(
              'Business data you import or sync: products, orders, order lines, stock levels, import history and the reports and saved analysis you create. Import templates avoid customer names, emails, addresses and payment details; please do not upload them.',
            )}
          </li>
          <li>
            {t(
              'Security records: sign-ins, password changes and similar events with the IP address and browser name, kept to protect your account.',
            )}
          </li>
        </ul>
      </Section>
      <Section title={t('How we use it')}>
        <p>
          {t(
            'Only to run the service for you: show dashboards and reports, send account emails (verification, password reset, invitations, security notices), keep your account secure, and fix problems. We do not sell your data or use it for advertising.',
          )}
        </p>
      </Section>
      <Section title={t('Cookies and browser storage')}>
        <p>
          {t(
            'One essential cookie keeps you signed in (httpOnly, sent only to this service). Your browser also remembers small preferences such as the active workspace and dismissed tips. We do not use tracking or advertising cookies.',
          )}
        </p>
      </Section>
      <Section title={t('Who else processes data')}>
        <p>
          {t(
            'Our hosting provider stores the data, our email provider delivers account emails, and, if enabled, an error-tracking service receives technical error details (never passwords, cookies or request contents). Payment details, if you subscribe, are handled by the payment provider and never stored by TillTally.',
          )}
        </p>
      </Section>
      <Section title={t('Security')}>
        <p>
          {t(
            'Connections are encrypted, passwords are hashed with bcrypt, one-time links store only a hash, stored integration credentials are encrypted, and every workspace is isolated so its members alone can see its data.',
          )}
        </p>
      </Section>
      <Section title={t('Your choices')}>
        <ul className="list-disc space-y-1 pl-5">
          <li>{t('Download your personal data from Account settings.')}</li>
          <li>{t('Owners and admins can export all workspace data from Workspace settings.')}</li>
          <li>{t('Delete your account or a workspace at any time; deletion is immediate.')}</li>
          <li>
            {t('Ask us to correct or explain anything we hold:')} {supportEmail}.
          </li>
        </ul>
        <p>
          {t(
            'You can also complain to the New Zealand Office of the Privacy Commissioner (privacy.org.nz).',
          )}
        </p>
      </Section>
      <Section title={t('Retention')}>
        <p>
          {t(
            'Data is kept while your account or workspace exists and removed when you delete it. Backups containing deleted data are overwritten on the operator’s backup schedule.',
          )}
        </p>
      </Section>
    </PublicPageLayout>
  );
}
