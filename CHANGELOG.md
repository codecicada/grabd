# Changelog

Notable changes to grabd, newest first. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow
[Semantic Versioning](https://semver.org/).

## [0.1.0] - Unreleased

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
