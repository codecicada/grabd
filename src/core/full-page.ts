/** Geometry and pacing of an entire-page capture. Pure: no Chrome, no DOM. */

/** Chrome allows two `captureVisibleTab` calls a second. */
export const MIN_CAPTURE_GAP_MS = 500;

// Chrome's canvas limits, as MDN's `<canvas>` page gives them.
const MAX_CANVAS_SIDE = 32_767;
const MAX_CANVAS_AREA = 268_435_456;

/** The rows of one capture to draw, and where they go in the joined image. Device pixels. */
export interface Slice {
  sourceX: number;
  sourceY: number;
  width: number;
  destY: number;
  rows: number;
}

/** A rectangle: in CSS pixels in the window, or in device pixels in a capture. */
export interface Area {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** `area`, in CSS pixels, as device pixels in a capture of `image`'s size: scaled, rounded, clipped. */
export function deviceArea(area: Area, scale: number, image: { width: number; height: number }): Area {
  const x = Math.max(0, Math.round(area.x * scale));
  const y = Math.max(0, Math.round(area.y * scale));
  const right = Math.min(image.width, Math.round((area.x + area.width) * scale));
  const bottom = Math.min(image.height, Math.round((area.y + area.height) * scale));
  return { x, y, width: Math.max(0, right - x), height: Math.max(0, bottom - y) };
}

/**
 * Heights, in device pixels, of the images the page at `scale` is saved in: each as tall as a
 * canvas `imageWidth` pixels wide may be, the last shorter. One part when the page fits.
 */
export function imageParts(pageHeight: number, scale: number, imageWidth: number): number[] {
  const limit = Math.min(MAX_CANVAS_SIDE, Math.floor(MAX_CANVAS_AREA / imageWidth));
  const parts: number[] = [];
  for (let left = Math.round(pageHeight * scale); left > 0; left -= limit) parts.push(Math.min(left, limit));
  return parts.length === 0 ? [0] : parts;
}

/**
 * `slice`, whose `destY` counts from the top of the whole image, cut into one piece for each of
 * the `parts` it crosses, with `destY` counted from the top of that part.
 */
export function splitSlice(slice: Slice, parts: number[]): { part: number; slice: Slice }[] {
  const pieces: { part: number; slice: Slice }[] = [];
  let top = 0;
  for (let part = 0; part < parts.length; part++) {
    const bottom = top + (parts[part] ?? 0);
    const start = Math.max(slice.destY, top);
    const end = Math.min(slice.destY + slice.rows, bottom);
    if (end > start) {
      pieces.push({
        part,
        slice: { ...slice, sourceY: slice.sourceY + start - slice.destY, destY: start - top, rows: end - start },
      });
    }
    top = bottom;
  }
  return pieces;
}

/** CSS offsets to scroll to, one viewport apart from the top, until `height` device rows are covered. */
export function screenOffsets(height: number, viewportHeight: number, scale: number): number[] {
  const offsets: number[] = [];
  for (let y = 0; offsets.length === 0 || y * scale < height; y += viewportHeight) offsets.push(y);
  return offsets;
}

/**
 * Which part of a capture taken at `scrollY` to draw: the rows of `area` (the scrolled page or
 * panel, in the capture's device pixels) below `coveredRows`, which earlier captures drew, and
 * above `outputHeight`. `null` when the capture adds nothing.
 */
export function stitchSlice(
  scrollY: number,
  scale: number,
  coveredRows: number,
  area: Area,
  outputHeight: number,
): Slice | null {
  const top = Math.round(scrollY * scale);
  const start = Math.max(0, coveredRows - top);
  const end = Math.min(area.height, outputHeight - top);
  if (end <= start) return null;
  return { sourceX: area.x, sourceY: area.y + start, width: area.width, destY: top + start, rows: end - start };
}

/** Milliseconds to wait before the next capture, so captures stay `MIN_CAPTURE_GAP_MS` apart. */
export function nextCaptureDelay(lastCaptureAt: number | undefined, now: number): number {
  if (lastCaptureAt === undefined) return 0;
  return Math.max(0, lastCaptureAt + MIN_CAPTURE_GAP_MS - now);
}
