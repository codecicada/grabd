# Design

Motivation: see proposal.md. Behaviour: see specs/area-selection/spec.md. Each decision below is a short ADR.

Seam: `src/selection/overlay.ts` — `selectArea` already draws a box and reports two corners to the worker. Everything after the message is unchanged.

## 1. A click reports the element's corners as a drag

**Context.** The overlay sends `start`, `end` and `viewport`; the worker captures, crops, then copies or saves.

**Decision.** On a click, `start` and `end` are the corners of the outlined box. The message keeps its shape. Needed by "Click saves the element".

**Consequences.** Pixel density, the 4-pixel minimum, copying and file names need no change. The dragged rectangle and the outline share one box.

**Alternatives.** A second message type carrying a rectangle: another shape to check in the worker for the same result. Rejected.

## 2. Finding the element

**Context.** The overlay covers the page, so it is the first thing under the pointer. Tried on 2026-12-21 in headless Chrome 159: `document.elementsFromPoint` returned the page's elements below it in at most 0.8 ms, a web component as its host, a frame whole, and one `path` for an SVG icon.

**Decision.** Take the first result that is not the overlay, and an SVG part's outermost `svg`. Do it on each pointer move without a press, and again on the press, because Chrome sends no event for a pointer that was already still. Needed by "Pointer moves over the page", "Click before the pointer has moved" and "SVG icon".

**Consequences.** An element with `pointer-events: none` is not found; what lies behind it is. Text gives its paragraph, and a table its cell: the padding of a card gives the card.

**Alternatives.** The mouse wheel widens the outline to the parent: useful, but nobody finds it without being told. Left out by decision. Hiding the overlay for each lookup: flickers. Rejected.

## 3. Cutting the element to what is visible

**Context.** `getBoundingClientRect` gives the full size. A 900-pixel list in a 120-pixel panel reported 900, over its neighbours.

**Decision.** Intersect the box with the window, then with each ancestor that clips it: walk up `parentElement`, use those whose `overflow` is not `visible`, stop at a fixed element, and skip the static ancestors of an absolute one. Needed by "Content of a scrolling panel" and "Element larger than the window".

**Consequences.** The outline is what gets saved. Clipping by `clip-path` or a transformed ancestor is not followed.

**Alternatives.** `IntersectionObserver` gives the exact visible part, but later, and a click needs it at once. Rejected.

## 4. What counts as the blank page

**Context.** On codecicada.com/projects, 27% of the window belongs to `body` or a wrapper that fills it. Outlining it would make every click there save the visible part.

**Decision.** `html`, `body`, an element whose visible part fills the window, and one with under 4 pixels in view, which the worker would refuse, give no outline, and a click there cancels. The window is measured without its scrollbars. Needed by "Click on the blank page".

**Consequences.** An image opened full window cannot be clicked. Visible part covers it.

**Alternatives.** Capture it: a click with no visible target would save a file. Rejected.

## 5. Click or drag

**Context.** A hand moves a little during a click.

**Decision.** Until the pointer has moved 4 CSS pixels in either direction from the press, the outline stays and a release is a click. After that it is a drag, even if it comes back. The number repeats `MIN_SELECTION`, because the injected function cannot import; a test holds the two equal. Needed by "Click saves the element", "Drag from an outlined element" and "Thin drag".

**Consequences.** A drag under 4 pixels one way still cancels, in the worker, as today.

**Alternatives.** Decide on release from the distance alone: the rectangle would show during a click. Rejected.
