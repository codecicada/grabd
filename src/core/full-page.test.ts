import { describe, expect, it } from "vitest";
import {
  deviceArea,
  imageParts,
  MIN_CAPTURE_GAP_MS,
  nextCaptureDelay,
  screenOffsets,
  splitSlice,
  stitchSlice,
} from "./full-page";

describe("imageParts", () => {
  it("is one part, the page height in device pixels, when the page fits", () => {
    expect(imageParts(3000, 2, 2000)).toEqual([6000]);
  });

  it("splits at Chrome's 32,767-pixel side, the last part shorter", () => {
    expect(imageParts(40_000, 1, 1000)).toEqual([32_767, 7233]);
    expect(imageParts(20_000, 2, 2000)).toEqual([32_767, 7233]);
  });

  it("splits at Chrome's canvas area for a wide image", () => {
    expect(imageParts(30_000, 1, 10_000)).toEqual([26_843, 3157]);
  });

  it("makes as many full parts as the page needs", () => {
    expect(imageParts(100_000, 1, 1000)).toEqual([32_767, 32_767, 32_767, 1699]);
  });
});

describe("splitSlice", () => {
  const parts = [32_767, 7233];

  it("keeps a slice inside one part as it is", () => {
    const slice = { sourceX: 0, sourceY: 0, width: 1000, destY: 1000, rows: 600 };
    expect(splitSlice(slice, parts)).toEqual([{ part: 0, slice }]);
  });

  it("cuts a slice that crosses the bottom of a part into both parts", () => {
    const slice = { sourceX: 10, sourceY: 100, width: 1000, destY: 32_000, rows: 1200 };
    expect(splitSlice(slice, parts)).toEqual([
      { part: 0, slice: { sourceX: 10, sourceY: 100, width: 1000, destY: 32_000, rows: 767 } },
      { part: 1, slice: { sourceX: 10, sourceY: 867, width: 1000, destY: 0, rows: 433 } },
    ]);
  });

  it("moves a slice in a later part to that part's top", () => {
    const slice = { sourceX: 0, sourceY: 0, width: 1000, destY: 33_767, rows: 600 };
    expect(splitSlice(slice, parts)).toEqual([
      { part: 1, slice: { sourceX: 0, sourceY: 0, width: 1000, destY: 1000, rows: 600 } },
    ]);
  });
});

describe("screenOffsets", () => {
  it("steps one viewport at a time from the top", () => {
    expect(screenOffsets(3000, 1000, 1)).toEqual([0, 1000, 2000]);
  });

  it("adds a last screen for a partial one", () => {
    expect(screenOffsets(2500, 1000, 1)).toEqual([0, 1000, 2000]);
  });

  it("gives one screen for a page that fits", () => {
    expect(screenOffsets(800, 1000, 1)).toEqual([0]);
  });

  it("counts device rows at scale 2", () => {
    expect(screenOffsets(6000, 1000, 2)).toEqual([0, 1000, 2000]);
  });

  it("stops at a capped height", () => {
    const offsets = screenOffsets(32_767, 1000, 2);
    expect(offsets.at(-1)).toBe(16_000);
    expect(offsets).toHaveLength(17);
  });
});

describe("deviceArea", () => {
  const image = { width: 1600, height: 1200 };

  it("is the whole image for the whole window", () => {
    expect(deviceArea({ x: 0, y: 0, width: 800, height: 600 }, 2, image)).toEqual({
      x: 0,
      y: 0,
      width: 1600,
      height: 1200,
    });
  });

  it("scales a panel's rectangle to device pixels", () => {
    expect(deviceArea({ x: 150, y: 64, width: 600, height: 536 }, 2, image)).toEqual({
      x: 300,
      y: 128,
      width: 1200,
      height: 1072,
    });
  });

  it("stops at the edges of the image", () => {
    expect(deviceArea({ x: 700, y: 500, width: 200, height: 200 }, 2, image)).toEqual({
      x: 1400,
      y: 1000,
      width: 200,
      height: 200,
    });
  });
});

describe("stitchSlice", () => {
  // The whole of an 800 by 1000 capture.
  const whole = { x: 0, y: 0, width: 800, height: 1000 };

  it("draws the whole first screen at the top", () => {
    expect(stitchSlice(0, 1, 0, whole, 2500)).toEqual({ sourceX: 0, sourceY: 0, width: 800, destY: 0, rows: 1000 });
  });

  it("keeps only the new rows of a last screen the browser clamped", () => {
    expect(stitchSlice(1500, 1, 2000, whole, 2500)).toEqual({
      sourceX: 0,
      sourceY: 500,
      width: 800,
      destY: 2000,
      rows: 500,
    });
  });

  it("doubles every value at scale 2", () => {
    const whole2 = { x: 0, y: 0, width: 1600, height: 2000 };
    expect(stitchSlice(1500, 2, 4000, whole2, 5000)).toEqual({
      sourceX: 0,
      sourceY: 1000,
      width: 1600,
      destY: 4000,
      rows: 1000,
    });
  });

  it("cuts the last slice at a capped output", () => {
    expect(stitchSlice(2000, 1, 2000, whole, 2400)).toEqual({
      sourceX: 0,
      sourceY: 0,
      width: 800,
      destY: 2000,
      rows: 400,
    });
  });

  it("draws nothing when an earlier screen covered it all", () => {
    expect(stitchSlice(0, 1, 1000, whole, 1000)).toBeNull();
  });

  it("takes a panel's rows from where the panel sits in the capture", () => {
    const panel = { x: 300, y: 128, width: 1200, height: 1072 };
    expect(stitchSlice(536, 2, 1072, panel, 3216)).toEqual({
      sourceX: 300,
      sourceY: 128,
      width: 1200,
      destY: 1072,
      rows: 1072,
    });
  });
});

describe("nextCaptureDelay", () => {
  it("waits nothing before the first capture", () => {
    expect(nextCaptureDelay(undefined, 1000)).toBe(0);
  });

  it("waits out the rest of the gap", () => {
    expect(nextCaptureDelay(1000, 1200)).toBe(MIN_CAPTURE_GAP_MS - 200);
  });

  it("waits nothing once the gap has passed", () => {
    expect(nextCaptureDelay(1000, 1600)).toBe(0);
  });
});
