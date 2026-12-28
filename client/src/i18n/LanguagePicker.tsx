import { chooseLanguage, languages, t, useLanguage } from './index';

export function LanguagePicker() {
  const language = useLanguage();
  return (
    <label className="flex flex-wrap items-center gap-3 text-sm font-semibold">
      {t('Language')}
      <select
        className="max-w-full rounded-lg border border-slate-400 bg-white px-3 py-2 text-slate-900"
        value={language}
        onChange={(event) => chooseLanguage(event.currentTarget.value)}
      >
        {Object.entries(languages).map(([code, name]) => (
          <option key={code} lang={code} value={code}>
            {name}
          </option>
        ))}
      </select>
    </label>
  );
}
