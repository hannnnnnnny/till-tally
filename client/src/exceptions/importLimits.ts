import { t, LocalizedError } from '../i18n';
import type { CsvPreview } from '../imports/preview';

export function checkUpload(file: File, priorAttempts: number[], now = Date.now()): number[] {
  const recent = priorAttempts.filter((at) => now - at < 60_000);
  if (recent.length >= 20)
    throw new LocalizedError(() => t('Wait one minute before choosing another file.'));
  if (
    !file.name.toLowerCase().endsWith('.csv') ||
    !['', 'text/csv', 'application/csv', 'application/vnd.ms-excel', 'text/plain'].includes(
      file.type,
    ) ||
    file.size > 256 * 1024
  )
    throw new LocalizedError(() => t('Choose a CSV file of 256 KiB or less.'));
  return [...recent, now];
}
export function checkPreview(preview: Pick<CsvPreview, 'rowsTotal' | 'headers'>) {
  if (preview.rowsTotal > 1000 || !preview.rowsTotal)
    throw new LocalizedError(() => t('Choose a CSV with 1–1,000 data rows.'));
  if (preview.headers.length > 24 || preview.headers.some((h) => h.length > 64))
    throw new LocalizedError(() =>
      t('Use at most 24 columns and headers of 64 characters or less.'),
    );
}
