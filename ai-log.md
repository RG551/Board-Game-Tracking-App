# AI use log

One short entry each time AI helped build or review something that matters. Newest first.

## 2026-12-28: test setup for the scoring and stats functions

- **Asked:** Set up the project, types and tests for step 1. R writes the three functions.
- **Made by Claude:** Project setup, types, empty functions, 87 tests and the automated check.
- **Kept:** Waiting for R's review.
- **Wrong:** Two tests used a function that TypeScript did not know in this setup. The tests ran anyway, and the separate type check caught it.
- **Checked:** Claude wrote a throwaway solution outside the repository, and all 87 tests passed against it. All 87 fail on the empty functions. That shows the tests can be passed, not that they catch every mistake.
