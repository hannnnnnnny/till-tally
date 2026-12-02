import { type ReactNode } from 'react';
import { Link } from 'react-router-dom';

type AuthCardProps = {
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
};

export function AuthCard({ title, subtitle, children, footer }: AuthCardProps) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <section className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <Link to="/" className="text-sm font-bold text-slate-900">
          TillTally
        </Link>
        <h1 className="mt-4 text-2xl font-bold text-slate-900">{title}</h1>
        {subtitle && <p className="mt-2 text-sm leading-6 text-slate-600">{subtitle}</p>}
        <div className="mt-6">{children}</div>
        {footer && <div className="mt-6 border-t border-slate-100 pt-4 text-sm">{footer}</div>}
      </section>
    </main>
  );
}

export const authInputClass =
  'mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600';

export const authButtonClass =
  'min-h-11 w-full rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400';

export const authLinkClass = 'font-medium text-blue-700 underline-offset-2 hover:underline';
