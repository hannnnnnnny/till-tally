const DEFAULT_CURRENCY = 'NZD';
const LOCALE = 'en-NZ';

let displayCurrency = DEFAULT_CURRENCY;

function isSupportedCurrency(code: string): boolean {
  try {
    new Intl.NumberFormat(LOCALE, { style: 'currency', currency: code });
    return /^[A-Z]{3}$/.test(code);
  } catch {
    return false;
  }
}

// Set from the active workspace so every money value on screen uses its currency.
export function setDisplayCurrency(code: string | null | undefined): void {
  displayCurrency = code && isSupportedCurrency(code) ? code : DEFAULT_CURRENCY;
}

export function getDisplayCurrency(): string {
  return displayCurrency;
}

type CurrencyOptions = Omit<Intl.NumberFormatOptions, 'style' | 'currency'>;

export type MoneyFormatter = { format(value: number): string };

// Module-level formatters keep their options but resolve the currency at format time.
export function createCurrencyFormatter(options: CurrencyOptions = {}): MoneyFormatter {
  const byCurrency = new Map<string, Intl.NumberFormat>();

  return {
    format(value) {
      let formatter = byCurrency.get(displayCurrency);
      if (!formatter) {
        formatter = new Intl.NumberFormat(LOCALE, {
          ...options,
          style: 'currency',
          currency: displayCurrency,
        });
        byCurrency.set(displayCurrency, formatter);
      }
      return formatter.format(value);
    },
  };
}
