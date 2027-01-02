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

## Weekly return reconciliation against 5aa26a0

- P1 • [hostilearth, 2023-09-07](https://community.shopify.com/t/how-can-i-manage-post-order-discounts-and-returns-without-distorting-data/248590) reports issuing partial refunds for missed discount codes, making physical returns harder to interpret. Check adjustments and return dates when refunds are positive but returned units are zero.
- P1 • [mattsirkin, 2024-03-03](https://community.shopify.com/t/anyone-else-notice-that-the-new-returns-system-breaks-all-of-shopify-sales-data/301853/1) reports checking sales after exchanges or credit without cash refunds and contacting support. Check exchange records and refund dates when units are positive but refunds are zero.

These original posts describe distinct reconciliation directions. Neither measures time lost or establishes current platform behavior. Both checks use required fields. Before the change, the guest demo showed neither product in Exceptions in the following example. A reviewer had to look up returned units separately from the SKU margin summary. Show both values, source row and next check together without opening another report.

Import the June 21 sample at /#/exceptions after changing CONTROL refunds to 0.01 and RETURNS returned units to 1. Expect only those two rows (5 and 3) in the review. The priority queue still shows only UNKNOWN. Check all four languages at 320px, move to a clean week, revisit June 21 and confirm a replacement with the original sample. The review should clear only after confirmation. See the one-sided returns test in client/e2e-demo/weekly-exceptions.spec.ts.

This screen cannot establish an error, order identity, payout, reason or timing. Both positive totals can hide unrelated events. No estimated refund, revised profit, rate change or new alert follows from this check.

## Finding errors in weekly imports (baseline 68ddac7)

- P1 • [patherine, 2024-06-23](https://community.shopify.com/t/bulk-product-upload-but-only-a-partial-succeeded/333610). Reports about 40 of 530 products imported without error feedback. Splitting files was suggested in a reply. Time and cost unknown. Weekly imports already reject the entire invalid file. On a 375px guest session, changing STOCK shipped and RETURNS cogs to non-numbers in growth.csv exposed only the first error. For those two independent field errors, identify both before applying, avoiding one intermediate fix and upload.
- P1 • [Andrew-Alcott, 2022-07-13 and swamptromp, 2024-04-03](https://community.shopify.com/t/why-am-i-getting-a-product-import-error-message/134886). Physical line numbers exceeded spreadsheet rows. Support suggested a text editor. A second participant needed another editor and requested a product identifier. Keep the physical starting line and identify the mapped sample SKU even after quoted newlines, without echoing unknown values.

These Shopify product CSV experiences motivate a usability check only. The demo uses synthetic weekly records and does not import Shopify products. In Exceptions, select the edited file above and verify STOCK line 2 and RETURNS line 3 together. Apply with Enter, confirm eight rows remain, then select the unedited file under the same name and apply once for twelve rows. Count invalid records and display the first field issue on each of the first ten affected records. File structure, mapping and currency checks still run first. Check duplicates and week consistency after field repairs. No merchant data, savings estimate or live integration required.

## Location stock checks (baseline ec84374, reproduced before changes)

In Exceptions → Shopify inventory preview, choose a synthetic All states CSV, North and 2026-06-14. On a 375px screen the table only showed on hand and available. The [export definitions](https://help.shopify.com/en/manual/inventory-and-locations/setup/inventory-csv) provide separate committed, unavailable and incoming quantities. The reports below describe Shopify experiences. No store or order connection is implied.

- P1 • [Mor_a_bit and lunchboxrecords, 2023-02-08](https://community.shopify.com/t/available-quantity-instead-of-on-hold-in-variable-product-view-on-ios-app/190216). Fast-turnover sellers need sellable quantity during pickup and in-store checks. One reports daily reconciliation. Flag 4 on hand with 0 available, distinguish negative availability, and surface a 16-unit difference for 28 vs 12 without inferring why.
- P1 • [dori, 2024-02-09](https://community.shopify.com/t/committed-amounts-of-variants-no-longer-showing-directly-on-main-product-page/294438). Opens variants individually to see quantities for preparation. Show explicit committed counts per sample SKU, separate from unavailable. Keep blank unknown and zero measured. No fulfillment or order inference.
- P1 • For the same daily reconciliation, test whether 12 available + 14 committed + 2 unavailable accounts for 28. Flag 0 + 2 + 1 vs 4 for a source check. Never infer missing components or silently adjust quantities.
- P1 • [HectorGomez and RDS13, 2024-04-08/16](https://community.shopify.com/t/stocky-purchase-orders-not-syncing-incoming-inventory/312680). Active and partial POs required manual re-entry for low-stock reviews. Surface the explicit incoming count next to the SKU with a receipt check. Ten incoming cannot increase 12 available, establish an ETA or rule out other orders. Costs and time saved unknown.

All examples are synthetic. Location sales and lead times are absent. Never join weekly store shipments to a location or change weekly cover. Check all four languages, selected location isolation, exact integers and reset.

The [CSV line-number issue above](https://community.shopify.com/t/why-am-i-getting-a-product-import-error-message/134886) also reproduces in this separate chooser. Add a blank line before STOCK. The invalid RETURNS count on physical line 4 was reported as row 3. Report the record's physical start, also after quoted newlines, and keep the line available on success. Reject malformed UTF-8 rather than silently replacing characters in location identifiers.

## Comparing locations within one export

On 375px Exceptions, preview the sample at Demo North and switch to Demo South. The first table disappears and a second preview is required. The original workflow protects the selected location but cannot compare branches. The two screenshots must be remembered or transcribed. Use the [All states export](https://help.shopify.com/en/manual/inventory-and-locations/setup/inventory-csv) and one explicit count date for the file. No inference about other exports or intraday sync.

- P1 • [ledprofiles, 2021-02-27](https://community.shopify.com/t/display-variant-inventory-quantity-with-locations-on-product-page-minimal-theme/37735). Looked for an app to show availability by location. Compare the same SKU in one action without losing the original location, dates or lines. A missing record stays unknown. This is a private preview, not a storefront widget.
- P1 • [Rmsoko78DS, 2024-04-23](https://community.shopify.com/t/why-dont-total-inventory-counts-include-all-locations/317034). Following a move, saw 4 in one place and 420 elsewhere and wanted 424. Sum physical counts once per represented location only when all have a valid unique record. Keep available separate. Never label file totals as complete store inventory.
- P1 • [Darren_Moore, 2024-02-07](https://community.shopify.com/t/major-inventory-pos-glitch-in-shopify/293578) reports a negative quantity in another location following a sale. [nash_noda, 2023-05-26](https://community.shopify.com/t/display-inventory-stock-quantity-for-all-location/219241) gives the concrete −3 and +5 example. Prioritize the negative location for verification even when the sum is positive. Do not infer which order, POS setting or transfer caused it.

Time and costs for this workflow are unknown. Test missing and duplicate records, different file order and clearing on location, file, date or demo reset. Other locations cannot invalidate an otherwise valid selected-location preview.

**File handoff.** Import the synthetic All states sample in the weekly picker first. The existing redirection asks the guest to select the same file twice (weekly-exceptions.spec.ts). A deliberate handoff should reuse the already parsed rows, focus the first unfinished inventory choice, and leave the eight weekly rows and mapping untouched. Keep any older count preview until the user chooses the handoff. Invalid locations must clear the old result and offer the stock file picker.

## Can one location cover the requested quantity?

P1 • [Brandon58, 2025-05-08](https://community.shopify.com/t/your-item-isnt-available-for-store-pick-up/413156). A customer tried to collect nine of one item with eight at one store and three at another. The poster saw only shipping offered. No verified cause or measured cost. Manual alternatives include checking each location or asking about a transfer. We only test the quantity question, without predicting checkout behavior.

Reproduced at e829af0 on the 375px guest route. With synthetic All states rows STOCK A (12 on hand, 8 available, 20 incoming) and B (7, 3, 0), the comparison showed 19 on hand and 11 available. Users must compare each row and subtract by hand. Add a local requested quantity under Compare locations. For 9, show no single match and gaps of 1 and 6. For 8, identify A. Positive stock elsewhere must remain visible even if the file total is zero. Missing, duplicate, negative or contradictory counts must not support a pickup claim. Use explicit available units only, never pool locations or add incoming units. Clear the scenario when changing file, date, SKU context or location. Actual eligibility, store policies and live reservations require confirmation.

## Multiple products for pickup

P1 • [gayled, 2024-06-01](https://community.shopify.com/t/pickup-isnt-available-for-this-order-choose-another-delivery-method-error-on-local-pickup/327974). Reports a pickup error when buying products from two warehouses. A single warehouse worked for the poster. Manual checks per item cannot establish a common location without comparing the results. Costs unknown. Check stock only. Routing, transfer timing and pickup eligibility are not supplied. Never claim to diagnose or configure checkout.

Use two invented variants. A has eight STOCK and zero CONTROL. B has zero STOCK and eight CONTROL. Each SKU can cover one in isolation but neither location covers both. Mark the specific short line at each location. Changing B to one STOCK gives B enough reported units for both. Block confirmation for a missing, duplicate or contradictory requested line, including when one requested SKU appears only at another location. Blank inputs exclude items and zero is not a positive request. Preserve the original location and weekly records.

At 491513e on a 375px guest viewport, requesting one STOCK and one CONTROL separately returned A and B respectively. There was no joint check. Reproduce with [the synthetic split file](../sample-data/shopify/pickup-together.csv) at Demo A on 2026-06-14. Reuse the quantities, then open Check items together. Include products listed only at other locations without substituting zero for missing stock. Keep all changes local and preserve the eight weekly rows.

## A short shelf check from the viewed week

P1 • [Central_Hobbies, September 10, 2026](https://community.shopify.com/t/daily-sales-report-suggestion/679945), [same merchant’s workflow](https://community.shopify.com/t/daily-sales-report-suggestion/679945/3). Uses a generated report for reorder checks. Copies text into an editor, saves a CSV, opens a spreadsheet and prints. Wants units, revenue, refunds and stock together. Count this once. No time savings measured. Do not reproduce their rows.

The demo has weekly shipped and returned units and a separately dated on-hand count, not daily sold quantities, live balances, item names or refund-to-order matches. Use only the viewed synthetic week. Existing summary text and margin details do not give a printable SKU stock sheet. From Exceptions on June 14, verify shipped 112 less returned 4 gives 108 net shipped, with USD 1,080.00 net sales. RETURNS must show 28 shipped, 4 returned, 24 net, 40 on hand and USD 240.00 net. Show missing rows and stale counts without treating either as measured zero. A negative net unit balance is possible. Do not infer negative on-hand quantities from it. Export raw amounts at exact cents and stable headers. Print only the dated sheet, without other page controls or raw upload metadata.

With [this partial synthetic week](../sample-data/weekly-review/stock-sheet.csv), expect a measured zero for STOCK, −2 net shipped and −USD 20.01 net sales for RETURNS with an older count of 4, UNKNOWN without a count, CONTROL without a row. The three reported rows total 3 net shipped and USD 0.00 net sales. Missing costs do not suppress sales or units. The sheet must stay independent of the Shopify location preview and compare no previous-week totals.

## Reconcile physical counts against a location list

P1 • [DavidTelecom, February 23, 2026](https://community.shopify.com/t/feature-request-add-missed-products-view-to-quick-count-for-stock-takes/589370). Before each stock take the poster exports inventory and manually cross-references items against counts to catch skipped products. Scope is one location. Time cost is unknown. The poster requests a missing-items view. A later app recommendation is not additional demand.

A Shopify All states file provides the location roster and recorded on-hand quantities. It does not say which items someone physically counted. A separate synthetic count record or explicit manual input is required. Do not interpret the recorded quantity, including zero, as proof of a count. There is no POS connection. Never adjust recorded inventory. Restrict findings to the loaded rows at the selected location, not an entire store or a live count.

Reproduce with location-review.csv, Demo South on 2026-06-14. STOCK has 420 on hand, RETURNS has 4. Verify 420 on STOCK and leave RETURNS untouched. Only RETURNS should need counting. Enter zero for RETURNS to resolve that omission and flag a difference of −4, with no change to recorded stock. Clear it to restore the missing state. Invalid edits must not look counted. Switching location or date clears session counts. A second stock take at Demo North must not inherit Demo South’s count.

A separate workflow example, [Jaxonday, March 26, 2026](https://community.shopify.com/t/free-simple-stock-take-app/599500), describes filtering count discrepancies and saving them in a spreadsheet using a custom app. This is a published alternative, not another customer request or an endorsement. No code from that app is used. Test discrepancy review separately from omissions. For a verified zero against four recorded units, direct the reviewer to recount and check intervening movements, without attributing loss. For the same quantity as recorded, exclude that row from the recount list. A handoff must identify date, location, expected quantity, actual count, difference and source row, including outstanding rows. Do not pass through unchecked location text as a spreadsheet formula.

## When a store uses the Available export

P1 • [NoreasterAppare, October 7, 2024](https://community.shopify.com/t/adding-products-not-inventory-quantities-to-a-new-location/364481). Over 2,000 variants to review when adding another location. Describes opening individual variants to activate products. A bulk check can help find lines to review, but cannot activate locations or establish storefront eligibility. [Rae_lastingimp, May 18, 2024](https://community.shopify.com/t/not-stocked-status-on-pos/323849) found a Not Stocked message despite expecting items to be available. The exact cause and costs are unknown. Preserve explicit state text without diagnosing POS sync.

The [Shopify CSV definitions](https://help.shopify.com/en/manual/inventory-and-locations/setup/inventory-csv) distinguish Available (location headings) from All states (location per row). The synthetic inventory-available.csv in this repository has a SKU and columns for North and South. Previously the All states picker rejected it for lacking a Location column. Re-exporting or reshaping would require information the file lacks. Provide a separate, read-only check in Exceptions. Require deliberate location selection, a supplied count date and unique sample SKUs. Never infer locations by looking for numeric values. Check 5 and 1 without fabricating on hand, incoming or cover. Distinguish Not stocked, blank, zero and negative. Preserve source lines on retry and do not change weekly history.

On the existing guest route, choosing inventory-available.csv at the inventory picker stops at a missing Location header. No location-column review was present. Use [the synthetic assignment file](../sample-data/shopify/available-review.csv) to check that only STOCK at Demo North is explicitly marked Not stocked. An empty RETURNS count needs checking. Negative one, zero and a positive quantity must remain distinct. Demo South alone has no explicit Not stocked entries. Limit review to four known sample SKUs and user-selected Demo columns. This does not test production catalog scale.

## Compare proposed changes with recorded quantities

P1 • [GV-Dallas, July 1, 2020](https://community.shopify.com/t/inventory-import-via-csv-file-does-not-update-quantities-no-errors/15315) reported a successful import message but unchanged inventory after manually checking products. The older product-file workflow differs from today's inventory format. [tnzigs, January 16, 2026](https://community.shopify.com/t/inventory-import-via-csv-file-does-not-update-quantities-no-errors/15315/20) described editing the available and current fields, and missing the new quantity field. Count these as one related problem. No time or loss estimate. Vendor replies are not evidence of demand.

[Shopify's inventory CSV guide](https://help.shopify.com/en/manual/inventory-and-locations/setup/inventory-csv) separates On hand (new) from On hand (current), which can be checked against stored counts to avoid unintended overwrites. Only evaluate explicit new quantities in the All states format. A blank is not a proposed zero. A fresh export can show whether subsequent recorded quantities match the targets. It cannot attribute a change to a particular import or prove live stock. This demo neither submits changes nor validates the entire Shopify template.

In Exceptions choose a synthetic change file for Demo South. Compare STOCK 8 → 0, RETURNS 4 → 7 and CONTROL 3 → 3. Keep UNKNOWN blank. Check a subsequent export in another order with STOCK still 8, RETURNS now 7 and CONTROL missing. Distinguish unchanged, matching and absent rows. Never pair by position, pool locations, accept duplicate keys or count a target as current stock. Refuse an earlier follow-up date. Keep evidence from both CSVs separate.

## Non-sale removals in a weekly review

P1 • [MrsMacca, April 16, 2024](https://community.shopify.com/t/damaged-inventory-report/314692) wants a damaged-adjustment report. [Davide2023, August 30, 2023](https://community.shopify.com/t/ability-to-run-a-report-that-shows-all-inventory-adjustments-made-over-a-given-time-period/245928) describes opening individual products instead of reviewing adjustments by location. [Michelle_Schrei, January 31, 2024](https://community.shopify.com/t/ability-to-run-a-report-that-shows-all-inventory-adjustments-made-over-a-given-time-period/245928/9) describes tracking damage, donations and promotions through artificial orders that distort order statistics. These are related requests, not three independent votes for this implementation. Costs and adoption are unknown. Vendor replies are excluded.

[Current Shopify documentation](https://help.shopify.com/en/manual/inventory-and-locations/adjusting-inventory/adjustment-history) already describes a cross-product adjustment report with SKU, date, location and reason. History distinguishes changes from resulting balances. Stock moved into the unavailable state for damage may still be on hand. The weekly demo lacks a way to check documented non-sale on-hand removals alongside a selected week without changing the sales file. The physical stock-take difference is not evidence of a removal.

Use a separate, manually prepared synthetic ledger. One unique event per SKU and location row with a unique sample reference, UTC date, reason and a signed negative on-hand change. Do not import state transfers, purchases, orders, refunds, count differences, reversals or an unmodified platform export. No staff or customer identifiers. Optional event-specific USD unit costs must be provided separately. They cannot be inferred from weekly net cost. Totals describe submitted rows only, not write-offs, realized loss, tax amounts or a change in gross profit.

Check June 8–14 inclusive. Damage at Demo South is 3 units costing USD 6.03. Demo North adds 1 unit with no cost. Damage therefore totals 4 units with unknown total cost. Donation and promotion add 3 other units. Show recorded zero as zero and exclude June 7. One filter should isolate the physical lines for a site and reason without opening each SKU. Do not change the 8 weekly records, USD 1,080.00 net sales or USD 540.00 gross profit. A second use of one reference must fail before any totals are shown.

### Variant minimums without tags

[Shopify merchant, 21 April 2025, first post](https://community.shopify.com/t/looking-for-a-low-stock-alert-app-with-variant-level-control-forecasting-replacing-merchbees/409978/1)
wanted to replace a changed alert workflow, choosing and excluding variants without maintaining tags. Vendor replies do not demonstrate outcomes. The weekly sheet already gives counts, but operators must look up each SKU and compare against their own minimum every week. On 14 June the standard queue omits normal CONTROL even though its 40 units meet a hypothetical minimum of 40. The existing lead-time rule remains appropriate for STOCK.

Acceptance for the synthetic demo: enter CONTROL 40 and STOCK 15 once, see both flagged with exact count differences and dated sources, then change viewed weeks without retyping. Distinguish a drop across the minimum from two consecutive low counts using only adjacent dated snapshots. Clearing one minimum excludes just that SKU. Zero is a valid threshold. Undated, stale and absent counts require verification. Weekly on-hand counts cannot establish sellable stock, order quantities or future demand. No email, background monitoring or merchant data connection.

### Which items lose money under the same promotion?

[Shopify POS merchant, 6 September 2022](https://community.shopify.com/t/discounting-products-with-not-enough-profit/149116/1) asked whether 25% off a group of equally priced products with different costs would make some unprofitable. Comparing every margin manually or limiting the entire offer to the weakest margin makes it hard to identify exclusions. The demo flags historical losses, but those aggregates cannot answer a proposed unit-price change. A [second merchant, 30 March 2025](https://community.shopify.com/t/filter-products-by-profit-margin/404064/1) specifically needed price and cost comparisons before any sales. That merchant wanted catalog-scale filtering for ad decisions. The four-SKU demo cannot establish ad returns or serve that scale.

Use separately entered **synthetic** USD prices and costs only. Acceptance: at USD 20 and 25% off, show USD 16 cost first as a USD 1 gross loss, USD 15 at break-even, explicit zero as USD 15 gross profit, and absent cost as unknown. Lower the discount to 20% and see the first item break even. No effect on recorded weeks. Round the per-unit discount amount half up to cents, then subtract from price. This convention does not reproduce any particular checkout's order-level rounding, taxes, fees or offer stacking.

### Screen listed prices against a gross margin goal before sales

[Shopify merchant, 30 March 2025](https://community.shopify.com/t/filter-products-by-profit-margin/404064/1) had roughly 800 products, no sales and no margin column for their bulk-edit workflow. They wanted to shortlist higher-margin products before advertising. Even after the promotion check, setting the discount to zero still requires inspecting and comparing each percentage manually. Rank the entered list prices by exact gross margin and filter matches in one step. Do not infer advertising performance.

A [different merchant, 1 June 2024](https://community.shopify.com/t/applying-profit-margin-percentage-to-items-in-bulk/328074/1) wanted to avoid calculating costs one product at a time. Their USD 30 → 18 and 40 → 24 examples use 60% **cost share**, or 40% **gross margin**. A target cannot establish a paid cost. Instead, show the maximum whole-cent cost compatible with a chosen margin for each quoted price, even if the actual cost is missing. Never fill the cost field, edit products or change net COGS.

Acceptance: 40% gross margin gives USD 18 and USD 24 ceilings, 60% gives USD 12 and USD 16. USD 30.01 at 40% still caps cost at USD 18.00. USD 18.01 misses. On USD 1,000, USD 600.01 also misses even though the displayed margin rounds to 40.00%. Unknown cost or zero selling price cannot pass. Ignore the promotional discount for this separate list-price comparison. These are four synthetic examples only.

### Review a pair of locations before transferring stock

[Shopify merchant, 4 June 2026](https://community.shopify.com/t/alternative-app-for-automatic-stock-transfers-between-locations/630954/1) describes a charity's daily two-location transfer workflow with minimum and maximum restock levels. Their stated problem was the time involved in manual creation and the expense of alternatives. The All states preview already compares a selected SKU across sites and checks pickup. For each destination SKU an operator still has to compare against a trigger, calculate a top-up and cap it to spare source stock. A single pair review can replace those repeated calculations. It does not automate or create transfers.

Use dated synthetic All states counts from the same file. Explicit scenario convention: only below the destination minimum, top up toward the maximum, limited to current source availability above a reserve. Apply one policy to the displayed destination roster. Require both locations to balance, nonnegative availability, and a known zero incoming at the destination. Otherwise hold the line for review. Do not count inbound units as sellable, assume movement eligibility or pool sources. No dates of arrival or evidence of demand are provided.

For Demo A → B in `sample-data/shopify/transfer.csv`, minimum 5, maximum 10, reserve 3, STOCK at 3 needs 7 but only 5 of 8 can be considered. Show 2 outstanding and both physical lines. CONTROL at 5 needs no movement. Hold RETURNS (imbalance) and UNKNOWN (no source). Lower reserve to 1 to cover all 7 in the example. Invalid policies must remove prior results. Changing date or destination clears the scenario.

### Catch changes at one location without comparing two files by eye

- [Nadav1, 24 August 2023](https://community.shopify.com/t/how-to-set-up-multi-location-low-inventory-alerts-on-shopify-flow/243642/1) describes needing to see a variant fall from 2 to 1 in any of three warehouses to consider a transfer. A total or repeated warning on an already-low site obscures the change.
- [DannyRedApple, 18 January 2024](https://community.shopify.com/t/can-you-suggest-an-app-for-tracking-inventory-restocking/286673/1) wants recently back-in-stock variants distinguished from all positive stock for a badge. A two-date check can shortlist candidates to verify. It cannot determine the exact event time or publish a badge.

The Available preview replaces a file on upload. Its filters only describe the current selection. The weekly minimum uses on-hand counts without a location, and planned-edit follow-up only checks on-hand targets. Neither establishes how a site's reported availability changed. Retain one explicit selection of synthetic counts in memory. Compare two **different** dates for the exact same location set by SKU and location name, regardless of row or column order. Do not retain filenames, unrelated columns or raw invalid values.

Acceptance: Demo North STOCK 2 → 1 crosses a limit of 1 even if Demo South STOCK 0 → 1 offsets the change. Only South qualifies for the zero-to-positive check. A 1 → 1 does not cross. Negative, blank, malformed, missing and Not stocked are verification cases. Show both dates and CSV lines. A change of scope or a non-later date cannot support comparison. No automatic email, sales attribution, events between observations, physical counts or live sellability are inferred.

### Look back from a reported zero

[Shopify merchant, 21 June 2024](https://community.shopify.com/t/report-for-when-items-were-last-in-stock/333282/1) describes long lead times on handmade goods and wants to review older lines before archiving or changing templates. The weekly stock sheet already shows zero on hand but requires opening older weeks one by one to find the last positive count. Available exports describe a different quantity. They cannot fill a gap in the on-hand record.

Acceptance: after importing the June 21 stock-sheet example, show STOCK's last recorded positive week-end on hand (June 14, 12, source line 2) inside the zero row. With another zero July 5 and no June 28 observation, show 2 zero observations in 3 possible Sundays since that positive count. Exclude mismatched snapshot dates, empty counts, later observations and other SKUs. Where no positive observation is known, say so. This is a lead for reviewing receipt records, not a continuous stockout duration, a last sale or a reason to archive.
