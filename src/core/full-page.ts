/** Geometry and pacing of an entire-page capture. Pure: no Chrome, no DOM. */

/** Chrome allows two `captureVisibleTab` calls a second. */
export const MIN_CAPTURE_GAP_MS = 500;

// Chrome's canvas limits, as MDN's `<canvas>` page gives them.
const MAX_CANVAS_SIDE = 32_767;
const MAX_CANVAS_AREA = 268_435_456;

/** The rows of one capture to draw, and where they go in the joined image. Device pixels. */
export interface Slice {
  sourceY: number;
  destY: number;
  rows: number;
}

/**
 * Height of the joined image in device pixels: the page's height at `scale`, capped at what a
 * canvas `imageWidth` pixels wide may hold. `capped` says whether the page was cut.
 */
export function canvasHeight(
  pageHeight: number,
  scale: number,
  imageWidth: number,
): { height: number; capped: boolean } {
  const full = Math.round(pageHeight * scale);
  const limit = Math.min(MAX_CANVAS_SIDE, Math.floor(MAX_CANVAS_AREA / imageWidth));
  return full > limit ? { height: limit, capped: true } : { height: full, capped: false };
}

/** CSS offsets to scroll to, one viewport apart from the top, until `height` device rows are covered. */
export function screenOffsets(height: number, viewportHeight: number, scale: number): number[] {
  const offsets: number[] = [];
  for (let y = 0; offsets.length === 0 || y * scale < height; y += viewportHeight) offsets.push(y);
  return offsets;
}

/**
 * Which rows of a capture taken at `scrollY` to draw: those below `coveredRows`, which earlier
 * captures drew, and above `outputHeight`. `null` when the capture adds nothing.
 */
export function stitchSlice(
  scrollY: number,
  scale: number,
  coveredRows: number,
  imageHeight: number,
  outputHeight: number,
): Slice | null {
  const top = Math.round(scrollY * scale);
  const start = Math.max(0, coveredRows - top);
  const end = Math.min(imageHeight, outputHeight - top);
  if (end <= start) return null;
  return { sourceY: start, destY: top + start, rows: end - start };
}

/** Milliseconds to wait before the next capture, so captures stay `MIN_CAPTURE_GAP_MS` apart. */
export function nextCaptureDelay(lastCaptureAt: number | undefined, now: number): number {
  if (lastCaptureAt === undefined) return 0;
  return Math.max(0, lastCaptureAt + MIN_CAPTURE_GAP_MS - now);
}
