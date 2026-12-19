import { describe, expect, it } from "vitest";
import { canvasHeight, MIN_CAPTURE_GAP_MS, nextCaptureDelay, screenOffsets, stitchSlice } from "./full-page";

describe("canvasHeight", () => {
  it("is the page height in device pixels", () => {
    expect(canvasHeight(3000, 2, 2000)).toEqual({ height: 6000, capped: false });
  });

  it("stops at Chrome's 32,767-pixel side", () => {
    expect(canvasHeight(20_000, 2, 2000)).toEqual({ height: 32_767, capped: true });
  });

  it("stops at Chrome's canvas area for a wide image", () => {
    expect(canvasHeight(30_000, 1, 10_000)).toEqual({ height: 26_843, capped: true });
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

describe("stitchSlice", () => {
  it("draws the whole first screen at the top", () => {
    expect(stitchSlice(0, 1, 0, 1000, 2500)).toEqual({ sourceY: 0, destY: 0, rows: 1000 });
  });

  it("keeps only the new rows of a last screen the browser clamped", () => {
    expect(stitchSlice(1500, 1, 2000, 1000, 2500)).toEqual({ sourceY: 500, destY: 2000, rows: 500 });
  });

  it("doubles every value at scale 2", () => {
    expect(stitchSlice(1500, 2, 4000, 2000, 5000)).toEqual({ sourceY: 1000, destY: 4000, rows: 1000 });
  });

  it("cuts the last slice at a capped output", () => {
    expect(stitchSlice(2000, 1, 2000, 1000, 2400)).toEqual({ sourceY: 0, destY: 2000, rows: 400 });
  });

  it("draws nothing when an earlier screen covered it all", () => {
    expect(stitchSlice(0, 1, 1000, 1000, 1000)).toBeNull();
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
