# Design

Motivation: see proposal.md. Behaviour: see specs/area-selection/spec.md and specs/page-capture/spec.md. Each decision below is a short ADR.

Seam: `src/background.ts` — the `CaptureRequest` message and the command listener gain a `selection` mode next to `visible`; saving reuses `src/chrome/capture.ts`.

## 1. Inject the overlay with `chrome.scripting.executeScript({ func })`

**Context.** The rectangle is drawn on the page, so grabd needs code in the tab. A content script declared in the manifest needs host permissions on every site, which grabd refuses.

**Decision.** The worker calls `chrome.scripting.executeScript({ target: { tabId }, func: selectArea })` in the tab the user chose. `activeTab` grants it; the new permission is `scripting`. `selectArea` lives in `src/selection/overlay.ts` and is self-contained: Chrome serialises the function, so it imports nothing. Needed by "Start a selection from the menu" and "Start a selection with the shortcut".

**Consequences.** One new permission, with no install warning alongside `activeTab`. An injection Chrome refuses (its PDF viewer, other protected pages) throws; grabd treats it as refused and shows the badge ("Chrome refuses the selection overlay").

**Alternatives.** A third Vite entry injected with `files`: the bundle's output format and "last expression" result are harder to control than one function. A declared content script: needs host permissions. Rejected.

## 2. The overlay reports by message, not by the injection's result

**Context.** `executeScript` can wait for a promise the function returns. But a user can take longer than 30 seconds to drag, and Chrome may stop an idle service worker meanwhile, losing the pending call.

**Decision.** `selectArea` returns at once. On release it removes itself, waits two animation frames so the page repaints without it, then sends `chrome.runtime.sendMessage({ type: "selection", start, end, viewport })` with CSS-pixel points and `innerWidth`/`innerHeight`. A cancel sends nothing. The worker's `onMessage` listener handles `selection` from a tab of its own extension (`sender.id === chrome.runtime.id`, `sender.tab` present). Needed by "Drag and release saves the area" and "Overlay is not in the image".

**Consequences.** The message wakes the worker if it was stopped. Only grabd's own injected code can send it: web pages cannot message the extension.

**Alternatives.** Await the injection result: simpler, but a slow drag can be lost. Rejected.

## 3. Geometry in a pure core

**Context.** Drags in any direction, clamping to the window, the 4-pixel cancel rule and the device-pixel crop must be tested without Chrome.

**Decision.** `src/core/selection.ts` exports `selectionRect(start, end, viewport)`: the normalised CSS rectangle clamped to the viewport, or `null` under 4 CSS pixels wide or high. And `cropBox(rect, viewport, image)`: scale by `image.width / viewport.width`, round, clamp to the image. Needed by "Drag in any direction", "Drag past the window edge", "A click is not a selection" and "Selection at full pixel density".

**Consequences.** The scale comes from the captured image, so it covers both `devicePixelRatio` and page zoom without asking the page for either.

**Alternatives.** Send `devicePixelRatio` from the page: wrong if the capture's size differs from it. Rejected.

## 4. Crop in the worker with `OffscreenCanvas`

**Context.** The worker holds the capture as a PNG data URL and must save a cropped PNG. A service worker has no DOM and no `URL.createObjectURL`.

**Decision.** `src/chrome/crop.ts` decodes the data URL to bytes by hand (`src/core/data-url.ts`, no `fetch`), calls `createImageBitmap(blob, x, y, width, height)`, draws it on an `OffscreenCanvas`, and encodes the PNG back to a data URL for `chrome.downloads`. Saving is the existing path, extracted from `captureVisible` into `savePng` rather than copied. Needed by "Drag and release saves the area" and "Selection at full pixel density".

**Consequences.** No extra permission and no extra page. `createImageBitmap` and `OffscreenCanvas` are not in jsdom, so the crop itself is checked by hand on a loaded build; the bytes round trip is tested.

**Alternatives.** An offscreen document (`offscreen` permission): one more permission for what the worker can do. Cropping in the page: the page could see the capture. Rejected.

## 5. Overlay in a closed shadow root, styled through the CSSOM

**Context.** The overlay must look the same on every site and not break the page's own styles, scripts or Content Security Policy.

**Decision.** `selectArea` appends one host element with a closed shadow root, at the highest `z-index`, full viewport, `position: fixed`. Styles are set through `element.style`, not a `<style>` element, so a strict page CSP does not block them. Before a drag the whole page is dimmed; during a drag the rectangle is clear and the rest dimmed by a large `box-shadow`. Listeners on `window` in the capture phase: `pointerdown`/`pointermove`/`pointerup`, `keydown` for Escape, `contextmenu` and right button to cancel, `wheel` with `preventDefault` (non-passive). A marker on the host stops a second injection from adding a second overlay. Needed by "Drag a rectangle to choose the area", "Wheel does not scroll the page", the three cancel scenarios and "One overlay at a time".

**Consequences.** Removing the host element removes every trace; listeners are removed with it.

**Alternatives.** A `<style>` element in the page: blocked by some CSPs. An iframe overlay: heavier, and needs a web-accessible resource. Rejected.

## 6. Menu entry and command

**Decision.** `renderMenu` lists "Visible part" then "Selection"; both are disabled together on blocked pages. The manifest adds `capture-selection` with suggested key `Alt+Shift+S`. `CaptureRequest.mode` becomes `"visible" | "selection"`. Needed by "Menu lists only the modes that exist", "Menu on a Chrome page" and "Shortcut on a blocked page".

**Consequences.** Two of Chrome's four suggested keys are used; entire page takes a third.

## Risks

- A page that stops `keydown` for Escape before the capture phase reaches `window`: unlikely; right-click and a click still cancel.
- The overlay may not cover a page's top-layer elements (an open `<dialog>`, fullscreen video): checked by hand, accepted for the first version.
- Selection inside cross-origin iframes works because the overlay sits above them in the top frame; only the top frame gets the script.
