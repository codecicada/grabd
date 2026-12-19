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
  await chrome.downloads.download({
    url: dataUrl,
    filename: fileName(tab.url, now),
    saveAs: false,
    conflictAction: "uniquify",
  });
  return "saved";
}
