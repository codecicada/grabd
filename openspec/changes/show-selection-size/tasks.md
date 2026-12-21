# Tasks

## 1. One scale

- [ ] 1.1 In `src/core/selection.ts`, give `cropBox` the density and use it when `viewport.width * density` is within one CSS pixel of the image's width; otherwise keep the width ratio. Tests in `src/core/selection.test.ts`.
  - tdd: yes — new behaviour
  - Acceptance: a 1202-pixel window, a 1503-pixel image and a density of 1.25 crop each edge at `round(edge * 1.25)`; a density of 3 over an image of the window's own width is ignored; the existing `cropBox` tests pass with their density added.
- [ ] 1.2 In `src/selection/overlay.ts`, add `density: devicePixelRatio` to the message; in `src/chrome/selection.ts` and `src/background.ts`, carry it to `cropBox` and check that it is a number.
  - tdd: yes — new behaviour
  - Acceptance: the drag and click tests expect `density`, and a message without it captures nothing.

## 2. Label

- [ ] 2.1 In `src/selection/overlay.ts`, show the label during a drag: edges times `devicePixelRatio`, rounded, subtracted; hidden under `MIN_DRAG` and while an element is outlined. Tests in `src/selection/overlay.test.ts`.
  - tdd: yes — new behaviour
  - Acceptance: "Label follows the drag", "Label gives the size of the PNG", "Outlined element has no label" and "Rectangle too thin to save" pass.
- [ ] 2.2 In the same file, place it above, below or inside the rectangle, moved left at the right edge.
  - tdd: yes — new behaviour
  - Acceptance: "Label stays in the window" passes for each edge and for a rectangle as high as the window, with the label's size stubbed, since jsdom has no layout.
- [ ] 2.3 In the same file, cut the label off from the page's inherited style, left to right, ignoring the pointer.
  - tdd: yes — new behaviour
  - Acceptance: the label carries `all: initial`, `direction: ltr` and `pointer-events: none`; 4.2 checks how it looks.

## 3. Text

- [ ] 3.1 `README.md`, `CHANGELOG.md` under Unreleased and `store/listing.md` mention the size. `PRIVACY.md` needs no change: the size comes from the mouse, not from the page.
  - tdd: no — documentation
  - Acceptance: each of the three files says that the size of the saved image shows while dragging.
- [ ] 3.2 Regenerate `store/screenshots/selection.png` with `npm run screenshots`.
  - tdd: no — a generated image
  - Acceptance: the picture shows the label, and `menu.png` is unchanged.

## 4. Verify

- [ ] 4.1 `npm run typecheck`, `npm test` and `npm run package` pass.
  - tdd: no — the checks themselves
  - Acceptance: all three exit 0.
- [ ] 4.2 Run the build in headless Chrome at densities 1, 1.25 and 2, and at 110% and 67% page zoom: drag several rectangles, read the label from a picture of the page, and compare it with the PNG. Include a drag past the right and bottom edges, a right-to-left page and a page with its own font sizes.
  - tdd: no — a check of the built extension
  - Acceptance: inside the window each label equals its PNG's size; at the right and bottom edges it is at most one pixel more; no PNG shows the label.
- [ ] 4.3 By hand, in Chrome on Linux with `dist/` loaded unpacked: drag on a real page, near each edge, at 100% and at another zoom.
  - tdd: no — needs a real mouse
  - Acceptance: the label is readable and matches the size of the saved file.
- [ ] 4.4 Every CI check is green on the pull request.
  - tdd: no — the CI run is the check
  - Acceptance: each check by name passes on the head commit.
