# Changelog

Notable changes to grabd, newest first. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow
[Semantic Versioning](https://semver.org/).

## [0.2.0] - 2026-12-21

### Added

- "Copy instead of save", a switch in the menu, off by default: captures go to the clipboard
  instead of Downloads, in every mode, and a green "✓" on the button confirms each copy. Chrome
  asks for the optional `clipboardWrite` permission when you turn it on. A page saved in several
  PNGs still goes to Downloads.
- Selection outlines the element under the pointer, and a click captures it.
- While you drag in Selection, a label gives the size of the saved image in pixels.
- In French: the menu, the shortcut names and the description follow Chrome's display
  language, and stay in English for any other language.
- While you drag in Selection, the arrow keys move the corner you drag by one pixel of the saved
  image, ten with Shift. Letting go still saves. The page under the selection no longer gets the
  arrow keys.

### Changed

- In Selection, a click no longer cancels, except on the page's background. Escape and
  right-click still do.
- A selection on a zoomed page or a screen with a fractional density can differ by one pixel
  from before: its edges are now rounded at the page's exact density.
- grabd needs Chrome 157 or later; it needed 121.

## [0.1.0] - 2026-12-20

### Added

- Visible part: capture what the window shows, from the toolbar menu or Alt+Shift+V.
- Selection: drag a rectangle over the page and save that area, from the menu or
  Alt+Shift+S. Escape, right-click or a plain click cancels.
- Entire page: scroll the page by itself and save it whole, from the menu or Alt+Shift+F.
  Bars that stay in place appear once, and the page goes back to where it was.
- Pages that scroll an inner panel, like mail and file managers: the largest panel is
  captured whole.
- Pages taller than Chrome lets one image be: saved as numbered parts.
- Every capture is saved as a PNG straight to Downloads, named
  `grabd-<site>-<date>-<time>.png`.
