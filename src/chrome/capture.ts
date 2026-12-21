import { isCapturable } from "../core/capturable";
import { dataUrlToBytes } from "../core/data-url";
import { fileName } from "../core/file-name";
import { isCopying } from "./copying";

/** Where a capture went: the clipboard or Downloads. */
export type Delivery = "copied" | "saved";
export type CaptureResult = Delivery | "refused";

/**
 * Captures what the window shows of `tab` and copies it or saves it to Downloads, as a PNG.
 * Returns "refused" when Chrome does not allow the capture; it goes nowhere then.
 */
export async function captureVisible(
  tab: { windowId: number; url?: string },
  now: Date,
): Promise<CaptureResult> {
  if (!isCapturable(tab.url)) return "refused";
  let dataUrl: string;
  try {
    dataUrl = await chrome.tabs.captureVisibleTab(tab.windowId, { format: "png" });
  } catch {
    return "refused";
  }
  return deliverPng(dataUrl, tab.url, now);
}

/**
 * Copies a PNG data URL to the clipboard when the user turned copying on, else saves it to
 * Downloads. Saves it too when Chrome refuses the copy, so that no capture is lost.
 */
export async function deliverPng(dataUrl: string, url: string | undefined, now: Date): Promise<Delivery> {
  if (await isCopying()) {
    try {
      const png = new Blob([dataUrlToBytes(dataUrl) as BlobPart], { type: "image/png" });
      await navigator.clipboard.write([new ClipboardItem({ "image/png": png })]);
      return "copied";
    } catch {
      // Falls through to the download.
    }
  }
  await savePng(dataUrl, url, now);
  return "saved";
}

/**
 * Saves a PNG data URL to Downloads, named after the page `url` and the time `now`, and after
 * `part` when the capture is saved in several.
 */
export async function savePng(dataUrl: string, url: string | undefined, now: Date, part?: number): Promise<void> {
  await chrome.downloads.download({
    url: dataUrl,
    filename: fileName(url, now, part),
    saveAs: false,
    conflictAction: "uniquify",
  });
}
