# Tasks

## 1. Core (`src/core/`)

- [x] 1.1 Implement `selectionRect(start, end, viewport)` in `src/core/selection.ts`: normalise any drag direction, clamp to `0..viewport.width` and `0..viewport.height`, return `null` when width or height is under 4 CSS pixels. Verify: `npx vitest run src/core/selection.test.ts`.
  - tdd: yes — pure function with exact expected rectangles.
  - Accept: down-right and up-left drags give the same rectangle; a drag past an edge stops at it; a 3-pixel drag and a click give `null`.
  - red: `npx vitest run src/core/selection.test.ts` → `AssertionError: expected { x: +0, y: +0, width: +0, height: +0 } to deeply equal { Object (x, y, ...) }`
- [x] 1.2 Implement `cropBox(rect, viewport, image)` in `src/core/selection.ts`: scale by `image.width / viewport.width`, round to whole pixels, clamp to the image. Verify: same test file.
  - tdd: yes — pure arithmetic.
  - Accept: a 100×50 rectangle on an 800-wide viewport and a 1600-wide image gives 200×100; a box at the right edge never exceeds the image.
  - red: `npx vitest run src/core/selection.test.ts` → `AssertionError: expected { x: +0, y: +0, width: +0, height: +0 } to deeply equal { x: 20, y: 40, width: 200, …(1) }`
- [x] 1.3 Implement `dataUrlToBytes(dataUrl)` and `bytesToDataUrl(bytes, type)` in `src/core/data-url.ts`, base64 by hand with `atob`/`btoa` in chunks, no `fetch`. Verify: `npx vitest run src/core/data-url.test.ts`.
  - tdd: yes — round trip on known bytes.
  - Accept: bytes survive a round trip; a 1 MB buffer encodes without a stack overflow.
  - red: `npx vitest run src/core/data-url.test.ts` → `AssertionError: expected '' to be 'data:image/png;base64,iVBORw==' // Object.is equality`

## 2. Chrome adapter (`src/chrome/`, `test/`)

- [x] 2.1 Refactor `src/chrome/capture.ts`: extract `savePng(dataUrl, url, now)` from `captureVisible`, which calls it. Verify: `npx vitest run src/chrome/capture.test.ts` passes unchanged.
  - tdd: no — refactor under the existing tests; the selection path reuses it instead of copying the download call.
  - checked: `npx vitest run src/chrome/capture.test.ts` passes unchanged after the extract.
- [x] 2.2 Extend `test/fake-chrome.ts`: `scripting.executeScript` (recorded; rejects after `refuseInjection()`), `runtime.id`, and `sendMessage(message, sender?)` passing a sender to listeners. Verify: `npx vitest run test/fake-chrome.test.ts`.
  - tdd: no — test support code, checked by its smoke test.
- [x] 2.3 Implement `startSelection(tab)` in `src/chrome/selection.ts`: `"refused"` when `isCapturable` is false or `executeScript` throws; otherwise inject `selectArea` into `tab.id` and return `"started"`. Verify: `npx vitest run src/chrome/selection.test.ts`.
  - tdd: yes — fake records the injection or the refusal.
  - Accept: an ordinary page records one injection; a `chrome://` page and a refused injection record none and return `"refused"`.
  - red: `npx vitest run src/chrome/selection.test.ts` → `AssertionError: expected [] to deeply equal [ { tabId: 1, …(1) } ]`
- [x] 2.4 Implement `src/chrome/crop.ts`: `cropPng(dataUrl, box)` with `createImageBitmap` and `OffscreenCanvas`, returning a PNG data URL.
  - tdd: no — `createImageBitmap` and `OffscreenCanvas` are not in jsdom; checked by hand in 5.1.
  - checked 2026-12-19 by the operator: the saved PNG holds exactly the dragged area, at page zoom 100%, 150% and 200% (see 5.1).
- [x] 2.5 Implement `finishSelection(points, tab, now)` in `src/chrome/selection.ts`: `selectionRect`, `null` saves nothing; else `captureVisibleTab`, `cropBox`, `cropPng`, `savePng`. Verify: same test file, with `cropPng` mocked through `vi.mock`.
  - tdd: yes — fake records capture and download.
  - Accept: a 100×50 selection on an 800-wide viewport crops `{x,y,200,100}` from the fake capture and saves `grabd-<site>-…png`; a 2-pixel drag captures and saves nothing; a refused capture returns `"refused"`.
  - red: `npx vitest run src/chrome/selection.test.ts` → `AssertionError: expected 'cancelled' to be 'saved' // Object.is equality`
  - added: `pngSize(dataUrl)` in `src/core/png.ts` reads the capture's size from its IHDR chunk, for `cropBox`; tdd yes, red: `npx vitest run src/core/png.test.ts` → `AssertionError: expected { width: +0, height: +0 } to deeply equal { width: 1600, height: 1200 }`. The fake's `captureSize` returns a real PNG header (`test/png-header.ts`).

## 3. Overlay (`src/selection/`)

- [x] 3.1 Implement `selectArea()` in `src/selection/overlay.ts`, self-contained (no imports): closed shadow root host, CSSOM styles, dimming and `box-shadow` rectangle, capture-phase pointer, `keydown`, `contextmenu` and non-passive `wheel` listeners; on release remove the host, wait two `requestAnimationFrame`s, send `{ type: "selection", start, end, viewport }`; on cancel remove it and send nothing; a marker stops a second overlay. Verify: `npx vitest run src/selection/overlay.test.ts` (jsdom, `chrome.runtime.sendMessage` stubbed).
  - tdd: yes — DOM events in jsdom give checkable messages and DOM state.
  - Accept: drag then release sends one message with the points and removes the host; Escape, right button and `contextmenu` send none and remove it; `wheel` is `defaultPrevented`; calling `selectArea` twice leaves one host.
  - red: `npx vitest run src/selection/overlay.test.ts` → `AssertionError: expected +0 to be 1 // Object.is equality`
  - note: after a right-button cancel, a one-shot `contextmenu` guard keeps the page's menu shut; it removes itself after 1 s if no menu event comes.

## 4. Wiring, menu, manifest, docs

- [x] 4.1 Wire `src/background.ts`: `CaptureRequest.mode` is `"visible" | "selection"`; `selection` and the `capture-selection` command call `startSelection`; a `{ type: "selection" }` message from this extension's tab calls `finishSelection`; `"refused"` sets the badge on every path. Verify: `npx vitest run src/background.test.ts`.
  - tdd: yes — fake chrome drives messages and commands.
  - Accept: menu message and command inject on an ordinary page; both badge on a `chrome://` page; a selection message with `sender.id` of another extension or no `sender.tab` is ignored.
  - red: `npx vitest run src/background.test.ts` → `AssertionError: expected [] to have a length of 1 but got +0` (5 of the 7 new tests failed before the wiring)
  - note: `Mode` moved to `src/core/mode.ts`, shared by the worker and the menu, so the popup never imports the worker.
- [x] 4.2 Add "Selection" after "Visible part" in `src/popup/render.ts`; both disabled on blocked pages. Verify: `npx vitest run src/popup/render.test.ts`.
  - tdd: yes — DOM output is checkable in jsdom.
  - Accept: labels are `["Visible part", "Selection"]`; on a blocked page both are disabled.
  - red: `npx vitest run src/popup/render.test.ts` → `AssertionError: expected [ 'Visible part' ] to deeply equal [ 'Visible part', 'Selection' ]`
- [x] 4.3 Update `public/manifest.json`: permission `scripting`; command `capture-selection`, suggested `Alt+Shift+S`, "Capture a selection". Verify: `npm run build`, then `dist/manifest.json` has both and still no `host_permissions`.
  - tdd: no — static manifest, checked on load in 5.1.
  - checked: `npm run build`; `dist/manifest.json` has permissions `activeTab`, `downloads`, `scripting`, commands `capture-visible` and `capture-selection`, no `host_permissions`. The built `selectArea` was also run alone from its serialised source in jsdom: it drew the overlay, removed it on release and sent the message, so it references nothing outside its body.
- [x] 4.4 Update `README.md`: Selection in the modes list and the shortcut table, `scripting` in the permissions table, only entire page "coming next". Verify: read the rendered file.
  - tdd: no — documentation.
  - checked: modes list, shortcut table, cancel line, `scripting` row and status read correctly.

## 5. Integration check

- [x] 5.1 Manual pass on a loaded build against every scenario in `specs/area-selection/spec.md` and `specs/page-capture/spec.md`, on Linux, at device pixel ratio 1 and 2 (`--force-device-scale-factor=2`), including a page with a strict CSP (github.com), the PDF viewer, and a page with a cross-origin iframe.
  - tdd: no — manual integration in a real Chrome.
  - checked 2026-12-19 by the operator on Linux: menu order and dimming; drag and release saves the area without the overlay, in any direction, clamped at the window edge; Alt+Shift+S, and one overlay when pressed twice; Escape, right-click (no context menu), a plain click and a tiny drag save nothing; the wheel does not scroll; `chrome://` pages grey out both modes and the shortcut shows the badge, as does the PDF viewer; github.com (strict CSP) and a page with an embedded YouTube player (cross-origin iframe) capture correctly.
  - pixel ratio: checked with page zoom at 200% and 150% rather than `--force-device-scale-factor=2`; page zoom changes `devicePixelRatio` the same way for the crop. The saved PNG held exactly the dragged element at both.
- [x] 5.2 Confirm no network use and no host permission: DevTools Network on the worker and the page during a selection; `chrome://extensions` shows no site access request.
  - tdd: no — observed in DevTools and Chrome's extension page.
  - checked 2026-12-19 by the operator: no network request during a selection; `chrome://extensions` shows no site access request.
- [x] 5.3 `npm run typecheck`, `npm test` and `npm run build` pass; `ci` is green on the pull request.
  - tdd: no — the CI run is the check.
  - checked 2026-12-18: `ci` read `success` on pull request #2 at `1d263a3` (openspec-wait-ci verdict green, merge state `CLEAN`).

## Workflow follow-up

- Open the pull request, verify `ci` green on its head, archive the change, verify the apply, merge on explicit request.
