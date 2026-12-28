import { t } from '../i18n';
export type Ratio = { numerator: bigint; denominator: bigint };
export type RateComparison = {
  kind: 'returns' | 'margin';
  prior: Ratio;
  current: Ratio;
  change: Ratio;
};
// Inputs are unit counts or integer cents. The calling rules guard both denominators.
export function rateComparison(
  kind: RateComparison['kind'],
  previousN: number,
  previousD: number,
  currentN: number,
  currentD: number,
): RateComparison {
  const prior = { numerator: BigInt(previousN), denominator: BigInt(previousD) };
  const current = { numerator: BigInt(currentN), denominator: BigInt(currentD) };
  return {
    kind,
    prior,
    current,
    change: {
      numerator: current.numerator * prior.denominator - prior.numerator * current.denominator,
      denominator: current.denominator * prior.denominator,
    },
  };
}
export function rateText({ numerator: n, denominator: d }: Ratio, points = false) {
  const sign = n < 0n ? '−' : points && n > 0n ? '+' : '';
  const magnitude = n < 0n ? -n : n;
  const hundredths = (magnitude * 10000n + d / 2n) / d;
  const value =
    magnitude > 0n && hundredths === 0n
      ? '<0.01'
      : String(hundredths / 100n) + '.' + String(hundredths % 100n).padStart(2, '0');
  return sign + value + (points ? t(' pp') : '%');
}
