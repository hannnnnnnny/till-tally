import { t } from '../i18n';
import { WifiOff } from 'lucide-react';
import { useEffect, useState } from 'react';

export function OfflineBanner() {
  const [online, setOnline] = useState(() => navigator.onLine);

  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }, []);

  if (online) return null;

  return (
    <div
      role="status"
      className="border-b border-slate-300 bg-slate-800 px-4 py-2 text-sm text-white sm:px-6 lg:px-8"
    >
      <p className="mx-auto flex max-w-[1536px] items-center gap-2">
        <WifiOff aria-hidden="true" className="h-4 w-4 shrink-0" />
        {t('You are offline. Changes and new data will not load until your connection returns.')}
      </p>
    </div>
  );
}
