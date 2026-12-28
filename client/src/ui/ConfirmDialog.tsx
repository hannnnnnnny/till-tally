import { t } from '../i18n';
import { useId, useState, type ReactNode } from 'react';

type ConfirmDialogProps = {
  title: string;
  description: ReactNode;
  confirmLabel: string;
  busyLabel: string;
  // When set, the user must type this text exactly before confirming.
  requireText?: string;
  canConfirm?: boolean;
  error?: string | null;
  busy?: boolean;
  children?: ReactNode;
  onCancel: () => void;
  onConfirm: () => void;
};

export function ConfirmDialog({
  title,
  description,
  confirmLabel,
  busyLabel,
  requireText,
  canConfirm = true,
  error,
  busy = false,
  children,
  onCancel,
  onConfirm,
}: ConfirmDialogProps) {
  const id = useId();
  const [typed, setTyped] = useState('');
  const textMatches = !requireText || typed.trim() === requireText;

  return (
    <div
      role="presentation"
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/55 p-0 sm:items-center sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) onCancel();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-description`}
        className="w-full rounded-t-lg bg-white p-5 shadow-2xl sm:max-w-md sm:rounded-lg"
        onKeyDown={(event) => {
          if (event.key === 'Escape' && !busy) onCancel();
        }}
      >
        <h2 id={`${id}-title`} className="text-lg font-bold text-slate-950">
          {title}
        </h2>
        <div id={`${id}-description`} className="mt-2 text-sm leading-6 text-slate-600">
          {description}
        </div>
        <div className="mt-4 space-y-3">
          {children}
          {requireText && (
            <div>
              <label htmlFor={`${id}-confirm`} className="block text-sm font-medium text-slate-700">
                {t('Type')} <span className="font-mono font-semibold">{requireText}</span>{' '}
                {t('to confirm')}
              </label>
              <input
                id={`${id}-confirm`}
                autoFocus={!children}
                autoComplete="off"
                value={typed}
                onChange={(event) => setTyped(event.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          )}
        </div>
        {error && (
          <p role="alert" className="mt-3 text-sm font-medium text-red-700">
            {error}
          </p>
        )}
        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="min-h-11 rounded-md border border-slate-300 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            {t('Cancel')}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy || !textMatches || !canConfirm}
            className="min-h-11 rounded-md bg-red-700 px-4 text-sm font-semibold text-white hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy ? busyLabel : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
