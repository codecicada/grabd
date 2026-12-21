# Tasks

## 1. Keys

- [ ] 1.1 In `src/selection/overlay.ts`, during a drag, move the corner under the pointer by one saved pixel per arrow key, ten with Shift, kept as a whole-pixel shift per axis and added to every later pointer position; release sends the adjusted corner. Tests in `src/selection/overlay.test.ts`, with a `key` helper that can hold Shift.
  - tdd: yes — new behaviour
  - Acceptance: "Arrow key moves the corner one pixel", "Shift moves ten pixels" and "Shift survives the mouse" pass: the label and the sent `end` both move, and a new press starts with no shift.
- [ ] 1.2 In the same file, place a shifted corner at `(round(pointer * density) + shift) / density`.
  - tdd: yes — new behaviour
  - Acceptance: at a stubbed `devicePixelRatio` of 1.25, ten presses of the right arrow each add exactly one to the label's width, and the sent `end` gives the same width through `cropBox`.
- [ ] 1.3 In the same file, ignore a press that would take the corner past an edge of the window.
  - tdd: yes — new behaviour
  - Acceptance: "Corner stops at the edge" passes at the right and bottom edges and at zero, and one press back moves the corner at once.
- [ ] 1.4 In the same file, keep every arrow key from the page while the overlay is up, and move nothing before a rectangle shows.
  - tdd: yes — new behaviour
  - Acceptance: "Page ignores the arrow keys" passes, the key event's default is prevented and it does not reach a listener on the page; "No rectangle yet" passes, sending the outlined element's corners; Escape still cancels.

## 2. Text

- [ ] 2.1 `README.md`, `CHANGELOG.md` under Unreleased and `store/listing.md` mention the arrow keys. `PRIVACY.md` needs no change: the keys stay on the overlay.
  - tdd: no — documentation
  - Acceptance: each of the three files says that the arrow keys adjust the rectangle while the button is down, ten pixels with Shift.

## 3. Verify

- [ ] 3.1 `npm run typecheck`, `npm test` and `npm run package` pass.
  - tdd: no — the checks themselves
  - Acceptance: all three exit 0.
- [ ] 3.2 Run the build in headless Chrome at densities 1, 1.25 and 2: hold the mouse button, press arrow keys with and without Shift, move the mouse, release, and compare the label with the PNG. Include a press at the right edge.
  - tdd: no — a check of the built extension
  - Acceptance: Chrome delivers the keys while the button is held; each label equals its PNG's size; a press at the edge changes nothing; the page did not scroll.
- [ ] 3.3 By hand, in Chrome on Linux with `dist/` loaded unpacked: drag, press the arrow keys with the button held, move the mouse a little, release.
  - tdd: no — needs a real mouse and keyboard
  - Acceptance: the label follows each press and the saved file has the size it gave.
- [ ] 3.4 Every CI check is green on the pull request.
  - tdd: no — the CI run is the check
  - Acceptance: each check by name passes on the head commit.
