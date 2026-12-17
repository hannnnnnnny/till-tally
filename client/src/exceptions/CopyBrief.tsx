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
    <div className="space-y-2 text-sm">
      <button
        type="button"
        className="rounded border border-slate-400 px-3 py-2 font-medium"
        onClick={copy}
      >
        Copy weekly summary
      </button>
      <p aria-live="polite">
        {result === 'copied'
          ? 'Weekly summary copied.'
          : result === 'manual'
            ? 'Clipboard unavailable. Select and copy the summary below.'
            : ''}
      </p>
      {result === 'manual' && (
        <textarea
          aria-label="Weekly summary"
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
