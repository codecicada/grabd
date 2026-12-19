import { isCapturable } from "../core/capturable";
import { fileName } from "../core/file-name";

export type CaptureResult = "saved" | "refused";

/**
 * Captures what the window shows of `tab` and saves it to Downloads as a PNG.
 * Returns "refused" when Chrome does not allow the capture; nothing is saved then.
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
  await savePng(dataUrl, tab.url, now);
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
