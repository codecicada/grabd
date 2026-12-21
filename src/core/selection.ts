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
 * The box to cut from a capture of `viewport`, in the capture's own pixels. The scale is the
 * page's `density`, which covers both the screen and page zoom, and which the overlay's size
 * label uses too. Developer tools can fake it, so it has to match the image: Chrome rounds
 * `viewport` to whole CSS pixels, hence to within one of them. Otherwise the image decides.
 */
export function cropBox(rect: Rect, viewport: Size, image: Size, density: number): Rect {
  const matches = Math.abs(viewport.width * density - image.width) <= density;
  const scale = matches ? density : image.width / viewport.width;
  const left = clamp(Math.round(rect.x * scale), image.width);
  const top = clamp(Math.round(rect.y * scale), image.height);
  const right = clamp(Math.round((rect.x + rect.width) * scale), image.width);
  const bottom = clamp(Math.round((rect.y + rect.height) * scale), image.height);
  return { x: left, y: top, width: right - left, height: bottom - top };
}
