# Design

Motivation: see proposal.md. Behaviour: see specs/full-page-capture/spec.md and specs/page-capture/spec.md. Each decision below is a short ADR.

Seam: `src/background.ts` — the `CaptureRequest` mode and the command listener gain `entire` next to `visible` and `selection`; saving reuses `savePng` in `src/chrome/capture.ts`, decoding reuses `src/core/data-url.ts` and `pngSize` in `src/core/png.ts`.

## 1. The worker drives the loop; the page only scrolls and hides

**Context.** Only the worker can call `captureVisibleTab`, and only the page can scroll itself and hide its fixed elements. A capture of 20 screens takes about 10 seconds.

**Decision.** `src/chrome/full-page.ts` exports `captureEntirePage(tab, now, wait)`. It injects three self-contained functions from `src/full-page/page.ts` with `chrome.scripting.executeScript({ func, args })` and awaits each result: `preparePage()` saves the scroll position and the inline styles it will change, sets `scroll-behavior: auto` and `scrollbar-width: none` on the root, scrolls to the top and returns `{ pageHeight, viewport }` in CSS pixels; `scrollPage(y, hideFixed)` scrolls, hides fixed and sticky elements when asked, waits two animation frames and returns the real `scrollY`; `restorePage()` puts back every saved style and the scroll position. State between calls lives on `window` in grabd's isolated world, which persists across injections in the same document. Needed by "Page taller than the window", "Page left as it was" and "No scrollbar in the image".

**Consequences.** Each step is an extension API call, which keeps the worker alive during the loop. `restorePage` runs in a `finally`, so a stopped capture leaves the page as it was. `scrollbar-width` needs Chrome 121, so `minimum_chrome_version` goes from 116 to 121.

**Alternatives.** One injected function that loops and messages the worker per screen: the page then waits on the worker, and two async sides must agree on every step. Rejected. `chrome.debugger` with `captureBeyondViewport`: a warning bar and a frightening permission, ruled out by the project. Rejected.

## 2. Geometry and pacing in a pure core

**Context.** Which offsets to scroll to, which rows of each screen to keep, the canvas limit and the pace between captures must be tested without Chrome.

**Decision.** `src/core/full-page.ts` exports:
- `canvasHeight(pageHeight, scale, imageWidth)`: the output height in device pixels, `round(pageHeight × scale)` capped at Chrome's canvas limits (32,767 pixels a side, 268,435,456 pixels in all), and whether it was capped.
- `screenOffsets(height, viewportHeight, scale)`: the CSS `y` to scroll to for each screen, from `0` in steps of one viewport, until the output height is covered.
- `stitchSlice(scrollY, scale, coveredRows, imageHeight, outputHeight)`: the rows of a capture to draw and where, skipping rows an earlier screen already drew. The browser clamps the last scroll, so the last screen overlaps the one before; only its new rows are kept.
- `nextCaptureDelay(lastCaptureAt, now)`: the wait that keeps captures at least `MIN_CAPTURE_GAP_MS = 500` apart.

The scale is the first capture's width divided by the viewport width, as in selection. Needed by "Page taller than the window", "Page that fits in the window", "Entire page at full pixel density", "Long page" and "Page taller than the canvas limit".

**Consequences.** The canvas limits are the ones MDN's `<canvas>` page gives for Chrome, checked by hand with a page past the limit; a later change that splits tall pages into files replaces the cap.

**Alternatives.** Ask the page for `devicePixelRatio`: wrong under page zoom, as found in selection. Rejected.

## 3. Join the screens on one `OffscreenCanvas` as they arrive

**Context.** Keeping every capture until the end holds 20 PNGs in memory; the worker has no DOM.

**Decision.** `src/chrome/stitch.ts` exports `createStitcher(width, height)` with `add(dataUrl, slice)` and `toDataUrl()`. After the first capture the worker knows the scale and creates the canvas; each capture is decoded with `createImageBitmap(blob, …)` on its slice, drawn at once and dropped. The result goes to `savePng`. Needed by "Page taller than the window" and "Entire page at full pixel density".

**Consequences.** Memory holds one canvas and one capture at a time. Like `cropPng`, it is not in jsdom and is checked by hand; `captureEntirePage` is tested with `./stitch` mocked.

**Alternatives.** Collect all captures, then join: simpler, more memory. An offscreen document: one more permission. Rejected.

## 4. Fixed and sticky elements: shown in the first screen, hidden after

**Context.** A fixed header repeats in every screen unless hidden.

**Decision.** `scrollPage(y, true)` sets `visibility: hidden` (with `important`) on every element whose computed `position` is `fixed` or `sticky`, saving its previous inline value for `restorePage`. The worker passes `hideFixed = false` for the first screen and `true` after. Needed by "Fixed header".

**Consequences.** A fixed footer or cookie banner appears in the first screen, at the bottom of the window's height, not at the end of the page. A sticky element that sits in the page's flow (a table header) is hidden in its later screens. Both accepted for the first version.

**Alternatives.** Hide them in every screen: the header disappears entirely. Capture them separately and paste them at the top: more code for the same picture. Rejected.

## 5. Stop safely

**Context.** `captureVisibleTab` captures whatever tab is active in the window. If the user switches tabs mid-capture, grabd would capture the wrong page.

**Decision.** Before each capture the worker reads `chrome.tabs.get(tab.id)` and stops if the tab is no longer active or its address changed. Any refusal (injection, capture, tab change) stops the loop, saves nothing, restores the page and shows the "!" badge. A capped height saves what fits and shows the "!" badge too. A module-level flag ignores a second entire-page request while one runs. Needed by "User switches tabs", "Page taller than the canvas limit", "Second request while one runs" and "Chrome refuses the entire-page script".

**Consequences.** `tabs.get` needs no permission. A tab closed mid-capture makes `tabs.get` throw, which stops the loop the same way.

**Alternatives.** Retry on the other tab's return: the page may have changed. Rejected.

## 6. Progress on the toolbar button

**Decision.** The worker sets the badge text to the number of screens captured so far, on a neutral blue (`#2563eb`), and clears it when the PNG is saved; a stop replaces it with the red "!" from `flagRefused`. Needed by "Progress on the button".

**Alternatives.** A popup or a page overlay: the popup closes, and an overlay would be in the image. Rejected.

## 7. Menu entry and command

**Decision.** `Mode` becomes `"visible" | "selection" | "entire"`. `renderMenu` lists "Visible part", "Selection", "Entire page"; all are disabled together on blocked pages. The manifest adds `capture-entire-page` with suggested key `Alt+Shift+F`. Needed by "Menu lists only the modes that exist", "Capture the entire page with the shortcut" and "Menu on a Chrome page".

**Consequences.** Three of Chrome's four suggested keys are used.

## Risks

- A page that re-renders its fixed elements while scrolling can show them again: checked by hand on github.com and a news site.
- Lazy-loaded images that need more than the 500 ms between screens appear blank.
- Pages that scroll an inner panel capture one screen: the next change.
- The canvas limits are Chrome's today; a future Chrome may change them.
