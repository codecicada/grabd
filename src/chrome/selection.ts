import { isCapturable } from "../core/capturable";
import { pngSize } from "../core/png";
import { cropBox, selectionRect, type Point, type Size } from "../core/selection";
import { selectArea } from "../selection/overlay";
import { deliverPng, type CaptureResult } from "./capture";
import { cropPng } from "./crop";

export type StartResult = "started" | "refused";

/**
 * Draws the selection overlay on `tab`. The overlay reports the drag by message, which
 * `finishSelection` handles. "refused" when Chrome does not let grabd capture or draw there.
 */
export async function startSelection(tab: { id?: number; url?: string }): Promise<StartResult> {
  if (tab.id === undefined || !isCapturable(tab.url)) return "refused";
  try {
    await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: selectArea });
  } catch {
    return "refused";
  }
  return "started";
}

/** What the overlay sends when the user releases the mouse. CSS pixels. */
export interface SelectionMessage {
  type: "selection";
  start: Point;
  end: Point;
  viewport: Size;
  /** The page's `devicePixelRatio`: saved pixels per CSS pixel. */
  density: number;
}

export type FinishResult = CaptureResult | "cancelled";

/**
 * Copies or saves the area the user dragged: captures the window, crops the capture to the
 * rectangle and delivers it. "cancelled", with nothing captured, when the drag is too small to be a
 * selection.
 */
export async function finishSelection(
  message: SelectionMessage,
  tab: { windowId: number; url?: string },
  now: Date,
): Promise<FinishResult> {
  const rect = selectionRect(message.start, message.end, message.viewport);
  if (rect === null) return "cancelled";
  let dataUrl: string;
  try {
    dataUrl = await chrome.tabs.captureVisibleTab(tab.windowId, { format: "png" });
  } catch {
    return "refused";
  }
  const box = cropBox(rect, message.viewport, pngSize(dataUrl), message.density);
  return deliverPng(await cropPng(dataUrl, box), tab.url, now);
}
