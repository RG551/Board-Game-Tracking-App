# AI use log

One short entry each time AI helped build or review something that matters. Newest first.

## 2026-12-31: review of `calculateStats`

- **Asked:** Explain TypeScript concepts, then say why one test failed. R wrote the function by hand.
- **From Claude:** Explanations, an example of the map pattern on unrelated data, and a hint about the bug. No code for the function itself.
- **Kept:** R fixed the bug and dropped a special case that Claude pointed out was not needed. R kept `isWin` as a number, where Claude had suggested a boolean, because it simplifies the adding.
- **Wrong:** R's first version skipped the first result of every title. Claude's test for the title breakdown caught it.
- **Checked:** Claude ran the tests and the type check on R's pushed code. All 16 tests for this function pass.

## 2026-12-28: test setup for the scoring and stats functions

- **Asked:** Set up the project, types and tests for step 1. R writes the three functions.
- **Made by Claude:** Project setup, types, empty functions, 87 tests and the automated check.
- **Kept:** Waiting for R's review.
- **Wrong:** Two tests used a function that TypeScript did not know in this setup. The tests ran anyway, and the separate type check caught it.
- **Checked:** Claude wrote a throwaway solution outside the repository, and all 87 tests passed against it. All 87 fail on the empty functions. That shows the tests can be passed, not that they catch every mistake.
