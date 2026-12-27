import { t } from '../i18n';
import { Copy } from 'lucide-react';
import { useState } from 'react';

export function CopyBrief({ text }: { text: string }) {
  const [result, setResult] = useState<'idle' | 'copied' | 'manual'>('idle');
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setResult('copied');
    } catch {
      setResult('manual');
    }
  }
  return (
    <div className="contents text-sm">
      <button
        type="button"
        aria-label={t('Copy weekly summary')}
        className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5 font-semibold text-slate-700 hover:bg-slate-50"
        onClick={copy}
      >
        <Copy aria-hidden="true" size={16} />
        {t('Copy')}
        <span className="hidden sm:inline">{t('summary')}</span>
      </button>
      <p className="basis-full empty:hidden" aria-live="polite">
        {result === 'copied'
          ? t('Weekly summary copied.')
          : result === 'manual'
            ? t('Clipboard unavailable. Select and copy the summary below.')
            : ''}
      </p>
      {result === 'manual' && (
        <textarea
          aria-label={t('Weekly summary')}
          readOnly
          rows={7}
          className="w-full rounded border p-2"
          value={text}
          onFocus={(event) => event.currentTarget.select()}
        />
      )}
    </div>
  );
}
