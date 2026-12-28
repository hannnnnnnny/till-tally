"""Stream local Online Retail workbook into weekly validation cases on stdout."""
from collections import Counter, defaultdict
from datetime import date, timedelta
from decimal import Decimal
from fractions import Fraction
import json
import sys

from openpyxl import load_workbook

book = load_workbook(sys.argv[1], read_only=True, data_only=True)
rows = book.active.iter_rows(values_only=True, max_col=6)
assert next(rows) == ('InvoiceNo', 'StockCode', 'Description', 'Quantity',
                      'InvoiceDate', 'UnitPrice')
counts = Counter()
weeks = defaultdict(lambda: [0, 0, 0, 0])
for invoice, code, _, qty, stamp, price in rows:
    counts['rows'] += 1
    cancel = str(invoice).upper().startswith('C')
    counts['C invoices (lines)'] += cancel
    if code is None or not stamp or not invoice or not qty or price is None:
        counts['missing key or zero units'] += 1
        continue
    pennies = Decimal(str(price)) * 100
    if pennies <= 0 or pennies != pennies.to_integral_value():
        counts['nonpositive or fractional penny'] += 1
        continue
    if cancel != (qty < 0):
        counts['sign mismatch'] += 1
        continue
    end = stamp.date() + timedelta(days=6-stamp.weekday())
    if not date(2010, 12, 12) <= end <= date(2011, 12, 4):
        counts['edge weeks'] += 1
        continue
    split = 'dev' if end < date(2011, 10, 3) else 'holdout'
    counts[split] += 1
    bucket = weeks[split, str(code), end]
    bucket[int(cancel)] += abs(qty)
    bucket[2 + int(cancel)] += abs(qty) * int(pennies)
book.close()
assert counts['rows'] == 541909
print(dict(counts), file=sys.stderr)
for (split, sku, end), now in weeks.items():
    prior = weeks.get((split, sku, end - timedelta(days=7)))
    expected = 'insufficient_data'
    if prior and min(prior[0], now[0]) >= 20:
        delta = Fraction(now[1], now[0]) - Fraction(prior[1], prior[0])
        expected = 'yellow' if delta >= Fraction(1, 10) else 'normal'
    print(json.dumps([split, sku, end.isoformat(), now, prior, expected]))
