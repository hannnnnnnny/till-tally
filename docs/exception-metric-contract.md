# SKU exception contract v1

Use synthetic weekly CSV summaries keyed by workspace, trimmed case-sensitive SKU and week ending date. A matched row resolves exactly one catalog SKU and passes field validation. Duplicate keys, ambiguous mappings and unknown SKUs do not contribute. Reimport of an identical week is idempotent. Preserve source week, inventory snapshot date and original row number for drill-down.

The current and prior periods are adjacent seven-day UTC windows ending on the fixture date and seven days earlier, inclusive. A complete seven-day period with no sales measures zero. Missing coverage is unknown. Amounts use the workspace currency, excluding taxes and shipping. Compare unrounded values and round only for display.

| Metric | Inputs and calculation |
| --- | --- |
| Net sales | Discounted merchandise sales less merchandise refunds recognized during the week, in currency units. |
| Gross margin | 100 × (net sales − net COGS) / net sales. Net COGS is cost of shipped units less recorded cost reversed on returns. Missing costs or nonpositive net sales yield insufficient_data. |
| Return rate | 100 × returned units / shipped units for the week, by event date. This period ratio can exceed 100% when older purchases return. Require at least 20 shipped units in each comparison period. |
| Days of cover | Latest measured on-hand units at week end / (shipped units / 7). This is a demand estimate. A missing or stale snapshot, incomplete week, zero velocity or unknown supplier lead time yields insufficient_data for stock risk. |

Stock is red when cover is strictly less than lead time. Returns are yellow at an increase of at least 10 percentage points. Margin is yellow at a decline of at least 10 percentage points. Lead time is a positive SKU input in days. Each rule reports its own state and missing inputs. A SKU is normal only when all applicable rules evaluate normal. Rank red, yellow, insufficient_data, normal. Count each SKU once under its highest priority and show additional warnings and gaps on that row.

Percentage points (pp) measure the difference between rates. A rise from 0/28 to 4/28 is +14.29 pp. Apply the existing thresholds and rank changes before rounding. Gross profit can be negative even when net sales are positive, so a valid margin can be below zero.

The brief lists every qualifying stock risk in priority order. It also links to the largest measured returns spike among SKUs without a product profit card, breaking exact ties by SKU. That check uses the two shipment counts and recorded returns independently of profit. It does not match returns to the original orders.

If a viewed SKU lacks a preceding row, the matched cards exclude it. When at least one pair remains, the separate reported line includes all rows for the viewed week and has no delta. A blank cost on an unpaired product makes that reported profit unavailable while the matched changes can still be measured.

Within red, sort by the largest estimated shortfall in days. Compare the unrounded fractions and break ties by SKU. Other groups retain SKU order. For a positive shipment count, let D = lead days × shipped units − 7 × measured on-hand units. A positive D means the estimated gap is D / shipped units in days and D / 7 in units. Omit the unit estimate if D exceeds the safe integer range. Both estimates assume the observed shipping rate continues and exclude incoming deliveries. They do not specify a purchase quantity.

For synthetic weeks ending 2026-06-07 and 2026-06-14, ship 28 units each week per SKU, return zero in both, measure 40 on hand, use seven-day lead time and record sales of 280, refunds zero and net COGS 140 each week. Make one change per case:

- STOCK: 12 on hand gives 12 / (28 / 7) = 3 days, red. The estimated gap is 4 days or 16 units.
- RETURNS: current returned units 4 and refunds 40; net COGS 120. Returns rise by 14.29 points, yellow; margin remains 50%.
- UNKNOWN: omit lead time, grey with reason.
- CONTROL: baseline, no exception. For equality use 28 on hand, producing seven days and no stock alert.

Reuse the existing CSV validation and duplicate handling, the demo router and recorded synthetic data. The import-to-KPI integration test already checks revenue, gross profit and margin on sample orders. InventoryRiskService computes velocity and cover using 30 days and fixed risk labels. Keep that existing report intact. The exception view needs explicit weekly coverage, return and cost provenance, per-SKU lead time and dated snapshots before evaluating these rules.
