import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';
import { createCurrencyFormatter, getDisplayCurrency, setDisplayCurrency } from './format';

describe('workspace currency formatting', () => {
  afterEach(() => setDisplayCurrency('NZD'));

  it('formats in the active workspace currency, resolved at format time', () => {
    const formatter = createCurrencyFormatter({
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

    assert.equal(formatter.format(1234.5), '$1,234.50');
    setDisplayCurrency('AUD');
    assert.equal(formatter.format(1234.5), 'A$1,234.50');
    setDisplayCurrency('GBP');
    assert.equal(formatter.format(10), '£10.00');
  });

  it('falls back to NZD for missing or invalid codes', () => {
    setDisplayCurrency('AUD');
    setDisplayCurrency('not-a-currency');
    assert.equal(getDisplayCurrency(), 'NZD');
    setDisplayCurrency(null);
    assert.equal(getDisplayCurrency(), 'NZD');
  });
});
