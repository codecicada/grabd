# Tasks

## 1. README

- [x] 1.1 Add a `## Install` section to `README.md`, between the intro and `## What it does`, linking https://chromewebstore.google.com/detail/grabd/enonfdbgcnhdhodgomkpicmgdocnhbah (no query string).
  - tdd: no — documentation; no behaviour to test.
  - Verify: `grep -c '^## Install' README.md` prints 1, and `grep -c 'detail/grabd/enonfdbgcnhdhodgomkpicmgdocnhbah)' README.md` prints 1.
  - Accept: the link opens the grabd listing; the sections around it are intact.
- [x] 1.2 Remove the `## Status` section from `README.md`.
  - tdd: no — documentation; no behaviour to test.
  - Verify: `grep -c '^## Status' README.md` prints 0, and `grep -c 'Next is the Chrome Web Store' README.md` prints 0.
  - Accept: `## Permissions` is followed directly by `## Build and load locally`.

## 2. Checks

- [x] 2.1 `npm run typecheck` and `npm test` pass, and `ci` is green on the pull request.
  - tdd: no — the CI run is the check.
  - result: locally, typecheck ok and 125 tests passed; `ci` green on `29b76f6` (pull request #8, run 50638039208), merge state `CLEAN`.
