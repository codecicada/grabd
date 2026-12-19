import { describe, expect, it } from "vitest";
import { bytesToDataUrl, dataUrlToBytes } from "./data-url";

describe("data URLs", () => {
  it("encodes bytes as a base64 data URL", () => {
    expect(bytesToDataUrl(new Uint8Array([137, 80, 78, 71]), "image/png")).toBe(
      "data:image/png;base64,iVBORw==",
    );
  });

  it("decodes a base64 data URL to its bytes", () => {
    expect([...dataUrlToBytes("data:image/png;base64,iVBORw==")]).toEqual([137, 80, 78, 71]);
  });

  it("round-trips 1 MB without overflowing the stack", () => {
    const bytes = new Uint8Array(1024 * 1024).map((_, i) => (i * 31) % 256);
    expect(dataUrlToBytes(bytesToDataUrl(bytes, "image/png"))).toEqual(bytes);
  });
});
