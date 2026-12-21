# Tasks

## 1. Overlay

- [ ] 1.1 In `src/selection/overlay.ts`, outline the element under the pointer before a press: `elementsFromPoint` without the overlay, an SVG part's outermost `svg`. Tests in `src/selection/overlay.test.ts`, with `elementsFromPoint` and the boxes stubbed, since jsdom has no layout.
  - tdd: yes — new behaviour
  - Acceptance: "Pointer moves over the page" and "SVG icon" pass.
- [ ] 1.2 In the same file, cut the outline to the window and to each ancestor that clips it.
  - tdd: yes — new behaviour
  - Acceptance: "Element larger than the window" and "Content of a scrolling panel" pass; so do a fixed element inside a clipping panel, and an absolute one whose clipping ancestor is static, both left whole.
- [ ] 1.3 In the same file, give no outline for `html`, `body`, what fills the window without its scrollbars, and what shows under 4 pixels wide or high.
  - tdd: yes — new behaviour
  - Acceptance: with no outline, a click removes the overlay and sends no message, as in "Click on the blank page".
- [ ] 1.4 In the same file, tell a click from a drag at 4 pixels: a click sends the outline's corners as `start` and `end`, a drag its two points. Hold the number equal to `MIN_SELECTION` in a test.
  - tdd: yes — new behaviour
  - Acceptance: "Click saves the element", "Click before the pointer has moved" and "Drag from an outlined element" pass, a 300 by 2 drag is still sent as a drag, and the existing drag, Escape, right-click and wheel tests pass unchanged.

## 2. Text

- [ ] 2.1 `README.md`: Selection takes a click or a drag, and a click cancels only on the blank page. `CHANGELOG.md`: two lines under Unreleased. `store/listing.md`: the Selection line and the `scripting` justification. `PRIVACY.md`: Selection reads where the elements under the pointer are, not what they contain.
  - tdd: no — documentation
  - Acceptance: `git grep -n "plain click" -- README.md store` prints nothing, and each file above mentions the click.

## 3. Verify

- [ ] 3.1 `npm run typecheck`, `npm test`, `npm run package` and `npm run screenshots` pass.
  - tdd: no — the checks themselves
  - Acceptance: all four exit 0, and `store/screenshots/selection.png` is unchanged.
- [ ] 3.2 Run the build in headless Chrome on a page with a card, a scrolling panel, an element taller than the window, an SVG icon and a frame: click each and compare the PNG's size with the visible box; click the background; drag.
  - tdd: no — a check of the built extension
  - Acceptance: every size matches, the background saves nothing, and no PNG shows the dimming or the outline.
- [ ] 3.3 By hand, in Chrome on Linux with `dist/` loaded unpacked: click a card, a picture and a table cell on real pages, once from the menu and once by shortcut; then drag, press Escape, right-click, and click the background.
  - tdd: no — needs a real mouse
  - Acceptance: each PNG is what was outlined, and the three ways to cancel save nothing.
- [ ] 3.4 Every CI check is green on the pull request.
  - tdd: no — the CI run is the check
  - Acceptance: each check by name passes on the head commit.
