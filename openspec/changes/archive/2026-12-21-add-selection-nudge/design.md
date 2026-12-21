# Design

Motivation: see proposal.md. Behaviour: see specs/area-selection/spec.md. Each decision below is a short ADR.

Seam: `src/selection/overlay.ts` — `drag(start, to)` already draws and measures the rectangle at each pointer move, and `onKeyDown` already listens on the window while the overlay is up.

## 1. A press moves one saved pixel

**Context.** The label counts saved pixels. At a pixel ratio of 2, one CSS pixel is two of them; at 1.25 it is one or two, depending on where the edge falls.

**Decision.** One press moves the corner by one saved pixel, ten with Shift. Needed by "Arrow key moves the corner one pixel" and "Fractional density".

**Consequences.** On a high-density screen, a press moves the corner by less than a CSS pixel; the rectangle on screen moves by less than it does in the file.

**Alternatives.** One CSS pixel: at a ratio of 2 the label jumps by two and an odd size cannot be reached. Rejected.

## 2. The shift is kept in whole saved pixels

**Context.** `cropBox` rounds each edge times the density, as the label does. A shift kept in CSS pixels, adding `1 / devicePixelRatio` at each press, adds up rounding errors: measured on 2026-12-21, 50 presses from 137 at a ratio of 1.5 gave one step of zero, in one of 5,410 runs over ten ratios.

**Decision.** Keep the shift as a whole number of saved pixels per axis. Once a key was pressed, place the moved corner at `(round(pointer * density) + shift) / density`. Without a key press, the corner stays at the pointer, as today. Needed by "Fractional density".

**Consequences.** After a press, the corner sits on a saved-pixel boundary, so the label and the crop round to the same integer. Where the developer tools fake a density, `cropBox` uses the width ratio instead and the corner may land between two pixels; the label can then be one off.

**Alternatives.** Keep the shift in CSS pixels: rare, but a press can then change nothing. Rejected.

## 3. The shift outlives mouse movement

**Context.** A hand holding a mouse button moves it slightly; the next pointer event would undo a shift measured from the old position.

**Decision.** Add the shift to every later pointer position until the button is released. A new press starts with no shift. Needed by "Shift survives the mouse".

**Consequences.** After a press, the corner no longer sits exactly under the pointer.

**Alternatives.** Drop the shift on the next move: a tremor undoes it. Rejected. Move the pointer itself: a page cannot.

## 4. Keys stop at the window's edge

**Context.** The rectangle is cut at the window's edges, so a corner shifted past one would keep a shift that changes nothing until pressed back.

**Decision.** A press that would take the corner past an edge of the window does nothing. Needed by "Corner stops at the edge".

**Consequences.** Pressing back moves the corner at once.

**Alternatives.** Let the shift grow past the edge: invisible presses to undo. Rejected.

## 5. The arrow keys belong to the overlay

**Context.** Today only Escape is handled; an arrow key reaches the page, which may scroll under the overlay or act on it.

**Decision.** While the overlay is up, every arrow key is kept from the page. It moves the corner only once a rectangle shows; before that, a press is still a click on the outlined element. Needed by "Page ignores the arrow keys" and "No rectangle yet".

**Consequences.** Other keys, such as Space or Page Down, still reach the page, as before this change.

**Alternatives.** Start a rectangle from a key press: a click on an element would turn into a drag. Rejected.
