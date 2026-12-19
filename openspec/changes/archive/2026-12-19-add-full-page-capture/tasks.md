# Tasks

## 1. Core (`src/core/`)

- [x] 1.1 Implement `canvasHeight(pageHeight, scale, imageWidth)` in `src/core/full-page.ts`: `round(pageHeight × scale)` capped at 32,767 and at `floor(268435456 / imageWidth)`, with `capped: boolean`. Verify: `npx vitest run src/core/full-page.test.ts`.
  - tdd: yes — pure arithmetic with exact expected heights.
  - Accept: 3000 CSS at scale 2 and width 2000 gives `{ height: 6000, capped: false }`; 20,000 CSS at scale 2 gives `{ height: 32767, capped: true }`; a 10,000-wide image caps at 26,843.
  - red: `npx vitest run src/core/full-page.test.ts` → `AssertionError: expected { height: +0, capped: false } to deeply equal { height: 6000, capped: false }`
  - note: the wide-image case first used a 20,000-CSS page, which is under the 26,843 cap; the test now uses 30,000.
- [x] 1.2 Implement `screenOffsets(height, viewportHeight, scale)` in `src/core/full-page.ts`: CSS offsets from `0` in steps of `viewportHeight` until `height` device rows are covered. Verify: same test file.
  - tdd: yes — pure function.
  - Accept: 3000 CSS high at scale 1 with a 1000 viewport gives `[0, 1000, 2000]`; 2500 gives `[0, 1000, 2000]`; 800 gives `[0]`; a capped height stops the list at the cap.
  - red: `npx vitest run src/core/full-page.test.ts` → `AssertionError: expected [] to deeply equal [ +0, 1000, 2000 ]`
- [x] 1.3 Implement `stitchSlice(scrollY, scale, coveredRows, imageHeight, outputHeight)` in `src/core/full-page.ts`: the source `y`, destination `y` and row count of a capture, skipping rows already drawn and rows past the output. Verify: same test file.
  - tdd: yes — pure function; the overlap of the last screen is the case to get right.
  - Accept: the first screen draws all its rows at 0; a last screen clamped to `scrollY` 1500 on a 2500-high page with a 1000 viewport draws only rows 500–999 of its capture at 2000; at scale 2 every value doubles; a capped output cuts the last slice.
  - red: `npx vitest run src/core/full-page.test.ts` → `AssertionError: expected null to deeply equal { sourceY: +0, destY: +0, rows: 1000 }`
- [x] 1.4 Implement `nextCaptureDelay(lastCaptureAt, now)` and `MIN_CAPTURE_GAP_MS = 500` in `src/core/full-page.ts`. Verify: same test file.
  - tdd: yes — pure arithmetic.
  - Accept: no earlier capture gives 0; 200 ms after the last gives 300; 600 ms after gives 0.
  - red: `npx vitest run src/core/full-page.test.ts` → `AssertionError: expected -1 to be 300 // Object.is equality`
- [x] 1.5 Add `"entire"` to `Mode` in `src/core/mode.ts`. Verify: `npm run typecheck`.
  - tdd: no — a type; the menu and command tests in section 4 cover it.
  - checked: `npm run typecheck` passes with `"entire"` added.

## 2. Page script (`src/full-page/`)

- [x] 2.1 Implement `preparePage()`, `scrollPage(y, hideFixed)` and `restorePage()` in `src/full-page/page.ts`, each self-contained, sharing state on a `window` property: save scroll position and changed inline styles; `scroll-behavior: auto` and `scrollbar-width: none` on the root; hide `fixed` and `sticky` elements with `visibility: hidden !important` when asked; wait two animation frames after a scroll; return `{ pageHeight, viewport }` and the real `scrollY`; restore everything. Verify: `npx vitest run src/full-page/page.test.ts` (jsdom, `scrollTo` and `requestAnimationFrame` stubbed).
  - tdd: yes — jsdom shows the styles set and restored and the scroll calls made.
  - Accept: after `preparePage` the root has `scrollbar-width: none` and `scrollTo(0, 0)` was called; `scrollPage(500, true)` hides a fixed and a sticky element and returns `scrollY`; `scrollPage(0, false)` hides nothing; `restorePage` brings back the original inline styles, including an element's own `visibility`, and the original scroll position.
  - red: `npx vitest run src/full-page/page.test.ts` → `AssertionError: expected { pageHeight: +0, viewport: { …(2) } } to deeply equal { Object (pageHeight, viewport) }`
  - note: hidden elements are scanned on every screen after the first, not once, because some pages fix their header only after it scrolls away.

## 3. Chrome adapter (`src/chrome/`, `test/`)

- [x] 3.1 Extend `test/fake-chrome.ts`: `executeScript` calls a per-function stub (`onInject(func, handler)`) and returns its result; `tabs.get(id)`; `switchTab()` makes the capturing tab inactive; badge texts are recorded in order. Verify: `npx vitest run test/fake-chrome.test.ts`.
  - tdd: yes — the smoke test asserts the new fake behaviour first.
  - Accept: a stubbed injection returns its value; `tabs.get` reflects `switchTab`; `badgeHistory` lists every text set.
  - red: `npx vitest run test/fake-chrome.test.ts` → `TypeError: fake.onInject is not a function`
  - note: no `switchTab()` helper; tests set `tab.active = false` on the fake's tab, which `tabs.get` reads.
- [x] 3.2 Implement `createStitcher(width, height)` in `src/chrome/stitch.ts`: `add(dataUrl, slice)` decodes with `createImageBitmap` on the slice and draws at once; `toDataUrl()` encodes the PNG with `bytesToDataUrl`.
  - tdd: no — `createImageBitmap` and `OffscreenCanvas` are not in jsdom; checked by hand in 5.1.
  - implemented; the drawing is checked by hand in 5.1, and `captureEntirePage` is tested with it mocked.
  - checked 2026-12-19 by the operator: the saved PNG is one tall image with no gap, no repeated strip and no scrollbar (see 5.1).
- [x] 3.3 Implement `captureEntirePage(tab, now, wait)` in `src/chrome/full-page.ts`: refuse blocked pages; `preparePage`; for each offset `scrollPage`, wait `nextCaptureDelay`, check `tabs.get` still active on the same address, capture, set the badge count, `stitchSlice` into the stitcher; `restorePage` in `finally`; save with `savePng`; return `"saved" | "capped" | "refused" | "busy"`. Verify: `npx vitest run src/chrome/full-page.test.ts` with `./stitch` mocked and `wait` recording delays.
  - tdd: yes — the fake records injections, captures, badge texts and downloads.
  - Accept: a 3-screen page makes 3 captures, waits at least 500 ms between them, shows badges "1", "2", "3" then "", saves one file and restores the page; a page that fits makes 1 capture; switching tabs after the first capture saves nothing, restores the page and returns `"refused"`; a refused injection or capture returns `"refused"`; a capped height saves and returns `"capped"`; a call while one runs returns `"busy"` and changes nothing.
  - red: `npx vitest run src/chrome/full-page.test.ts` → `AssertionError: expected 'refused' to be 'saved' // Object.is equality`

## 4. Wiring, menu, manifest, docs

- [x] 4.1 Route `entire` in `src/background.ts`: `captureActiveTab("entire")` calls `captureEntirePage`; `"refused"` and `"capped"` call `flagRefused`; add `"capture-entire-page": "entire"` to `COMMANDS`; accept `entire` in `isCaptureRequest`. Verify: `npx vitest run src/background.test.ts`.
  - tdd: yes — fake chrome drives the message and the command.
  - Accept: the popup message with `mode: "entire"` and the `capture-entire-page` command each start one entire-page capture; a blocked page shows "!".
  - red: `npx vitest run src/background.test.ts` → `AssertionError: expected [] to have a length of 1 but got +0`
  - note: `src/background.test.ts` mocks `./chrome/full-page`, so the routing is tested on its own: `"refused"` and `"capped"` show "!", `"saved"` and `"busy"` do not.
- [x] 4.2 Add "Entire page" to `MODES` in `src/popup/render.ts`, after "Selection". Verify: `npx vitest run src/popup/render.test.ts`.
  - tdd: yes — the menu test lists the three labels and both states.
  - Accept: three buttons in order; all disabled on a blocked page; picking the third calls back with `"entire"`.
  - red: `npx vitest run src/popup/render.test.ts` → `AssertionError: expected [ 'Visible part', 'Selection' ] to deeply equal [ 'Visible part', 'Selection', …(1) ]`
- [x] 4.3 In `public/manifest.json`, add `capture-entire-page` with suggested key `Alt+Shift+F` and description "Capture the entire page", and set `minimum_chrome_version` to `121`. Verify: `npm run build` and read `dist/manifest.json`.
  - tdd: no — configuration, read after the build.
  - Accept: three commands with V, S and F; no new permission; no `host_permissions`.
  - checked: `dist/manifest.json` has `minimum_chrome_version` 121, permissions `activeTab`, `downloads`, `scripting`, no `host_permissions`, and commands on Alt+Shift+V, S and F. The built `preparePage`, `scrollPage` and `restorePage` were run on their own from their source text in jsdom: they measured, hid a fixed header and restored it.
- [x] 4.4 Update `README.md`: Entire page no longer "coming next", its shortcut row, a line on what happens during the capture (the page scrolls by itself, the button counts screens, inner scroll panels not yet), the `scripting` row covering the page script, the minimum Chrome version, and the status line. Verify: read the rendered README.
  - tdd: no — documentation.
  - checked: modes list, shortcut row, entire-page paragraph, `scripting` row, Chrome 121 and status read correctly.

## 5. Integration check

- [x] 5.1 Manual pass on a loaded build against every scenario in `specs/full-page-capture/spec.md` and `specs/page-capture/spec.md`, on Linux, at page zoom 100% and 200%: a long article, a page with a fixed header (github.com), a page that fits in the window, a page scrolled halfway before the capture, a tab switch mid-capture, a page past the canvas limit, Alt+Shift+F pressed twice, and the PDF viewer. Check the PNG for gaps, repeated strips and a scrollbar.
  - tdd: no — manual integration in a real Chrome.
  - checked 2026-12-19 by the operator on Linux, after reloading the extension, every item of the checklist given with the pull request passed: menu order; a long article scrolled by itself, with the badge counting screens and the page returned to where it was; one PNG with no gap, repeated strip or scrollbar; a fixed header (github.com) once at the top; a page that fits gives one capture; a page scrolled halfway returns there; page zoom 200%; a tab switch saves nothing, shows "!" and restores the page; a page past the canvas limit saves its top with "!"; Alt+Shift+F twice gives one file; the PDF viewer and `chrome://` pages show "!" from the shortcut, and `chrome://extensions` greys out all three modes in the menu.
- [x] 5.2 Confirm no network use and no host permission: DevTools Network on the worker and the page during a capture; `chrome://extensions` shows no site access request.
  - tdd: no — observed in DevTools and Chrome's extension page.
  - checked 2026-12-19 by the operator: no network request during a capture; `chrome://extensions` shows no site access request.
- [x] 5.3 `npm run typecheck`, `npm test` and `npm run build` pass; `ci` is green on the pull request.
  - tdd: no — the CI run is the check.
  - checked 2026-12-19: `ci` read `success` on pull request #3 at `9402b16` (openspec-wait-ci verdict green, merge state `CLEAN`).

## Workflow follow-up

- Open the pull request, verify `ci` green on its head, archive the change, verify the apply, merge on explicit request.
