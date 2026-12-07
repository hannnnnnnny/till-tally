# Weekly retail exceptions demo

Open the [synthetic demo](https://hannnnnnnny.github.io/till-tally/) or watch the [31-second independent walkthrough](https://hannnnnnnny.github.io/till-tally/verification/weekly-exceptions.mp4).

The guest workspace opens with four synthetic SKUs over two weeks. STOCK has 12 units and ships 4 per day, giving 3 estimated days of cover against a 7-day lead time. RETURNS rose from 0/28 to 4/28. UNKNOWN lacks supplier lead time. CONTROL meets the normal criteria and stays out of the queue.

Open a product to check the arithmetic and matched CSV rows. Download the next synthetic week and import it. The mapping stays in this tab for subsequent weekly uploads. A duplicate or invalid row rejects the entire file. Reset restores the eight seeded rows; reloading also clears guest changes.

The walkthrough was recorded from an isolated build by the independent reviewer. The mobile check used a separate 375 × 812 guest. Coverage includes keyboard access, mapping reuse, atomic rejection, cross-guest isolation and file limits. The [milestone tracker](https://github.com/hannnnnnnny/till-tally/issues/238) links the individual PRs, CI and published-browser result.

This portfolio demo uses synthetic weekly USD aggregates and a four-SKU catalog. Cover estimates assume the current shipping rate continues. Rows and mappings stay in page memory. It collects no evidence of real-store demand.

## Reproduction and rollback

Install dependencies with `npm ci`, install Chromium with `npx playwright install chromium`, then run `npx playwright test -c playwright.demo.config.ts weekly-exceptions.spec.ts`. The existing Pages release workflow checks the recorded legacy dashboard and the weekly guest journey before publishing.

If a release fails acceptance, leave the issue open. Restore the last independently verified Pages version by reverting the affected demo PR through the ordinary reviewed PR and CI process. The repository owner can unpublish the Pages demo if immediate removal is necessary.
