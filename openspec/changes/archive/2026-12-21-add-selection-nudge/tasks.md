# Tasks

## 1. Keys

- [x] 1.1 In `src/selection/overlay.ts`, during a drag, move the corner under the pointer by one saved pixel per arrow key, ten with Shift, kept as a whole-pixel shift per axis and added to every later pointer position; release sends the adjusted corner. Tests in `src/selection/overlay.test.ts`, with a `key` helper that can hold Shift.
  - tdd: yes — new behaviour
  - Acceptance: "Arrow key moves the corner one pixel", "Shift moves ten pixels" and "Shift survives the mouse" pass: the label and the sent `end` both move, and a new press starts with no shift.
  - red: `npm test` → `× move the dragged corner one saved pixel per press, and release sends it`: `expected '400 × 200' to be '401 × 200'`, `× move ten pixels with Shift` and `× keep their shift while the pointer moves, and forget it on the next press`: `expected '500 × 250' to be '502 × 250'`
- [x] 1.2 In the same file, place a shifted corner at `(round(pointer * density) + shift) / density`.
  - tdd: yes — new behaviour
  - Acceptance: at a stubbed `devicePixelRatio` of 1.25, ten presses of the right arrow each add exactly one to the label's width, and the sent `end` gives the same width through `cropBox`.
  - red: `npm test` → `× add exactly one pixel per press at a fractional density, as the crop counts it`. Also checked: a version stepping one CSS pixel fails it with `[ 1, 2, 1, 1, 1, 2, 1, 1, 1, 2 ]`. A version adding `1 / devicePixelRatio` to the pointer passes it, as it should: measured, that drifts only when the shift accumulates in CSS pixels (design 2).
- [x] 1.3 In the same file, ignore a press that would take the corner past an edge of the window.
  - tdd: yes — new behaviour
  - Acceptance: "Corner stops at the edge" passes at the right and bottom edges and at zero, and one press back moves the corner at once.
  - red: `npm test` → `× stop the corner at the edges of the window, and come back at the first press`: `expected '100 × 100' to be '99 × 99'`. Also checked: without keeping the corner in the window before the step, a corner pushed out by keys and then by the pointer fails it with `expected '100 × 100' to be '99 × 100'`.
- [x] 1.4 In the same file, keep every arrow key from the page while the overlay is up, and move nothing before a rectangle shows.
  - tdd: yes — new behaviour
  - Acceptance: "Page ignores the arrow keys" passes, the key event's default is prevented and it does not reach a listener on the page; "No rectangle yet" passes, sending the outlined element's corners; Escape still cancels.
  - red: `npm test` → `× never reach the page, and move nothing before a rectangle shows`: `expected false to be true`

## 2. Text

- [x] 2.1 `README.md`, `CHANGELOG.md` under Unreleased and `store/listing.md` mention the arrow keys. `PRIVACY.md` needs no change: the keys stay on the overlay.
  - tdd: no — documentation
  - Acceptance: each of the three files says that the arrow keys adjust the rectangle while the button is down, ten pixels with Shift.

## 3. Verify

- [x] 3.1 `npm run typecheck`, `npm test` and `npm run package` pass.
  - tdd: no — the checks themselves
  - Acceptance: all three exit 0.
  - Result: all three exit 0, 175 tests.
- [x] 3.2 Run the build in headless Chrome at densities 1, 1.25 and 2: hold the mouse button, press arrow keys with and without Shift, move the mouse, release, and compare the label with the PNG. Include a press at the right edge.
  - tdd: no — a check of the built extension
  - Acceptance: Chrome delivers the keys while the button is held; each label equals its PNG's size; a press at the edge changes nothing; the page did not scroll.
  - Result (2026-12-21): headless Chrome 159, the build with keys sent through the DevTools protocol while the mouse button was held, at densities 1, 1.25, 1.5 and 2, one run on a right-to-left page and two on a page taller than the window. Chrome delivered every key. Each press changed the label by exactly 1, or 10 with Shift; at density 2 that is half a CSS pixel, so odd sizes such as `667 × 342` were reached. After the mouse moved on, the label kept the shift, and the PNG equalled it. At the right edge, Right and Shift+Right changed nothing and one Left took one pixel off; the PNG matched. Before a drag, arrow keys reached no page listener, the tall page did not scroll and no label showed; once the overlay was gone, keys reached the page again. The label and drag checks of earlier changes still pass at 1.25: 8 of 8 and 14 of 14.
- [x] 3.3 By hand, in Chrome on Linux with `dist/` loaded unpacked: drag, press the arrow keys with the button held, move the mouse a little, release.
  - tdd: no — needs a real mouse and keyboard
  - Acceptance: the label follows each press and the saved file has the size it gave.
  - Result (2026-12-21): the operator dragged on a real page, used the arrow keys with the button
    held, and reported "it works". The saved image they sent is the part of the page they chose,
    with neither the label nor the rectangle in it. This is the first run with a real keyboard
    and a real mouse; the size match itself rests on 3.2.
- [x] 3.4 Every CI check is green on the pull request.
  - tdd: no — the CI run is the check
  - Acceptance: each check by name passes on the head commit.
  - Result (2026-12-21): on pull request #13, head `2849e45`, the one required check `ci` reads
    success and the merge state is CLEAN.
