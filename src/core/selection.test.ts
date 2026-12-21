import { describe, expect, it } from "vitest";
import { cropBox, selectionRect } from "./selection";

const viewport = { width: 800, height: 600 };

describe("selectionRect", () => {
  it("gives the rectangle between the two points", () => {
    expect(selectionRect({ x: 10, y: 20 }, { x: 110, y: 70 }, viewport)).toEqual({
      x: 10,
      y: 20,
      width: 100,
      height: 50,
    });
  });

  it("gives the same rectangle for a drag up and to the left", () => {
    expect(selectionRect({ x: 110, y: 70 }, { x: 10, y: 20 }, viewport)).toEqual(
      selectionRect({ x: 10, y: 20 }, { x: 110, y: 70 }, viewport),
    );
  });

  it("stops at the edges of the window", () => {
    expect(selectionRect({ x: 700, y: 500 }, { x: 900, y: 650 }, viewport)).toEqual({
      x: 700,
      y: 500,
      width: 100,
      height: 100,
    });
    expect(selectionRect({ x: 50, y: 40 }, { x: -30, y: -10 }, viewport)).toEqual({
      x: 0,
      y: 0,
      width: 50,
      height: 40,
    });
  });

  it("is no selection under 4 CSS pixels wide or high", () => {
    expect(selectionRect({ x: 10, y: 10 }, { x: 10, y: 10 }, viewport)).toBeNull();
    expect(selectionRect({ x: 10, y: 10 }, { x: 13, y: 200 }, viewport)).toBeNull();
    expect(selectionRect({ x: 10, y: 10 }, { x: 200, y: 13 }, viewport)).toBeNull();
    expect(selectionRect({ x: 10, y: 10 }, { x: 14, y: 14 }, viewport)).not.toBeNull();
  });
});

describe("cropBox", () => {
  it("scales the rectangle to the captured image's pixels", () => {
    const rect = { x: 10, y: 20, width: 100, height: 50 };
    expect(cropBox(rect, viewport, { width: 1600, height: 1200 }, 2)).toEqual({
      x: 20,
      y: 40,
      width: 200,
      height: 100,
    });
    expect(cropBox(rect, viewport, { width: 800, height: 600 }, 1)).toEqual(rect);
  });

  it("rounds to whole pixels", () => {
    const rect = { x: 10.4, y: 0.6, width: 33.3, height: 33.3 };
    expect(cropBox(rect, viewport, { width: 1200, height: 900 }, 1.5)).toEqual({
      x: 16,
      y: 1,
      width: 50,
      height: 50,
    });
  });

  it("never runs past the image", () => {
    const rect = { x: 700, y: 500, width: 100, height: 100 };
    const box = cropBox(rect, viewport, { width: 1599, height: 1199 }, 2);
    expect(box.x + box.width).toBeLessThanOrEqual(1599);
    expect(box.y + box.height).toBeLessThanOrEqual(1199);
  });

  // Chrome rounds the window's size to whole CSS pixels: 1503 / 1.25 = 1202.4.
  it("rounds each edge at the page's own density, not at the ratio of two rounded widths", () => {
    const rect = { x: 0, y: 0, width: 1000, height: 1001 };
    const box = cropBox(rect, { width: 1202, height: 715 }, { width: 1503, height: 1894 }, 1.25);
    expect(box).toEqual({ x: 0, y: 0, width: 1250, height: 1251 });
  });

  it("ignores a density that the captured image does not have", () => {
    const rect = { x: 10, y: 20, width: 100, height: 50 };
    expect(cropBox(rect, viewport, { width: 800, height: 600 }, 3)).toEqual(rect);
  });
});
