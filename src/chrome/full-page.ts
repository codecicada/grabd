import { isCapturable } from "../core/capturable";
import { deviceArea, imageParts, nextCaptureDelay, screenOffsets, splitSlice, stitchSlice } from "../core/full-page";
import { pngSize } from "../core/png";
import { preparePage, restorePage, scrollPage, type PageMetrics } from "../full-page/page";
import { deliverPng, savePng, type CaptureResult } from "./capture";
import { createStitcher, type Stitcher } from "./stitch";

/** "busy": another capture is running. */
export type EntireResult = CaptureResult | "busy";

const PROGRESS_COLOR = "#2563eb";

let running = false;

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * Captures the whole of `tab`: scrolls it screen by screen, captures each screen at the pace
 * Chrome allows, and joins them. One PNG is copied or saved; when the page is taller than one
 * image may be, its several PNGs are always saved, since the clipboard holds one image. The
 * page is put back as it was, whatever happens. "refused", with nothing copied or saved, when Chrome refuses the script or a capture, or when
 * the user leaves the tab. `wait` and `clock` are there for tests.
 */
export async function captureEntirePage(
  tab: { id?: number; windowId: number; url?: string },
  now: Date,
  wait: (ms: number) => Promise<void> = sleep,
  clock: () => number = Date.now,
): Promise<EntireResult> {
  if (running) return "busy";
  if (tab.id === undefined || !isCapturable(tab.url)) return "refused";
  running = true;
  try {
    await chrome.action.setBadgeBackgroundColor({ color: PROGRESS_COLOR });
    let parts: string[] | null;
    try {
      parts = await scrollAndJoin({ ...tab, id: tab.id }, wait, clock);
    } catch {
      parts = null;
    }
    if (parts === null) return "refused";
    // Delivered only now, so a capture stopped midway leaves nothing behind.
    const [only] = parts;
    if (parts.length === 1 && only !== undefined) return await deliverPng(only, tab.url, now);
    for (const [index, dataUrl] of parts.entries()) await savePng(dataUrl, tab.url, now, index + 1);
    return "saved";
  } finally {
    await chrome.action.setBadgeText({ text: "" });
    running = false;
  }
}

/**
 * The capture loop: the PNG data URLs of the parts, top first. `null` when the user left the
 * tab; throws when Chrome refuses.
 */
async function scrollAndJoin(
  tab: { id: number; windowId: number; url?: string },
  wait: (ms: number) => Promise<void>,
  clock: () => number,
): Promise<string[] | null> {
  const inject = async <T>(func: (...args: never[]) => unknown, args?: unknown[]): Promise<T> => {
    const [frame] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: func as () => unknown,
      args: args as [],
    });
    return frame?.result as T;
  };

  const metrics = await inject<PageMetrics>(preparePage);
  try {
    if (!(metrics.viewport.width > 0 && metrics.viewport.height > 0)) return null;
    let offsets = [0];
    // One canvas at a time: a part is encoded, and its canvas dropped, as soon as it is full.
    let stitcher: Stitcher | undefined;
    const joined: string[] = [];
    let parts: number[] = [];
    let scale = 1;
    let area = { x: 0, y: 0, width: 0, height: 0 };
    let height = 0;
    let covered = 0;
    let lastCaptureAt: number | undefined;

    for (let screen = 0; screen < offsets.length; screen++) {
      // Fixed and sticky elements stay in the first screen only.
      const scrollY = await inject<number>(scrollPage, [offsets[screen], screen > 0]);
      await wait(nextCaptureDelay(lastCaptureAt, clock()));
      // captureVisibleTab takes whatever tab is active: stop if the user moved away.
      const current = await chrome.tabs.get(tab.id);
      if (!current.active || current.url !== tab.url) return null;
      const dataUrl = await chrome.tabs.captureVisibleTab(tab.windowId, { format: "png" });
      lastCaptureAt = clock();
      await chrome.action.setBadgeText({ text: String(screen + 1) });

      const image = pngSize(dataUrl);
      if (parts.length === 0) {
        // The scale covers both the pixel ratio and page zoom, as in selection.
        scale = image.width / metrics.viewport.width;
        // What scrolls, the page or a panel, as device pixels in the capture.
        area = deviceArea(metrics.area, scale, image);
        if (!(area.width > 0 && area.height > 0)) return null;
        parts = imageParts(metrics.pageHeight, scale, area.width);
        height = parts.reduce((sum, rows) => sum + rows, 0);
        // Step by the rows one capture holds, so rounding never leaves a gap between screens.
        offsets = screenOffsets(height, area.height / scale, scale);
      }
      const slice = stitchSlice(scrollY, scale, covered, area, height);
      if (slice === null) continue;
      for (const piece of splitSlice(slice, parts)) {
        stitcher ??= createStitcher(area.width, parts[piece.part] ?? 0);
        await stitcher.add(dataUrl, piece.slice);
        if (piece.slice.destY + piece.slice.rows >= (parts[piece.part] ?? 0)) {
          joined.push(await stitcher.toDataUrl());
          stitcher = undefined;
        }
      }
      covered = slice.destY + slice.rows;
    }
    // A part that rounding left a row short is saved as drawn rather than lost.
    if (stitcher !== undefined) joined.push(await stitcher.toDataUrl());
    return joined.length > 0 ? joined : null;
  } finally {
    await inject(restorePage).catch(() => {});
  }
}
