# Tasks

## 1. Core (`src/core/full-page.ts`)

- [x] 1.1 Implement `deviceArea(area, scale, image)`: the CSS area times `scale`, each edge rounded, clipped to the image. Verify: `npx vitest run src/core/full-page.test.ts`.
  - tdd: yes — pure arithmetic with exact expected rectangles.
  - red: `npx vitest run src/core/full-page.test.ts` → `AssertionError: expected { x: +0, y: +0, width: +0, height: +0 } to deeply equal { x: +0, y: +0, width: 1600, …(1) }`
  - note: the first panel case put a 600-wide panel at x 250 in an 800-wide window, past its edge; moved to x 150.
  - Accept: the whole 800×600 window at scale 2 on a 1600×1200 image gives `{ x: 0, y: 0, width: 1600, height: 1200 }`; a panel `{ x: 150, y: 64, width: 600, height: 536 }` gives `{ x: 300, y: 128, width: 1200, height: 1072 }`; an area past the image's edge stops at it.
- [x] 1.2 Refactor `stitchSlice(scrollY, scale, coveredRows, area, outputHeight)` to take the device area instead of the image height and return `{ sourceX, sourceY, width, destY, rows }`, with `sourceY` offset by the area's top. Update its existing tests to pass the full-image area. Verify: same test file.
  - tdd: yes — the panel case fails first; the existing cases must keep their results with the full-image area.
  - red: `npx vitest run src/core/full-page.test.ts` → `AssertionError: expected { sourceY: +0, destY: +0, rows: NaN } to deeply equal { sourceX: +0, sourceY: +0, …(3) }`
  - Accept: the existing first-screen, clamped-last-screen, scale-2 and capped cases give the same rows with `sourceX: 0` and the image's width; a panel area at `y: 128` shifts `sourceY` by 128 and sets `sourceX` and `width` to the area's.

## 2. Page script (`src/full-page/page.ts`)

- [x] 2.1 In `preparePage`, keep the page when `scrollHeight` exceeds `innerHeight`; otherwise pick the scrollable element (`overflow-y` `auto`, `scroll` or `overlay`, `scrollHeight > clientHeight`) with the largest visible area, save its `scrollTop`, `scroll-behavior` and `scrollbar-width`, set them to `auto` and `none`, scroll it to the top, and return `{ pageHeight, viewport, area }` with the panel's content height and content-box area clipped to the window. For the page, `area` is the whole window. Verify: `npx vitest run src/full-page/page.test.ts` (jsdom, sizes and rectangles stubbed per element).
  - tdd: yes — jsdom with stubbed sizes shows which element is picked and the styles and scroll set.
  - red: `npx vitest run src/full-page/page.test.ts` → `AssertionError: expected { pageHeight: 600, viewport: { …(2) } } to deeply equal { pageHeight: 1608, …(2) }`
  - Accept: a page taller than the window returns the window area and touches no panel; a fitting page with a 200-wide sidebar and a 600-wide list, both scrolling, picks the list and returns its content height and area; a fitting page with no scrolling panel returns the window area.
- [x] 2.2 Make `scrollPage(y, hideFixed)` set `scrollTop` on the chosen panel when there is one and return its real `scrollTop`; make `restorePage` put back the panel's `scrollTop` and styles. Verify: same test file.
  - tdd: yes — the panel's `scrollTop` and styles are readable in jsdom.
  - red: `npx vitest run src/full-page/page.test.ts` → `AssertionError: expected +0 to be 536 // Object.is equality`
  - note: hiding fixed and sticky elements now skips the panel and every element that holds it, or a fixed app shell would hide the panel itself; covered by its own test.
  - Accept: `scrollPage(500, false)` on a panel page sets the panel's `scrollTop` to 500 and leaves the window where it is; `restorePage` brings back the panel's `scrollTop`, `scroll-behavior` and `scrollbar-width`; the page case behaves as before.

## 3. Chrome adapter (`src/chrome/`)

- [x] 3.1 Change `createStitcher` in `src/chrome/stitch.ts` to decode `createImageBitmap(blob, sourceX, sourceY, width, rows)` from the slice.
  - tdd: no — `createImageBitmap` and `OffscreenCanvas` are not in jsdom; checked by hand in 5.1.
  - result: the cropped screens joined without a gap or a repeated row in the 5.1 captures.
- [x] 3.2 In `captureEntirePage` (`src/chrome/full-page.ts`), compute `deviceArea` from the first capture, size the canvas from the area's device width, step the offsets by the area's height, and pass the area to `stitchSlice`. Verify: `npx vitest run src/chrome/full-page.test.ts` with `./stitch` mocked.
  - tdd: yes — the fake records the stitcher's size and slices.
  - red: `npx vitest run src/chrome/full-page.test.ts` → `AssertionError: expected [ [ +0, false ], [ 600, true ], …(1) ] to deeply equal [ [ +0, false ], [ 536, true ], …(1) ]`
  - note: screens step by the device rows one capture holds, divided by the scale, so rounding at a fractional zoom never leaves a gap.
  - Accept: a panel 600 wide and 536 tall at `x: 150, y: 64` with 1608 rows of content, at scale 2, creates a 1200×3216 stitcher and slices with `sourceX: 300` and `sourceY` from 128; the existing page tests keep their sizes and slices.

## 4. Docs

- [x] 4.1 Update `README.md`: Entire page now handles pages that scroll an inner panel (the largest one, its content only), panels inside frames are not supported, and the status line. Verify: read the rendered README.
  - tdd: no — documentation.

## 5. Integration check

- [x] 5.1 Manual pass on a loaded build against every scenario in `specs/full-page-capture/spec.md`, on Linux, at page zoom 100% and 200%: Nextcloud Files with a long folder, Gmail's inbox, a page that scrolls itself (github.com) unchanged, a panel scrolled halfway before the capture, a tab switch mid-capture. Check the PNG for gaps, repeated rows, a scrollbar, and the header or sidebar showing.
  - tdd: no — manual integration in a real Chrome.
  - result (2026-12-19, Linux, by the user): all nine hand checks OK — Nextcloud Files and the Gmail inbox captured whole, list only, no header, sidebar or scrollbar; the list picked over the sidebar; sticky rows once; a panel scrolled halfway put back with its scrollbar; github.com unchanged; a tab switch saves nothing; the badge counts and clears; at page zoom 100% and 200%.
- [x] 5.2 Confirm no network use and no host permission: DevTools Network on the worker and the page during a capture; `chrome://extensions` shows no site access request.
  - tdd: no — observed in DevTools and Chrome's extension page.
  - result: no request from the worker or the page during a capture. Chrome lists grabd as allowed on the captured tab only after a click, the temporary `activeTab` grant; no site access is requested.
- [x] 5.3 `npm run typecheck`, `npm test` and `npm run build` pass; `ci` is green on the pull request.
  - tdd: no — the CI run is the check.
  - result: fresh clone of `37a4b0c` passes typecheck, 109 tests and build; `ci` green on PR #5 at `37a4b0c`.

## Workflow follow-up

- Open the pull request, verify `ci` green on its head, archive the change, verify the apply, merge on explicit request.
