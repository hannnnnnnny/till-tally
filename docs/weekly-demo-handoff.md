# Weekly retail exceptions demo

Open the [synthetic demo](https://hannnnnnnny.github.io/till-tally/) or watch the [31-second independent walkthrough](https://hannnnnnnny.github.io/till-tally/verification/weekly-exceptions.mp4).

The guest workspace opens with four synthetic SKUs over two weeks. STOCK has 12 units and ships 4 per day, giving 3 estimated days of cover against a 7-day lead time. RETURNS rose from 0/28 to 4/28. UNKNOWN lacks supplier lead time. CONTROL meets the normal criteria and stays out of the queue.

Open a product to check the arithmetic and matched CSV rows. Download the next synthetic week and import it. The mapping stays in this tab for subsequent weekly uploads. A duplicate or invalid row rejects the entire file. Reset restores the eight seeded rows; reloading also clears guest changes.

The walkthrough was recorded from an isolated build by the independent reviewer. The mobile check used a separate 375 × 812 guest. Coverage includes keyboard access, mapping reuse, atomic rejection, cross-guest isolation and file limits. The [milestone tracker](https://github.com/hannnnnnnny/till-tally/issues/238) links the individual PRs, CI and published-browser result.

This portfolio demo uses synthetic weekly USD aggregates and a four-SKU catalog. Cover estimates assume the current shipping rate continues. Rows and mappings stay in page memory. It collects no evidence of real-store demand.

## Can I use my Shopify exports?

**For the guest exception queue, use the included synthetic week.** Its file chooser expects one complete week per file and one row per known demo SKU. Renaming columns saves a mapping; it cannot group order lines, join inventory locations, or establish when stock was counted. The weekly route keeps its data in the page and reads no records from workspace imports or Shopify sync.

**For a read-only stock snapshot**, open **Shopify inventory preview** on the guest page. Choose **Use sample inventory** or select a synthetic English All states CSV. Select one location and enter the date the stock was counted. **Preview counts** shows current on-hand and available units for unique demo SKUs at that location. A missing count or ambiguous match rejects the selected snapshot. Changing the file, location or date clears the displayed result. The preview runs independently of weekly imports.

**For order records in a signed-in workspace**, open **Imports → Orders**, choose a sanitized CSV, then select **Apply suggestions** and inspect the preview. For an English Shopify Orders file with Name, Lineitem SKU and Lineitem quantity, the suggestions identify the order number, order date, source, order total and available line identifiers, quantities and prices. A suggested column still has to pass validation.

- An order-summary import accepts one row per unique order, a verified calendar date in YYYY-MM-DD format, a channel and an order total. Omit item fields for summaries. Shopify timestamps need a deliberate reporting-date choice. Review the channel: raw web and pos source values fall back to OTHER unless explicitly translated. Preserve the order total once.
- A multi-item Shopify order spans rows with repeated order identity and sparse order-level values. TillTally rejects duplicate order numbers. A TillTally item also requires a line total and unit cost. Never copy the order total or a refund into those fields. Skipping failed lines does not reconstruct the order. In the Shopify Orders file, Location identifies the point of sale; fulfillment location is a separate fact. [Shopify Orders CSV definitions](https://help.shopify.com/en/manual/fulfillment/managing-orders/exporting-orders)
- Signed-in CSV import offers Orders and Products. The Products path needs SKU, name and cost. For the illustrated inventory layouts, Products maps only SKU and Title. An inventory export alone does not supply cost or a dated weekly snapshot. Shopify’s All states export gives current on-hand units per location; Available counts sellable units. The Available-only layout puts locations in separate columns. Preserve the location and capture date and use the intended inventory state. On hand (new) is an adjustment input. [Shopify inventory CSV definitions](https://help.shopify.com/en/manual/inventory-and-locations/setup/inventory-csv)

For the weekly rules, ordered quantity does not establish units shipped in each reporting week. Order-level refunds do not identify returned units, SKU or return date. Net merchandise sales and COGS require discount, refund and cost attribution; supplier lead time needs its own source. Missing evidence cannot justify a normal result. Connected Shopify sync is a separate authenticated API path and was outside this synthetic CSV check.

The [invented order and inventory fixtures](../sample-data/shopify) retain the relevant export columns and omit customer details. The order fixture has two lines for one sale. The same SKU in the inventory fixtures has 8 and 2 on hand at two locations, with only 5 and 1 available to sell.

## Reproduction and rollback

Install dependencies with `npm ci`, install Chromium with `npx playwright install chromium`, then run `npx playwright test -c playwright.demo.config.ts weekly-exceptions.spec.ts`. The existing Pages release workflow checks the recorded legacy dashboard and the weekly guest journey before publishing.

If a release fails acceptance, leave the issue open. Restore the last independently verified Pages version by reverting the affected demo PR through the ordinary reviewed PR and CI process. The repository owner can unpublish the Pages demo if immediate removal is necessary.
