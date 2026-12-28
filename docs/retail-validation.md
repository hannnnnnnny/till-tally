# Public retail evidence and rule validation

## Merchant requests checked against main 9748669

These are self-reported situations. Count the original posts once, excluding automated summaries, app pitches and expert replies. None establishes willingness to pay or measured outcomes.

- P1 • [vr1handbags, 2021-08-16](https://community.shopify.com/t/how-can-i-track-inventory-margins-for-free/59669). Syncs cost, enters selling price and wants a free way to spot losses. Couldn't find a combined report. Spend unknown. A 10-point margin drop and a negative week-over-week profit change can both miss a persistent loss. Surface every reported negative gross profit even if improving or unpaired, with net sales, net cost, source row and an action. Missing cost must never create a loss. This addresses realized weekly results only. List price and unsold inventory margins remain unknown.
- P1 overlap • [RealChance, 2025-09-23](https://community.shopify.com/t/replace-my-spreadsheet-track-cost-revenue-and-margin-in-shopify/567219). Small apparel store with five years of variant spreadsheets wants historical costs, margin dollars and rates, returns and accountant export. Time and spend unknown. Weekly CSV already records period-specific net COGS. Check that viewing an older loss uses that week's cost and a nonpositive net has no percentage. Order-level costing and accounting exports remain outside the demo.
- P2 • [VB123456, 2024-06-08](https://community.shopify.com/t/stock-control/329960). Restocking across over 60 collections requires comparing fast and slow sellers. Existing workaround and cost unknown. SKU cover already exists but collection membership is absent. Defer until explicit mappings can be tested with overlapping collections and no double counting in store totals.
- P3 • [sgjess, 2024-09-10, post 23](https://community.shopify.com/t/exclusive-ama-optimizing-your-inventory-management-with-shopify-experts/354784?page=2). Online plus two physical locations need intraday feed updates. Current app unreliable with support friction and limited budget, amount unknown. A dated snapshot cannot establish live sync. Defer integrations until stale and duplicate feeds can be rejected per location.

## Offline benchmark

D. Chen (2015), [Online Retail](https://archive.ics.uci.edu/dataset/352/online%2Bretail), [DOI](https://doi.org/10.24432/C5BW33), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes include filtering, aggregation and calendar splitting. Keep the download and intermediates outside the repository. With npm ci and Python openpyxl installed, from the repository root run

```sh
curl -fsSL https://archive.ics.uci.edu/static/public/352/online+retail.zip -o /tmp/retail.zip
unzip /tmp/retail.zip -d /tmp
sha256sum '/tmp/Online Retail.xlsx'
python scripts/uci_weekly.py '/tmp/Online Retail.xlsx' | node_modules/.bin/tsx scripts/check-uci.ts
```

Workbook SHA256 `43465a06f2ccf7c8b5bd2892bc7defb52f97487934fe93b16ae4c3936424676d`. Of 541,909 lines, 9,288 have a cancellation prefix. Ignore customer and country columns and discard descriptions. Exclude 2,521 nonpositive or fractional-penny prices then 27,768 lines in partial edge weeks. No further key, zero quantity or sign exclusions. Preserve repeated lines without a reliable line ID. Codes may include fees. Use recorded calendar dates and observed SKU weeks only. Holdout starts Monday 2011-10-03 with no carryover.

| Sunday ends | Lines | SKU weeks | Positive units | C units | Signed value GBP | Eligible pairs | Alerts |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 2010-12-12 to 2011-10-02 | 360299 | 77269 | 3813704 | 146019 | 6633519.45 | 21444 | 622 |
| 2011-10-09 to 2011-12-04 | 151321 | 20630 | 1437781 | 37729 | 2653900.13 | 7334 | 297 |

Pass positive units and cancellation magnitudes as proxies into assess directly, bypassing the synthetic USD catalog and UI. Compare with Python fractions for adjacent weeks with at least 20 positive units each and a rise of at least ten percentage points. Compare amounts with integer pence. Zero mismatches in both splits including insufficient coverage, unknown profit, margin and stock. Cancellation is not verified return or refund, invoicing does not establish shipping, and absent rows remain unknown. This checks arithmetic and eligibility only. No predictive labels, training, COGS, on-hand, lead times or evidence of business impact. Validate loss behavior separately with synthetic USD cases.
