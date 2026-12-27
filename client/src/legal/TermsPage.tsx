import { t } from '../i18n';
import { legalConfig } from '../config/legal';
import { PublicPageLayout, Section } from './PublicPageLayout';

export function TermsPage() {
  const { companyName, supportEmail } = legalConfig;

  return (
    <PublicPageLayout title={t('Terms of service')} updated={t('2 December 2026')} legal>
      <p>
        {t('These terms apply when you use TillTally, provided by')} {companyName}
        {t('. By creating an account you agree to them.')}
      </p>
      <Section title={t('Your account')}>
        <p>
          {t('Keep your password private and tell us at')} {supportEmail}{' '}
          {t(
            'if you think someone else has access. You are responsible for the people you invite and the roles you give them.',
          )}
        </p>
      </Section>
      <Section title={t('Your data')}>
        <p>
          {t(
            'You own the data you import. You give us permission to store and process it only to provide the service. You confirm you are allowed to upload it and that it does not contain other people’s personal information beyond what the service needs.',
          )}
        </p>
      </Section>
      <Section title={t('Insights are guidance')}>
        <p>
          {t(
            'TillTally calculates figures from the files and connections you provide. Results depend on that data being complete and correct, and suggestions such as reorder or discount advice should be checked before you act on them. TillTally is not accounting or tax software.',
          )}
        </p>
      </Section>
      <Section title={t('Acceptable use')}>
        <p>
          {t(
            'Do not try to access other workspaces, probe or overload the service, upload malicious files, or use it for anything unlawful.',
          )}
        </p>
      </Section>
      <Section title={t('Plans and payment')}>
        <p>
          {t(
            'Paid plans, when offered, renew automatically until cancelled. You can cancel at any time from Billing; you keep access until the end of the paid period. Nothing in these terms limits your rights under the Consumer Guarantees Act 1993 where it applies.',
          )}
        </p>
      </Section>
      <Section title={t('Changes and ending the service')}>
        <p>
          {t(
            'We may update these terms and will tell you about material changes in advance. You can stop using TillTally and delete your data at any time. If we ever close the service we will give reasonable notice so you can export your data.',
          )}
        </p>
      </Section>
      <Section title={t('Contact')}>
        <p>
          {t('Questions about these terms:')} {supportEmail}.
        </p>
      </Section>
    </PublicPageLayout>
  );
}
