# Weekly retail exceptions demo

Open the [synthetic demo](https://hannnnnnnny.github.io/till-tally/#/exceptions) or watch the [31-second independent walkthrough](https://hannnnnnnny.github.io/till-tally/verification/weekly-exceptions.mp4).

The guest workspace opens with four synthetic SKUs over two weeks. STOCK has 12 units and ships 4 per day, giving 3 estimated days of cover against a 7-day lead time. RETURNS rose from 0/28 to 4/28. UNKNOWN lacks supplier lead time. CONTROL meets the normal criteria and stays out of the queue.

Use the date selector to review an earlier Sunday. The brief, queue and copied summary follow the selected week. **Latest** returns to the newest loaded week. Importing a new week, confirming a correction or resetting the demo also returns to the latest date.

Open a product to check its arithmetic, CSV line and source. **Starting sample** identifies seeded rows. **Session import** identifies additions and **Session correction** identifies confirmed replacements. The progress count separates consecutive dates from dates with all four SKUs. If a week is partial, add only the listed missing products for that date.

Download the next synthetic week and import it. The mapping stays in this tab for subsequent weekly uploads. The importer checks the whole file before changing any rows. Reset restores the eight seeded rows. Reloading also clears guest changes.

The walkthrough was recorded from an isolated build by the independent reviewer. The mobile check used a separate 375 × 812 guest. Coverage includes keyboard access, mapping reuse, atomic rejection, cross-guest isolation and file limits. The [milestone tracker](https://github.com/hannnnnnnny/till-tally/issues/238) links the individual PRs, CI and published-browser result.

This portfolio demo uses synthetic weekly USD aggregates and a four-SKU catalog. Cover estimates assume the current shipping rate continues. Rows and mappings stay in page memory. It collects no evidence of real-store demand.

## Retry or correct a weekly CSV

Use the guest route `/#/exceptions` and the downloaded synthetic June 21 sample. This walkthrough uses a fresh tab. Leave the two starting weeks in place.

1. Insert a blank line before RETURNS and remove its 165 cost while keeping both commas. Choose the file and select **Apply weekly import**. The receipt lists four accepted rows for June 21 and the missing RETURNS cost. The brief points to line 4. Line numbers count blank lines and newlines inside quoted fields, starting at the first physical line of each record. A measured zero is a valid cost.
2. Select the same file again. An exact match across every saved SKU and measured field leaves history unchanged, even after reordering rows or changing 165 to 165.00. Repeating a key twice in one file rejects both copies. A partial overlap cannot replace a week. Supply only new SKUs to append missing rows.
3. Remove one comma from the RETURNS row. The error names the first bad line, observed width and expected width. Tab to **Return to weekly file chooser** and press Enter. Choose the corrected file under the same name. Cancelling the picker keeps the prior message. Changing a mapping clears a stale validation error.
4. Restore the original 165 cost with all four SKUs and apply. Check the proposed date, count, old and new values and source lines. The first button is **Cancel correction**. To save instead, choose **Confirm replacement for 2026-06-21**. Only that imported week changes. The two starting weeks are read-only. A new file selection discards an unconfirmed proposal.

To try a partial week, keep only STOCK and RETURNS in the [June 28 sample](../sample-data/weekly-history/week-2026-06-28.csv). Apply that file, then select **Download 2 missing sample rows** for June 28. The download contains only the bundled UNKNOWN and CONTROL rows. Choosing it previews the date, count and SKUs before you apply. Existing imported values never enter the download. If those rows have since been added, applying the subset again rejects the overlap.

When you change a mapped column, the preview updates. It distinguishes additions, identical weeks, corrections requiring confirmation and invalid inputs. The preview itself changes no weekly data.

A correction must cover exactly the SKUs already saved for that date. The comparison uses mapped weekly inputs only. Extra columns and source line positions are excluded from equality. All edits last only for this guest tab.

## Weekly Business Brief · Playbook v2

**Did we sell more but earn less?** Compare the two seven-day UTC periods ending on the selected Sunday (latest by default) and the Sunday immediately before it. “Sell more” means higher net sales in USD. “Earn less” means lower gross profit dollars. The separate margin rule measures a percentage. Use the [weekly metric contract](exception-metric-contract.md) and the earlier → later row numbers in **Compare SKUs and check the calculation** to trace each change.

- Sales already include discounts. Subtract merchandise refunds recorded during the period once. Returned unit counts feed the returns rule separately. A refund can relate to an earlier sale, so the comparison stays provisional. The CSV supplies neither a closed returns window nor order cohorts.
- Subtract net cost of goods sold from net sales. The cost already accounts for reversals on returns. Tax and shipping are excluded. Fees and operating expenses are unavailable, so net profit cannot be calculated. The data has no campaign assignment or counterfactual for measuring promotion impact.
- Use integer cents. Rank the largest gross profit declines first, then break ties by SKU. If any matched cost is missing, rank by net sales change and keep known SKU profits visible. Compare only SKUs present in both weeks. Missing rows never count as zero.
- Require all four SKUs and complete costs for either type of follow-up. A business-wide decline is material at $1 or more **and** at least 10% of the absolute prior gross profit. With a zero baseline only the dollar floor applies. This is separate from the margin rule, which measures percentage points.
- If net sales rise and gross profit falls materially, review the largest product loss even without a product warning. With flat or falling net sales and a material decline, open **Check business totals** to reconcile the change across all four products.
- Outside the higher-sales review, the product follow-up picks the largest loss with its own yellow returns or margin finding. A red stock finding still comes first in the queue. Open the named product’s evidence to focus its source rows without changing the ranking.
- For either scope, add later minus earlier discounted sales, earlier minus later refunds, and earlier minus later net COGS. Check the most negative contribution first, including ties. These amounts explain the arithmetic. They cannot establish a promotion effect or a supplier price change.
- **Copy weekly summary** writes the dates, supported changes or latest totals, applicable checks and missing inputs as plain text to your clipboard. If clipboard access fails, select the text manually. Missing costs include the SKU, date and CSV row number. Raw rows and filenames stay out of the summary. Opening a new reporting week closes prior evidence.

### Is this product’s gross profit falling again?

Open a fresh signed-out guest. Under **Product follow-up**, the two starting weeks show **Limited history**. For a reproducible three-week comparison, use **Apply weekly import** for each file below in order. Keep the suggested mapping.

1. [June 21](../client/public/samples/week-2026-06-21.csv) is also the download offered in the demo.
2. Import [June 28](../sample-data/weekly-history/week-2026-06-28.csv).
3. Import [July 5](../sample-data/weekly-history/week-2026-07-05.csv).

STOCK shows **Repeat decline**. Press Enter on **Open STOCK gross profit evidence**. The three Sundays show $114 → $90 → $40, changes of −$24 and −$50. Each amount refers to row 2 of its own weekly CSV. The red stock alert still opens separately. In the comparison, RETURNS shows **Recovering** for $115 → $100 → $120. **Stabilized** means gross profit fell and then stayed equal to the cent. For example, $1 → −$1 → −$1 qualifies. Flat profit across all three weeks and missing earlier costs produce no such label. These labels describe past figures only.

Change the June 21 STOCK cost from 166 to 200 and reselect that week. Cancel once to keep the old figures. After confirmation the series becomes $80 → $90 → $40. **New decline** means the first change was flat or positive. The current −$50 check stays the same. **Copy weekly summary** includes the two signed changes for a supported product check.

For an incomplete example, start over and import only June 28 and July 5. The brief asks for June 21. It never substitutes June 14 or another product. A missing earlier cost also limits history, while a measured zero is valid. History describes gross profit dollars for the selected SKU. It does not change the two-week totals, review thresholds or exception priority.

### Reusable test cases

| Synthetic input | Expected decision |
| --- | --- |
| June 7 → 14 seed | Net sales $1,120 → $1,080. Gross profit $560 → $540. RETURNS accounts for the decline. Check STOCK first for supply risk. |
| Import the June 21 download with the suggested mapping | Sales rise $40 as recorded refunds fall. Net costs rise $95, so gross profit falls $55. Review STOCK (−$26), UNKNOWN (−$24), RETURNS (−$5), CONTROL ($0). |
| Repeat the same amounts a week later | Both changes are zero. No profit review. |
| Clear STOCK cost | Keep net sales. Mark the affected profit unavailable and request the missing cost. |
| Omit two SKUs or skip a week | Label a matched subset. With no adjacent pairs, request missing rows. Neither case triggers a business alert. |
| Net sales rise one cent from a $100 prior gross profit | A $10 profit drop qualifies. A $9.99 drop does not. |
| Higher net sales with zero or −$100 prior gross profit | The minimum declines are $1 and $10 respectively. |
| STOCK falls $100 with stable margin, RETURNS falls $75 with margin 25% → 10%, total profit rises $150 | STOCK ranks first. Open RETURNS and check its $375 → $450 cost. |
| Four products each at $500 sales, zero refunds and $375 cost, then $400 cost | Flat net sales. Business gross profit $500 → $400. Net COGS contributes −$100. |
| June 14 then 28, or adjacent weeks with disjoint SKUs | Request June 21 in the first case and matching products in the second. Keep only latest totals. |
| A blank cost and a measured zero | Identify the blank by SKU, week and CSV row. Keep the measured zero. |

Run the client tests for the cents and coverage cases and the guest browser suite below for the weekly workflow.

## Can I use my Shopify exports?

**For the guest exception queue, use the included synthetic week.** Its file chooser expects one complete week per file and one row per known demo SKU. Renaming columns saves a mapping; it cannot group order lines, join inventory locations, or establish when stock was counted. The weekly route keeps its data in the page and reads no records from workspace imports or Shopify sync.

**For a read-only stock snapshot**, open **Shopify inventory preview** on the guest page. Choose **Use sample inventory** or select a synthetic English All states CSV. Select one location and enter the date the stock was counted. **Preview counts** shows current on-hand and available units for unique demo SKUs at that location. A missing count or ambiguous match rejects the selected snapshot. Changing the file, location or date clears the displayed result. The preview runs independently of weekly imports.

**One file, two locations.** Select the [synthetic location review](../sample-data/shopify/location-review.csv) in the weekly picker. Open the inventory preview with Enter. This replaces any previous count preview and focuses the location without another upload. Choose Demo South, enter 2026-06-14 and preview. Confirm the eight weekly rows remain intact.

- STOCK has 420 on hand and 5 available in the south. Another 10 are incoming. Verify receipt independently. Compare locations for STOCK to see 424 on hand and 2 available across the two reported locations. Check Demo North first because its available count is −3. The sum cannot guarantee fulfillment at either location.
- RETURNS has 4 on hand but only 3 accounted for by its states. Verify CSV line 3. Demo North has no RETURNS record, so the comparison withholds totals for this SKU.
- Use the same count date only for locations from the same dated snapshot. There is no automatic freshness check. Optional committed, unavailable and incoming units accept nonnegative safe integers or blanks. Incoming never enters the balance. An absent column remains unknown.


**For order records in a signed-in workspace**, open **Imports → Orders**, choose a sanitized CSV, then select **Apply suggestions** and inspect the preview. For an English Shopify Orders file with Name, Lineitem SKU and Lineitem quantity, the suggestions identify the order number, order date, source, order total and available line identifiers, quantities and prices. A suggested column still has to pass validation.

- An order-summary import accepts one row per unique order, a verified calendar date in YYYY-MM-DD format, a channel and an order total. Omit item fields for summaries. Shopify timestamps need a deliberate reporting-date choice. Review the channel: raw web and pos source values fall back to OTHER unless explicitly translated. Preserve the order total once.
- A multi-item Shopify order spans rows with repeated order identity and sparse order-level values. TillTally rejects duplicate order numbers. A TillTally item also requires a line total and unit cost. Never copy the order total or a refund into those fields. Skipping failed lines does not reconstruct the order. In the Shopify Orders file, Location identifies the point of sale; fulfillment location is a separate fact. [Shopify Orders CSV definitions](https://help.shopify.com/en/manual/fulfillment/managing-orders/exporting-orders)
- Signed-in CSV import offers Orders and Products. The Products path needs SKU, name and cost. For the illustrated inventory layouts, Products maps only SKU and Title. An inventory export alone does not supply cost or a dated weekly snapshot. Shopify’s All states export gives current on-hand units per location; Available counts sellable units. The Available-only layout puts locations in separate columns. Preserve the location and capture date and use the intended inventory state. On hand (new) is an adjustment input. [Shopify inventory CSV definitions](https://help.shopify.com/en/manual/inventory-and-locations/setup/inventory-csv)

For the weekly rules, ordered quantity does not establish units shipped in each reporting week. Order-level refunds do not identify returned units, SKU or return date. Net merchandise sales and COGS require discount, refund and cost attribution; supplier lead time needs its own source. Missing evidence cannot justify a normal result. Connected Shopify sync is a separate authenticated API path and was outside this synthetic CSV check.

The [invented order and inventory fixtures](../sample-data/shopify) retain the relevant export columns and omit customer details. The order fixture has two lines for one sale. The same SKU in the inventory fixtures has 8 and 2 on hand at two locations, with only 5 and 1 available to sell.

## Reproduction and rollback

Install dependencies with `npm ci`, install Chromium with `npx playwright install chromium`, then run `npx playwright test -c playwright.demo.config.ts weekly-exceptions.spec.ts`. The existing Pages release workflow checks the recorded legacy dashboard and the weekly guest journey before publishing.

If a release fails acceptance, leave the issue open. Restore the last independently verified Pages version by reverting the affected demo PR through the ordinary reviewed PR and CI process. The repository owner can unpublish the Pages demo if immediate removal is necessary.

## Find a loss hidden by store growth

Start a fresh guest session and import [the June 21 growth scenario](../sample-data/weekly-review/growth.csv) in place of the regular June 21 download. The starting samples remain unchanged.

- Store gross profit goes from $540 to $721. STOCK falls from $140 to $130 even though its margin stays at 50%. RETURNS also falls, by $5.
- Expand **STOCK gross profit −$10.00**. Discounted sales contribute −$20, refunds $0 and lower net COGS +$10. Check the sales records first. These contributions explain the arithmetic without establishing why sales changed.
- Select **Compare SKUs and check the calculation** for both weeks of net sales, actual gross profit and source rows. Change STOCK sales to 300 and cost to 150 and upload again. Under **Check changed product totals**, verify the proposed $130 → $150 before confirming. The largest remaining decline moves to RETURNS.
- When a brief shortcut moves focus to an exception, press Escape on that row or Tab to **Back to weekly brief**. Either action closes the evidence and restores focus.

For a failed upload, export a UTF-8 CSV and check that the USD amounts have at most two decimals. Values that would change by a cent during calculation or display are rejected before any rows are saved.

### Stock sheet for the selected week

In Exceptions, expand **Weekly stock sheet**. June 14 has 108 net units shipped and USD 1,080.00 net sales. Download stock CSV to keep the four SKU rows without copying a report through a text editor. Print stock sheet to print just the dated sheet. Close it to print the ordinary page. Check A4 print preview with default margins and browser headers off.

Apply [the partial weekly sample](../sample-data/weekly-review/stock-sheet.csv) via the weekly CSV picker. Open June 21. Check the older count on RETURNS, −2 units and −$20.01, zero stock on STOCK, missing quantity on UNKNOWN and missing CONTROL. The exported file uses stable English headers and machine-readable statuses. Empty counts stay empty. The missing SKU list repeats on each reported row. Source lines are scoped to their input file. The CSV is a report, not an inventory adjustment or a weekly import template. Choose June 14 again and confirm historical wording and the original four rows. Neither the location preview nor its requested quantities enter the weekly sheet.

### Physical stock take

Use [the synthetic location review](../sample-data/shopify/location-review.csv) under Shopify inventory preview. Select Demo South and 2026-06-14, preview and open **Physical stock take**. Start with two outstanding rows. Enter 420 for STOCK. Choose **Show items to count** and type 0 for RETURNS. That row now belongs in **Recount differences**, with 0 − 4 = −4. Confirm movement records before drawing conclusions. A difference is relative to the file only.

The visible list stays fixed until you select a filter again. The counters update as you type. Clear RETURNS to leave it uncounted. Download all count rows to retain the original line numbers and see both records even from a filtered list. Unusable entries export as invalid with no quantity. The location has a fixed text prefix. This review file is not a Shopify upload template. Changing the source file, date or location clears the draft counts. Reset and reload clear them too. Only rows in the selected sample export are covered.

### Available by location

In Exceptions expand **Available by location** below Shopify inventory preview. Use sample available quantities, select Demo North and Demo South, enter 2026-06-14 and check. Expect 5 and 1 available, totaling 6 for these columns. If you chose the file in the All states picker, follow **Open this file in Available by location** and use the same file without another upload.

Choose [available-review.csv](../sample-data/shopify/available-review.csv), select both sites and enter the date again. Filter **Not stocked** for STOCK at North. South’s zero is excluded. Filter **Missing, invalid or negative** for the blank and −1 on RETURNS. Only the unfiltered view offers totals and only for fully numeric selections. This sample requires one unique catalog SKU per row and synthetic location headers starting with Demo and a space, followed by an English letter or digit, using English letters, digits, spaces or hyphens. Select only actual location columns. It makes no assignment or inventory changes.

### Proposed stock and later records

Use the All states picker for [planned.csv](../sample-data/shopify/planned.csv). Select Demo South on 2026-06-14 and preview. In **Proposed on-hand changes**, look for two changes, one unchanged target and one blank. Filter to edits and check the zero for STOCK, without changing its recorded eight or the five available.

Choose [observed.csv](../sample-data/shopify/observed.csv) inside the comparison and use 2026-06-15. Compare recorded counts and review unmatched targets. STOCK still shows eight on the later line 4. RETURNS matches seven on line 2. CONTROL has no later row. UNKNOWN had no target. The later Demo North count is unrelated. Check skipped lines, export scope and movements. A match or difference alone cannot establish what happened to an import. Dates are user-supplied. Same-day files require the reviewer to confirm their order.

Only compare synthetic All states exports with explicit SKU, Location, Available (not editable) and On hand (current). The original file must also have On hand (new). This is a whole-number comparison, not full import validation. The app never submits or changes inventory.

### Non-sale removals

In Exceptions, expand Non-sale removals and use the sample. Select damage and then Demo South. The June 14 review should show two records, three units and USD 6.03. Download the filtered CSV to check the original signed quantity changes and source lines. Choose all locations to include the missing cost on line 4. The full cost is unavailable. Choose the prior week to check the June 7 event without mixing in June 8. Filters persist when the reviewed week changes. Reset clears the file.

Use [the synthetic ledger](../sample-data/weekly-review/removals.csv) as a template. Supply an EX- reference followed by 1–12 digits, UTC date, demo SKU, Demo site, one of damaged, donation or promotion, and a strictly negative whole change in on-hand quantity. Use an event-specific USD unit cost to two decimal places or leave blank. Include only recorded decreases. This format does not handle offsetting corrections, state transfers or unmodified platform exports. A download is a review file, not a new sales import.

### My stock minimums

On June 14 open **My stock minimums** with Enter. Set STOCK to 15 and CONTROL to 40. Check STOCK first (40 → 12, three below) and see CONTROL at the minimum both weeks. The standard cover alert still applies separately. Try RETURNS at zero and import `sample-data/weekly-review/stock-sheet.csv`. On June 21 verify RETURNS (old count) and CONTROL (missing row). STOCK at zero still triggers a minimum of zero. Clear an input to stop watching that SKU. The same limits apply when looking back. Reset or reload clears them. This local check does not send alerts or suggest order sizes.

### Check a planned discount

Under the weekly decisions open **Check a planned discount** and choose **Use sample prices**.
With a 25% discount each USD 20 item sells for USD 15. Review STOCK first (USD 16 cost, USD 1 loss), UNKNOWN (needs cost), CONTROL (at cost), then RETURNS (explicit zero cost). Change the discount to 20% and STOCK breaks even. At 100%, the margin percentage is unavailable because the discounted price is zero. Clear the scenario and confirm the original eight weekly rows and USD 1,080 net sales are unchanged. The four price pairs are independent examples, not historical order prices or a checkout integration.

### Compare list margins

In **Check a planned discount**, enter STOCK at USD 30 with USD 18 cost, and UNKNOWN at USD 40 with no cost. Open **Compare list margins**. The 40% goal gives cost ceilings of USD 18 and USD 24. **Show matches only** keeps STOCK. Set the goal to 60% and neither qualifies. Show all again to see USD 12 and USD 16 ceilings. Check the empty cost above. Changing the discount affects only the promotion, never the list-price ranking. Clear the scenario when finished.

### Check a transfer before moving stock

In Shopify inventory preview choose `sample-data/shopify/transfer.csv`, Demo B and 2026-06-14. Preview counts and open **Check a transfer**. Choose Demo A as the source. Enter 5 for minimum, 10 for maximum and 3 to keep at the source. STOCK shows 5 to review (Demo A 8 → 3 and Demo B 3 → 8). Its 20 incoming at Demo A do not increase the amount. CONTROL at minimum stays unchanged. Check RETURNS and UNKNOWN before moving anything. Lower the reserve to 1 to see STOCK reach 10. Confirm counts, open transfers, destination and timing outside this demo. It cannot move stock.

### Compare availability at two dates

In **Available by location**, choose `sample-data/shopify/change-start.csv`, check Demo North and Demo South for June 14, 2026, then **Keep for comparison**. Choose `change-end.csv` from the same folder. Check both locations for June 21. With a limit of 1 the only new low is STOCK in Demo North (2 → 1). Choose **Zero to positive** for Demo South (0 → 1). STOCK's two-location total is unchanged. Verify three other source cells separately. Set the limit to zero to find UNKNOWN in Demo South (1 → 0). Forget the comparison after review. The two dates describe observations only.

### Look back from zero stock

Import `sample-data/weekly-review/stock-sheet.csv` and open **Weekly stock sheet** for June 21. STOCK's zero links back by date and line to 12 on June 14, starting sample line 2. The fraction counts zero observations over all Sundays since that positive count. See `zeroHistory.spec.ts` for a skipped Sunday, a later positive count and historical review. Missing dates prevent a claim of continuous absence.
