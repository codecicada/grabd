import { bytesToDataUrl, dataUrlToBytes } from "../core/data-url";
import type { Slice } from "../core/full-page";

/** Joins captures, one slice at a time, into one image. */
export interface Stitcher {
  /** Draws `slice` of the PNG `dataUrl` at once, so the capture can be dropped. */
  add(dataUrl: string, slice: Slice): Promise<void>;
  /** Encodes the joined image as a PNG data URL. */
  toDataUrl(): Promise<string>;
}

/** A stitcher for an image `width` by `height` device pixels, on an `OffscreenCanvas`. */
export function createStitcher(width: number, height: number): Stitcher {
  const canvas = new OffscreenCanvas(width, height);
  const context = canvas.getContext("2d");
  if (context === null) throw new Error("No 2D context on OffscreenCanvas.");
  return {
    async add(dataUrl, slice) {
      const source = new Blob([dataUrlToBytes(dataUrl) as BlobPart], { type: "image/png" });
      const bitmap = await createImageBitmap(source, slice.sourceX, slice.sourceY, slice.width, slice.rows);
      context.drawImage(bitmap, 0, slice.destY);
      bitmap.close();
    },
    async toDataUrl() {
      const png = await canvas.convertToBlob({ type: "image/png" });
      return bytesToDataUrl(new Uint8Array(await png.arrayBuffer()), "image/png");
    },
  };
}
