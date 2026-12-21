# Tasks

## 1. One scale

- [x] 1.1 In `src/core/selection.ts`, give `cropBox` the density and use it when `viewport.width * density` is within one CSS pixel of the image's width; otherwise keep the width ratio. Tests in `src/core/selection.test.ts`.
  - tdd: yes — new behaviour
  - red: `npm test` → `× rounds each edge at the page's own density, not at the ratio of two rounded widths`
  - Acceptance: a 1202-pixel window, a 1503-pixel image and a density of 1.25 crop each edge at `round(edge * 1.25)`; a density of 3 over an image of the window's own width is ignored; the existing `cropBox` tests pass with their density added.
- [x] 1.2 In `src/selection/overlay.ts`, add `density: devicePixelRatio` to the message; in `src/chrome/selection.ts` and `src/background.ts`, carry it to `cropBox` and check that it is a number.
  - tdd: yes — new behaviour
  - red: `npm test` → `× crops at the density the overlay measured with`: a width of 976 instead of 975, and `× ignores a selection that does not say its density`
  - Acceptance: the drag and click tests expect `density`, and a message without it captures nothing.

## 2. Label

- [x] 2.1 In `src/selection/overlay.ts`, show the label during a drag: edges times `devicePixelRatio`, rounded, subtracted; hidden under `MIN_DRAG` and while an element is outlined. Tests in `src/selection/overlay.test.ts`.
  - tdd: yes — new behaviour
  - red: `npm test` → `× follows the drag, in any direction`: `expected '' to be '100 × 50'`, `× counts the pixels of the saved image` and `× shows nothing over an outlined element, or for a rectangle too thin to save`
  - Acceptance: "Label follows the drag", "Label gives the size of the PNG", "Outlined element has no label" and "Rectangle too thin to save" pass.
- [x] 2.2 In the same file, place it above, below or inside the rectangle, moved left at the right edge.
  - tdd: yes — new behaviour
  - red: `npm test` → `× stays in the window: above the rectangle, then below, then inside, and clear of the scrollbar`: `expected '100,100' to be '100,76'`
  - Acceptance: "Label stays in the window" passes for each edge and for a rectangle as high as the window, with the label's size stubbed, since jsdom has no layout.
- [x] 2.3 In the same file, cut the label off from the page's inherited style, left to right, ignoring the pointer.
  - tdd: yes — new behaviour
  - red: `npm test` → `× reads left to right on any page, and lets the pointer through`: `expected '' to be 'ltr'`
  - Acceptance: the label carries `direction: ltr` and `pointer-events: none`; 4.2 checks `all: initial`, which jsdom does not know.

## 3. Text

- [x] 3.1 `README.md`, `CHANGELOG.md` under Unreleased and `store/listing.md` mention the size. `PRIVACY.md` needs no change: the size comes from the mouse, not from the page.
  - tdd: no — documentation
  - Acceptance: each of the three files says that the size of the saved image shows while dragging.
- [x] 3.2 Regenerate `store/screenshots/selection.png` with `npm run screenshots`.
  - tdd: no — a generated image
  - Acceptance: the picture shows the label, and `menu.png` is unchanged.

## 4. Verify

- [x] 4.1 `npm run typecheck`, `npm test` and `npm run package` pass.
  - tdd: no — the checks themselves
  - Acceptance: all three exit 0.
  - Result: all three exit 0, 169 tests.
- [x] 4.2 Run the build in headless Chrome at densities 1, 1.25 and 2, and at 110% and 67% page zoom: drag several rectangles, read the label from a picture of the page, and compare it with the PNG. Include a drag past the right and bottom edges, a right-to-left page and a page with its own font sizes.
  - tdd: no — a check of the built extension
  - Acceptance: inside the window each label equals its PNG's size; at the right and bottom edges it is at most one pixel more; no PNG shows the label.
  - Result: headless Chrome 159, 8 drags in each of 9 setups: densities 1, 1.25, 1.5 and 2, page zoom at 67%, 90% and 110%, two of the setups on a right-to-left page and three on a page with a scrollbar. The label, read through the DevTools protocol, equalled the PNG every time, at the window's edges too, and was whole and in the system font. No PNG showed it. The 14 click and drag cases of `add-element-selection` passed again in 4 setups, and a density faked by the DevTools protocol did not change the crop. A window whose size is not a whole number of CSS pixels at density 2 was not tried.
- [x] 4.3 By hand, in Chrome on Linux with `dist/` loaded unpacked: drag on a real page, near each edge, at 100% and at another zoom.
  - tdd: no — needs a real mouse
  - Acceptance: the label is readable and matches the size of the saved file.
  - Result (2026-12-21): the operator dragged on a real page and reported "it works". Their four
    screenshots show the label readable in each place it can go: above the rectangle in the
    middle of the page (608 × 337), above a rectangle that reaches the right edge (451 × 292),
    below a rectangle that touches the top edge (401 × 327), and below one at a zoom other
    than 100% (580 × 428). The label stayed in the window each time.
- [x] 4.4 Every CI check is green on the pull request.
  - tdd: no — the CI run is the check
  - Acceptance: each check by name passes on the head commit.
  - Result (2026-12-21): on pull request #12, head `63ca75a`, the one required check `ci` reads
    success and the merge state is CLEAN.
