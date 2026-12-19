import { describe, expect, it } from "vitest";
import { bytesToDataUrl } from "./data-url";
import { pngHeader } from "../../test/png-header";
import { pngSize } from "./png";

describe("pngSize", () => {
  it("reads the width and height from the IHDR chunk", () => {
    expect(pngSize(bytesToDataUrl(pngHeader(1600, 1200), "image/png"))).toEqual({
      width: 1600,
      height: 1200,
    });
  });

  it("refuses data that is not a PNG", () => {
    expect(() => pngSize("data:image/png;base64,RkFLRTM=")).toThrow("Not a PNG");
  });
});
