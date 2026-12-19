import { dataUrlToBytes } from "./data-url";
import type { Size } from "./selection";

const SIGNATURE = [137, 80, 78, 71, 13, 10, 26, 10];

/** The pixel size of a PNG data URL, read from its IHDR chunk. */
export function pngSize(dataUrl: string): Size {
  const bytes = dataUrlToBytes(dataUrl);
  if (bytes.length < 24 || SIGNATURE.some((byte, i) => bytes[i] !== byte)) {
    throw new Error("Not a PNG");
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return { width: view.getUint32(16), height: view.getUint32(20) };
}

