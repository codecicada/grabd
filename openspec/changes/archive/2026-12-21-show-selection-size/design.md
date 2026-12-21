# Design

Motivation: see proposal.md. Behaviour: see specs/area-selection/spec.md. Each decision below is a short ADR.

Seam: `src/selection/overlay.ts` — `drag` already computes the rectangle at each move; `cropBox` in `src/core/selection.ts` already turns it into image pixels.

## 1. The label counts saved pixels

**Context.** A 200 by 100 rectangle saves as 400 by 200 at a pixel ratio of 2.

**Decision.** Show the PNG's size. Needed by "Label gives the size of the PNG".

**Consequences.** The label can differ from the CSS size that developer tools show.

**Alternatives.** CSS pixels: the worker would not change, but the label would not describe the file. Rejected.

## 2. The label and the crop share one scale

**Context.** The worker scales by image width over `innerWidth`, which is rounded. Measured on 2026-12-21 in headless Chrome 159: at a ratio of 1.25, a 1503-pixel image over a 1202-pixel window gives 1.25042. Rounding the edges with `devicePixelRatio` instead then differs from the crop by a pixel for 22% of rectangles, and rounding the width alone for 25%.

**Decision.** The overlay rounds each edge times `devicePixelRatio` and subtracts. The message gains `density`, that same ratio, and `cropBox` uses it when it agrees with the image's width to within one CSS pixel. Otherwise it uses the width ratio, as today. Needed by "Fractional density".

**Consequences.** A crop at a fractional ratio may move by one pixel, towards the exact position. Where `innerWidth` was rounded up, a drag to the right or bottom edge can show a pixel more than the image has.

**Alternatives.** Trust `density` always: the device mode of developer tools changes it without changing the capture, which would crop the wrong area. Rejected. Accept a label that is one pixel off: it is there to predict the file. Rejected.

## 3. Where the label sits

**Context.** The pointer holds one corner, and the rectangle can touch any edge of the window.

**Decision.** Above the rectangle's left end; below it when there is no room above; inside it when there is none below either. Moved left when it would pass the right edge. Needed by "Label stays in the window".

**Consequences.** Inside, it covers part of what is being selected, but never the PNG: the overlay is gone before the capture.

**Alternatives.** Follow the pointer: it hides the corner being placed. Rejected.

## 4. The page cannot restyle it

**Context.** The closed shadow root keeps the page's rules out, but inherited properties such as font and direction still come in. In a right-to-left page, `640 × 360` would read `360 × 640`.

**Decision.** Set `all: initial` on the label, then its own style, with `direction: ltr`, which `all` leaves out. It ignores the pointer, so the crosshair stays. Needed by "Right-to-left page".

**Consequences.** The label uses the system's sans-serif font on every page.

**Alternatives.** Set each inherited property by hand: one is always forgotten. Rejected.

## 5. No label for a rectangle that saves nothing

**Context.** Under 4 CSS pixels wide or high, a drag cancels.

**Decision.** Hide the label there, with the existing `MIN_DRAG`. Needed by "Rectangle too thin to save".

**Consequences.** A missing label says that releasing saves nothing.

**Alternatives.** Show it anyway: it would announce a file that never comes. Rejected.
