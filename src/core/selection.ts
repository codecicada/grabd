export interface Point {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface Rect extends Point, Size {}

/** A rectangle under this many CSS pixels wide or high is a click, not a selection. */
export const MIN_SELECTION = 4;

const clamp = (value: number, max: number) => Math.min(Math.max(value, 0), max);

/**
 * The CSS-pixel rectangle a drag from `start` to `end` marks, in any direction, stopped at
 * the edges of `viewport`. `null` when it is too small to be a selection.
 */
export function selectionRect(start: Point, end: Point, viewport: Size): Rect | null {
  const left = clamp(Math.min(start.x, end.x), viewport.width);
  const right = clamp(Math.max(start.x, end.x), viewport.width);
  const top = clamp(Math.min(start.y, end.y), viewport.height);
  const bottom = clamp(Math.max(start.y, end.y), viewport.height);
  const width = right - left;
  const height = bottom - top;
  if (width < MIN_SELECTION || height < MIN_SELECTION) return null;
  return { x: left, y: top, width, height };
}

/**
 * The box to cut from a capture of `viewport`, in the capture's own pixels. The scale comes
 * from the image, so it covers both the device pixel ratio and page zoom.
 */
export function cropBox(rect: Rect, viewport: Size, image: Size): Rect {
  const scale = image.width / viewport.width;
  const left = clamp(Math.round(rect.x * scale), image.width);
  const top = clamp(Math.round(rect.y * scale), image.height);
  const right = clamp(Math.round((rect.x + rect.width) * scale), image.width);
  const bottom = clamp(Math.round((rect.y + rect.height) * scale), image.height);
  return { x: left, y: top, width: right - left, height: bottom - top };
}
