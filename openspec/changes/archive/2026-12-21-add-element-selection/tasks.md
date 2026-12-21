# Tasks

## 1. Overlay

- [x] 1.1 In `src/selection/overlay.ts`, outline the element under the pointer before a press: `elementsFromPoint` without the overlay, an SVG part's outermost `svg`. Tests in `src/selection/overlay.test.ts`, with `elementsFromPoint` and the boxes stubbed, since jsdom has no layout.
  - tdd: yes — new behaviour
  - red: `npm test` → `× outlines the element under the pointer, and follows the pointer`: `expected 'none' to be '20,20,300,200'`, and `× outlines the whole of an SVG icon`
  - Acceptance: "Pointer moves over the page" and "SVG icon" pass.
- [x] 1.2 In the same file, cut the outline to the window and to each ancestor that clips it.
  - tdd: yes — new behaviour
  - red: `npm test` → `× stops the outline at the edges of the window, without its scrollbar`, `× stops the outline at the edges of a panel that scrolls` and `× does not cut an element that its panel does not clip`
  - Acceptance: "Element larger than the window" and "Content of a scrolling panel" pass; so do a fixed element inside a clipping panel, and an absolute one whose clipping ancestor is static, both left whole.
- [x] 1.3 In the same file, give no outline for `html`, `body`, what fills the window without its scrollbars, and what shows under 4 pixels wide or high.
  - tdd: yes — new behaviour
  - red: `npm test` → `× outlines nothing on the blank page, and a click there cancels`: a message was sent
  - Acceptance: with no outline, a click removes the overlay and sends no message, as in "Click on the blank page".
- [x] 1.4 In the same file, tell a click from a drag at 4 pixels: a click sends the outline's corners as `start` and `end`, a drag its two points. Hold the number equal to `MIN_SELECTION` in a test.
  - tdd: yes — new behaviour
  - red: `npm test` → `× sends the element's corners on a click, even one that shakes a little`: `expected '50,47,3,3' to be '40,40,100,50'`, and `× sends the element clicked before the pointer has moved`
  - Acceptance: "Click saves the element", "Click before the pointer has moved" and "Drag from an outlined element" pass, a 300 by 2 drag is still sent as a drag, and the existing drag, Escape, right-click and wheel tests pass unchanged.

## 2. Text

- [x] 2.1 `README.md`: Selection takes a click or a drag, and a click cancels only on the blank page. `CHANGELOG.md`: two lines under Unreleased. `store/listing.md`: the Selection line and the `scripting` justification. `PRIVACY.md`: Selection reads where the elements under the pointer are, not what they contain.
  - tdd: no — documentation
  - Acceptance: `git grep -n "plain click" -- README.md store` prints nothing, and each file above mentions the click.

## 3. Verify

- [x] 3.1 `npm run typecheck`, `npm test`, `npm run package` and `npm run screenshots` pass.
  - tdd: no — the checks themselves
  - Acceptance: all four exit 0, and `store/screenshots/selection.png` is unchanged.
- [x] 3.2 Run the build in headless Chrome on a page with a card, a scrolling panel, an element taller than the window, an SVG icon and a frame: click each and compare the PNG's size with the visible box; click the background; drag.
  - tdd: no — a check of the built extension
  - Acceptance: every size matches, the background saves nothing, and no PNG shows the dimming or the outline.
  - Result: headless Chrome 159, 14 cases each at screen density 1, 1.25 and 2, and on a page without a doctype: every size and corner colour matched, and the background, a thin drag, Escape and right-click captured nothing.
- [x] 3.3 By hand, in Chrome on Linux with `dist/` loaded unpacked: click a card, a picture and a table cell on real pages, once from the menu and once by shortcut; then drag, press Escape, right-click, and click the background.
  - tdd: no — needs a real mouse
  - Acceptance: each PNG is what was outlined, and the three ways to cancel save nothing.
  - Result, 2026-12-21, Chrome on Linux: the tester reported that it works as intended, with two captures from a real page: one card cut exactly at its border, and one free rectangle. There were no separate notes for a picture, a table cell, the shortcut or the ways to cancel; the shortcut rests on `src/background.test.ts`, the ways to cancel on the headless run in 3.2, and a picture and a table cell on two cases added to that run afterwards, which passed at screen density 1 and 2.
- [x] 3.4 Every CI check is green on the pull request.
  - tdd: no — the CI run is the check
  - Acceptance: each check by name passes on the head commit.
  - Result: `ci` passed on `9f27669`, pull request 11.
