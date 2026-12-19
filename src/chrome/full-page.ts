import { isCapturable } from "../core/capturable";
import { canvasHeight, deviceArea, nextCaptureDelay, screenOffsets, stitchSlice } from "../core/full-page";
import { pngSize } from "../core/png";
import { preparePage, restorePage, scrollPage, type PageMetrics } from "../full-page/page";
import { savePng } from "./capture";
import { createStitcher, type Stitcher } from "./stitch";

/** "capped": saved, but cut at Chrome's canvas limit. "busy": another capture is running. */
export type EntireResult = "saved" | "capped" | "refused" | "busy";

const PROGRESS_COLOR = "#2563eb";

let running = false;

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * Captures the whole of `tab`: scrolls it screen by screen, captures each screen at the pace
 * Chrome allows, joins them into one PNG and saves it. The page is put back as it was, whatever
 * happens. "refused", with nothing saved, when Chrome refuses the script or a capture, or when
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
    let joined: { dataUrl: string; capped: boolean } | null;
    try {
      joined = await scrollAndJoin({ ...tab, id: tab.id }, wait, clock);
    } catch {
      joined = null;
    }
    if (joined === null) return "refused";
    await savePng(joined.dataUrl, tab.url, now);
    return joined.capped ? "capped" : "saved";
  } finally {
    await chrome.action.setBadgeText({ text: "" });
    running = false;
  }
}

/** The capture loop. `null` when the user left the tab; throws when Chrome refuses. */
async function scrollAndJoin(
  tab: { id: number; windowId: number; url?: string },
  wait: (ms: number) => Promise<void>,
  clock: () => number,
): Promise<{ dataUrl: string; capped: boolean } | null> {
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
    let stitcher: Stitcher | undefined;
    let scale = 1;
    let area = { x: 0, y: 0, width: 0, height: 0 };
    let height = 0;
    let capped = false;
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
      if (stitcher === undefined) {
        // The scale covers both the pixel ratio and page zoom, as in selection.
        scale = image.width / metrics.viewport.width;
        // What scrolls, the page or a panel, as device pixels in the capture.
        area = deviceArea(metrics.area, scale, image);
        if (!(area.width > 0 && area.height > 0)) return null;
        ({ height, capped } = canvasHeight(metrics.pageHeight, scale, area.width));
        // Step by the rows one capture holds, so rounding never leaves a gap between screens.
        offsets = screenOffsets(height, area.height / scale, scale);
        stitcher = createStitcher(area.width, height);
      }
      const slice = stitchSlice(scrollY, scale, covered, area, height);
      if (slice !== null) {
        await stitcher.add(dataUrl, slice);
        covered = slice.destY + slice.rows;
      }
    }
    if (stitcher === undefined) return null;
    return { dataUrl: await stitcher.toDataUrl(), capped };
  } finally {
    await inject(restorePage).catch(() => {});
  }
}
