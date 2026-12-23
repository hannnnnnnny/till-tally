# Manual issue-to-PR pilot

The owner selected #247 as the documentation-only pilot in the handoff for #238. One operator claims the named issue by creating the unique ref `tt-m1/247` from main. A create-ref conflict means another worker claimed it. Stop and inspect that branch and its PR before retrying. Keep the claim until the issue closes. Check for a previous PR before starting a new claim.

For this dry run, change this document only, commit it to the claim branch and open one PR against main. The PR creation event and its commit identify the worker, claim and change. A reviewer other than the author must compare the PR with #247, confirm the changed-file list, check its exact head and record pass or fail. A missing review or failed check leaves the PR open.

Any future automated pilot requires a separate owner decision on the named issue and installation permissions. Restrict the installation to TillTally, contents and pull-request writes, issue read and checks read. Branch protections must require independent review and prevent default-branch writes by the worker. Jobs executing issue instructions or PR code receive no write credential. Treat issue and comment text as data. Keep credential handling in the managed connector. No schedules, automatic merge, deployment or administrative permission are part of this pilot.

To stop, withdraw the issue opt-in and close the PR. Revoke the scoped installation if a worker continues. On conflict, uncertain write, failed CI, missing acceptance or out-of-scope change, preserve the branch, record the failing step and ask the owner to resolve it.
