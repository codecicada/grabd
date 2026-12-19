# Design

Motivation: see proposal.md. Behaviour: see specs/full-page-capture/spec.md and specs/screenshot-saving/spec.md. Each decision below is a short ADR.

Seam: `src/core/full-page.ts` and `src/chrome/full-page.ts` — `canvasHeight`, which caps the joined image, becomes `imageParts`, which splits it; the capture loop joins into one canvas per part; `fileName` and `savePng` gain an optional part number. Scrolling, pacing, the badge count and the stop rules are unchanged.

## 1. Split the joined image into parts in the pure core

**Context.** One canvas holds at most 32,767 rows and 268,435,456 pixels. `canvasHeight` cuts the image there and reports `capped`.

**Decision.** `canvasHeight` is replaced by `imageParts(pageHeight, scale, width)`: the heights, in device pixels, of the parts the joined image needs, each the most a canvas `width` wide may hold, `min(32767, floor(268435456 / width))`, except the last. One part when the page fits. `splitSlice(slice, parts)` cuts a slice, whose `destY` counts from the top of the whole image, into one piece per part it crosses, each with its part's index and a `destY` from that part's top. Refactors the owner rather than adding a second size function. Needed by "Page past the limit", "Width lowers the limit" and "Page under the limit".

**Consequences.** The total height is the sum of the parts, so `screenOffsets` and `stitchSlice` are unchanged. A screen that crosses a part's bottom is drawn into both parts, and no row is drawn twice.

**Alternatives.** Parts of equal height: shorter parts for no gain, and a part count that changes the height of every part. Rejected.

## 2. Join each part on its own canvas, save all parts at the end

**Context.** Several canvases at the limit at once would use gigabytes. The spec saves nothing when the user switches tabs midway.

**Decision.** The loop keeps one stitcher at a time. When the rows drawn reach the bottom of a part, it encodes that part to a PNG data URL, keeps it, and drops the canvas before starting the next. When every screen is captured, it saves the parts in order. The result `capped` goes, and with it the "!" for a cut page in `background.ts`. Needed by "Page past the limit", "User switches tabs" and "Page taller than the canvas limit".

**Consequences.** Memory holds one raw canvas plus the encoded parts, which are compressed. A stop midway drops the parts already encoded, so nothing is saved, as today.

**Alternatives.** Save each part as soon as it is full: less memory, but a tab switch would leave the top of the page in Downloads. Rejected for the spec's "saves nothing".

## 3. Part number in the file name

**Context.** `fileName(url, date)` gives `grabd-<site>-<date>-<time>.png`; `savePng` saves under it with `conflictAction: "uniquify"`.

**Decision.** `fileName(url, date, part?)` adds `-<part>` before `.png` when `part` is given, and `savePng` passes it through. The loop gives a part number only when there is more than one part. Needed by "Parts numbered in page order" and "Page under the limit".

**Consequences.** Visible part, selection and short pages keep their names.

**Alternatives.** A folder per capture: unlike every other capture, chosen against in explore.

## Risks

- A user whose Chrome asks where to save each file gets one dialog per part: noted in the README.
- Encoding a part at the limit takes about a second or two; the badge count pauses meanwhile.
