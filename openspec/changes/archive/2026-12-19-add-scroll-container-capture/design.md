# Design

Motivation: see proposal.md. Behaviour: see specs/full-page-capture/spec.md. Each decision below is a short ADR.

Seam: `src/full-page/page.ts` and `src/chrome/full-page.ts` — `preparePage` gains the choice between the page and a panel and reports the area it captures; `scrollPage` and `restorePage` act on that choice; `captureEntirePage` crops each capture to the area. Pacing, the badge, the stop rules and saving are unchanged.

## 1. The page script picks what scrolls: the page, else the largest panel

**Context.** Web apps such as Nextcloud and Gmail fit the document in the window and scroll a panel inside it. Some show several such panels (a sidebar, a list, a reading pane).

**Decision.** `preparePage` keeps the page when `scrollHeight` exceeds the window's height. Otherwise it looks at every element in the document whose computed `overflow-y` is `auto`, `scroll` or `overlay` and whose `scrollHeight` exceeds its `clientHeight`, and keeps the one whose visible area, clipped to the window, is largest. It saves the panel's `scrollTop` and the inline `scroll-behavior` and `scrollbar-width` it changes, sets them to `auto` and `none`, scrolls the panel to the top, and returns the panel's content height and its area: the `clientLeft`/`clientTop`-adjusted rectangle of its content box, in CSS pixels, clipped to the window. For the page, the area is the whole window, as today. `scrollPage` and `restorePage` use `scrollTop` on the panel instead of `scrollTo` on the window. Needed by "Web app with a scrolling list", "Largest panel is captured", "Page that scrolls wins" and "Panel left as it was".

**Consequences.** The panel is kept on `window` in grabd's isolated world with the rest of the state. A page with no scrolling panel and no scrolling document gives one screen, as before ("Page that fits in the window").

**Alternatives.** The panel under the window's centre: can pick a reading pane over the list. Ask the user to click the panel: one more step and one more screen. Rejected, as decided in explore.

## 2. Crop each capture to the area, in the pure core

**Context.** A capture is the whole window; only the panel's rectangle belongs in the PNG, at the device scale.

**Decision.** `src/core/full-page.ts` gains `deviceArea(area, scale)`, the area rounded to device pixels and clipped to the image. `stitchSlice` changes to take the device area instead of the image height and returns `sourceX`, `sourceY`, `width`, `destY` and `rows`; for the whole window the area is the full image, which keeps today's results. The step between screens is the area's height instead of the window's. Refactors the owner rather than adding a second slicing function. Needed by "Web app with a scrolling list" and "Panel at full pixel density".

**Consequences.** `createStitcher` draws `createImageBitmap(blob, sourceX, sourceY, width, rows)`; the output width is the area's device width.

**Alternatives.** Crop each capture with `cropPng`, then stitch: two decodes per screen. Rejected.

## Risks

- A panel whose content loads more rows as it scrolls (virtual lists, as in Gmail) can stop short of the end or show blank rows: checked by hand, accepted for the first version.
- A panel inside an iframe is not seen; the page then captures one screen, as before.
