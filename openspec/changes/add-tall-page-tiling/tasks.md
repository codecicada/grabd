# Tasks

## 1. Core (`src/core/`)

- [x] 1.1 Replace `canvasHeight` in `src/core/full-page.ts` with `imageParts(pageHeight, scale, width)`, returning the part heights in device pixels, each at most `min(32767, floor(268435456 / width))`, the last shorter. Move its tests to the new function. Verify: `npx vitest run src/core/full-page.test.ts`.
  - tdd: yes — pure arithmetic with exact part heights.
  - red: `npx vitest run src/core` → `AssertionError: expected [] to deeply equal [ 6000 ]`
  - Accept: `imageParts(3000, 2, 2000)` is `[6000]`; `imageParts(40000, 1, 1000)` is `[32767, 7233]`; `imageParts(30000, 1, 10000)` is `[26843, 3157]`; `imageParts(20000, 2, 2000)` is `[32767, 7233]`.
- [x] 1.2 Add `splitSlice(slice, parts)`: the pieces of `slice` (whose `destY` counts from the top of the whole image) in each part it crosses, as `{ part, slice }` with `sourceY`, `destY` and `rows` adjusted. Verify: same test file.
  - tdd: yes — pure arithmetic.
  - red: `npx vitest run src/core` → `FAIL src/core/full-page.test.ts > splitSlice > keeps a slice inside one part as it is`
  - Accept: a slice inside part 0 gives one piece unchanged; a slice of 1200 rows at `destY` 32,000 with parts `[32767, 7233]` gives 767 rows into part 0 at 32,000 and 433 rows into part 1 at 0, its `sourceY` 767 rows further down.
- [x] 1.3 Make `fileName(url, date, part?)` in `src/core/file-name.ts` add `-<part>` before `.png` when `part` is given. Verify: `npx vitest run src/core/file-name.test.ts`.
  - tdd: yes — pure string building.
  - red: `npx vitest run src/core` → `AssertionError: expected 'grabd-example.com-2026-12-19-214005.p…' to be 'grabd-example.com-2026-12-19-214005-2…' // Object.is equality`
  - Accept: part 2 of `https://example.com/` at 2026-12-19 21:40:05 is `grabd-example.com-2026-12-19-214005-2.png`; no part gives today's name.

## 2. Chrome adapter (`src/chrome/`, `src/background.ts`)

- [x] 2.1 Give `savePng` in `src/chrome/capture.ts` an optional `part`, passed to `fileName`. Verify: `npx vitest run src/chrome/capture.test.ts`.
  - tdd: yes — the fake records the download's file name.
  - red: `npx vitest run src/chrome src/background.test.ts` → `FAIL src/chrome/capture.test.ts > savePng > adds the part number to the file name of one part`
  - Accept: `savePng(url, tabUrl, now, 3)` downloads under the `-3.png` name; without `part`, today's name.
- [x] 2.2 In `captureEntirePage` (`src/chrome/full-page.ts`), size the work with `imageParts`, keep one stitcher at a time, draw each slice through `splitSlice`, encode a part when its rows are complete, and save all parts at the end, numbered when there is more than one. Drop `"capped"` from `EntireResult` and from `background.ts`. Verify: `npx vitest run src/chrome/full-page.test.ts src/background.test.ts` with `./stitch` mocked.
  - tdd: yes — the fake records stitcher sizes, slices and downloads.
  - red: `npx vitest run src/chrome src/background.test.ts` → `AssertionError: expected 'refused' to be 'saved' // Object.is equality`
  - note: the red came with 1.1, which removed `canvasHeight` while the loop still imported it, so every loop test failed, the new part tests with them; they pass only with the loop rewritten.
  - note: after the last screen, a part that rounding left short is encoded as drawn, so a one-row shortfall never turns a capture into a refusal.
  - Accept: a 1000-wide, 40,000-tall page at scale 1 creates stitchers of 1000×32,767 then 1000×7,233, saves two files named `-1.png` and `-2.png` in that order, and returns `"saved"`; a tab switch after the first part saves nothing; a short page saves one file without a number; no `"capped"` result and no "!" for a tall page.

## 3. Docs

- [x] 3.1 Update `README.md`: a page past Chrome's image size limit is saved as numbered parts; with "Ask where to save each file" on, Chrome asks once per part; the status line. Verify: read the rendered README.
  - tdd: no — documentation.

## 4. Integration check

- [x] 4.1 Manual pass on a loaded build against every scenario in both delta specs, on Linux: a test page 50,000 CSS pixels tall at page zoom 100% and 200% (two and four parts), a page under the limit (one file, no number), a tab switch during the second part, a very wide page. Open the parts in order and check the joins for a gap or a repeated row.
  - tdd: no — manual integration in a real Chrome.
  - result (2026-12-19, Linux, by the user): all OK — a test page of 1000 numbered rows, 50,000 CSS pixels tall, built in the DevTools console, saved as two parts at page zoom 100% and four at 200%, joining row to row with no gap, no repeat and no "!"; a page under the limit saved as one file without a number; a tab switch during the second part saved nothing and showed "!"; a very wide page gave shorter parts with a clean join.
- [x] 4.2 Confirm no network use and no host permission: DevTools Network on the worker and the page during a capture; `chrome://extensions` shows no site access request.
  - tdd: no — observed in DevTools and Chrome's extension page.
  - result: no request from the worker or the page during a capture; no site access requested.
- [x] 4.3 `npm run typecheck`, `npm test` and `npm run build` pass; `ci` is green on the pull request.
  - tdd: no — the CI run is the check.
  - result: fresh clone of `065a010` passes typecheck, 118 tests and build; `ci` green on PR #6 at `065a010`.

## Workflow follow-up

- Open the pull request, verify `ci` green on its head, archive the change, verify the apply, merge on explicit request.
