import { bytesToDataUrl, dataUrlToBytes } from "../core/data-url";
import type { Rect } from "../core/selection";

/** Cuts `box`, in the image's own pixels, out of a PNG data URL and returns it as a PNG. */
export async function cropPng(dataUrl: string, box: Rect): Promise<string> {
  const source = new Blob([dataUrlToBytes(dataUrl) as BlobPart], { type: "image/png" });
  const bitmap = await createImageBitmap(source, box.x, box.y, box.width, box.height);
  const canvas = new OffscreenCanvas(box.width, box.height);
  const context = canvas.getContext("2d");
  if (context === null) throw new Error("No 2D context on OffscreenCanvas.");
  context.drawImage(bitmap, 0, 0);
  bitmap.close();
  const png = await canvas.convertToBlob({ type: "image/png" });
  return bytesToDataUrl(new Uint8Array(await png.arrayBuffer()), "image/png");
}

