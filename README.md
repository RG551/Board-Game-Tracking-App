# Board Game Tracker

An app for iOS, Android and the web where friends record board game results and see their history and stats.

**Status:** step 1 of the [build order](docs/spec.md#11-build-order), the scoring and stats functions. `calculateStats` is written and tested. `scoreResult` and `validateResult` are next, so their tests still fail. There is no app to open yet.

## Run the tests

You need [Node.js](https://nodejs.org) 22 or newer. The automated check uses version 26.

```sh
npm ci                          # install the exact versions in package-lock.json
npm test                        # run every test
npm test -- calculateStats      # run one file
npm run test:watch -- calculateStats   # rerun it each time you save
npm run typecheck               # check types, without running anything
```

The tests do not check types, so run both. If PowerShell on Windows says that running scripts is disabled, type `npm.cmd` instead of `npm`.

## Where things are

| Path | What it holds |
|---|---|
| `src/logic/` | The functions, with no screen code, and their types in `types.ts` |
| `src/logic/__tests__/` | Their tests |
| `docs/spec.md` | What release 1 is, and how to tell each feature works |
| `docs/backlog.md` | Ideas that are not in release 1 |
| `docs/decisions/` | Why the stack was chosen |
| `ai-log.md` | How AI was used, and what was checked |
