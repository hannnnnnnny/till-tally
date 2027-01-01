import type { physicalReview } from './physical';

export function physicalCsv(
  review: ReturnType<typeof physicalReview>,
  location: string,
  date: string,
) {
  // Keep user-supplied names inside a single quoted, non-formula cell.
  const place = '"Location: ' + location.replaceAll('"', '""') + '"';
  return [
    'count_date,location_label,sku,inventory_line,on_hand,counted,difference,status',
    ...review.items.map((x) =>
      [
        date,
        place,
        x.sku,
        x.line,
        x.onHand,
        x.quantity,
        x.difference,
        x.invalid
          ? 'invalid'
          : x.quantity === null
            ? 'not_counted'
            : x.quantity === 0
              ? 'counted_zero'
              : 'counted',
      ].join(','),
    ),
    '',
  ].join('\r\n');
}
