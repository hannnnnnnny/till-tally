import { t } from '../i18n';
import { type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { legalConfig } from '../config/legal';

type PublicPageLayoutProps = {
  title: string;
  updated?: string;
  legal?: boolean;
  children: ReactNode;
};

export function PublicPageLayout({
  title,
  updated,
  legal = false,
  children,
}: PublicPageLayoutProps) {
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4">
          <Link to="/" className="text-lg font-bold text-slate-950">
            TillTally
          </Link>
          <Link
            to="/auth"
            className="text-sm font-medium text-blue-700 underline-offset-2 hover:underline"
          >
            {t('Sign in')}
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-8">
        {legal && !legalConfig.reviewed && (
          <div
            role="note"
            className="mb-6 rounded-md border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900"
          >
            <strong>{t('Template only.')}</strong>{' '}
            {t(
              'This text has not yet been reviewed by a lawyer for this service. It describes how TillTally handles data, but it is not a binding agreement until the operator has reviewed and published it.',
            )}
          </div>
        )}
        <h1 className="text-3xl font-bold text-slate-950">{title}</h1>
        {updated && (
          <p className="mt-2 text-sm text-slate-600">
            {t('Last updated')} {updated}
          </p>
        )}
        <div className="prose-legal mt-6 space-y-6 text-[15px] leading-7 text-slate-800">
          {children}
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}

export function PublicFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <nav
        aria-label={t('Legal and help')}
        className="mx-auto flex max-w-3xl flex-wrap gap-x-5 gap-y-2 px-4 py-6 text-sm"
      >
        <Link to="/help" className="text-slate-700 hover:text-slate-950">
          {t('Help')}
        </Link>
        <Link to="/privacy" className="text-slate-700 hover:text-slate-950">
          {t('Privacy')}
        </Link>
        <Link to="/terms" className="text-slate-700 hover:text-slate-950">
          {t('Terms')}
        </Link>
        <a
          href={`mailto:${legalConfig.supportEmail}`}
          className="text-slate-700 hover:text-slate-950"
        >
          {t('Contact support')}
        </a>
      </nav>
    </footer>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="text-xl font-semibold text-slate-950">{title}</h2>
      <div className="mt-2 space-y-3">{children}</div>
    </section>
  );
}
