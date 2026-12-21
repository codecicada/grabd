import { beforeEach, describe, expect, it, vi } from "vitest";
import { installFakeChrome, type FakeChrome } from "../../test/fake-chrome";
import type { Slice } from "../core/full-page";
import { preparePage, restorePage, scrollPage } from "../full-page/page";
import { captureEntirePage } from "./full-page";

const stitched = vi.hoisted(() => ({ size: [] as number[][], slices: [] as Slice[], url: undefined as string | undefined }));
vi.mock("./stitch", () => ({
  createStitcher: (width: number, height: number) => {
    const part = stitched.size.push([width, height]);
    return {
      add: async (_dataUrl: string, slice: Slice) => void stitched.slices.push(slice),
      toDataUrl: async () => stitched.url ?? `data:image/png;base64,PART${part}`,
    };
  },
}));

// The window is 800 by 600 CSS pixels; captures come at device pixel ratio 2.
const VIEWPORT = { width: 800, height: 600 };

let fake: FakeChrome;
let time: number;
let waits: number[];
const clock = () => time;
const wait = async (ms: number) => {
  waits.push(ms);
  time += ms;
};

/** Makes the page `pageHeight` CSS pixels tall; the browser stops scrolling at its bottom. */
function page(pageHeight: number) {
  fake.onInject(preparePage, () => ({ pageHeight, viewport: VIEWPORT, area: { x: 0, y: 0, ...VIEWPORT } }));
  fake.onInject(scrollPage, (y) => Math.max(0, Math.min(y as number, pageHeight - VIEWPORT.height)));
}

const injected = (func: unknown) => fake.injections.filter((i) => i.func === func);

beforeEach(() => {
  fake = installFakeChrome();
  fake.captureSize = { width: 1600, height: 1200 };
  stitched.size = [];
  stitched.slices = [];
  stitched.url = undefined;
  time = 10_000;
  waits = [];
});

describe("captureEntirePage", () => {
  it("captures each screen, joins them and saves one PNG", async () => {
    const tab = fake.addTab({ url: "https://example.com/", active: true });
    page(1500);
    expect(await captureEntirePage(tab, new Date(), wait, clock)).toBe("saved");
    expect(fake.captures).toHaveLength(3);
    expect(injected(scrollPage).map((i) => i.args)).toEqual([[0, false], [600, true], [1200, true]]);
    expect(stitched.size).toEqual([[1600, 3000]]);
    expect(stitched.slices).toEqual([
      { sourceX: 0, sourceY: 0, width: 1600, destY: 0, rows: 1200 },
      { sourceX: 0, sourceY: 0, width: 1600, destY: 1200, rows: 1200 },
      { sourceX: 0, sourceY: 600, width: 1600, destY: 2400, rows: 600 },
    ]);
    expect(fake.downloads).toHaveLength(1);
    expect(fake.downloads[0]?.url).toBe("data:image/png;base64,PART1");
    expect(fake.downloads[0]?.filename).toMatch(/^grabd-example\.com-\d{4}-\d\d-\d\d-\d{6}\.png$/);
    expect(injected(restorePage)).toHaveLength(1);
  });

  it("joins only the panel of a page that scrolls an inner panel", async () => {
    const tab = fake.addTab({ url: "https://example.com/", active: true });
    // A panel 600 by 536 at (150, 64), with 1608 CSS pixels of content.
    const area = { x: 150, y: 64, width: 600, height: 536 };
    fake.onInject(preparePage, () => ({ pageHeight: 1608, viewport: VIEWPORT, area }));
    fake.onInject(scrollPage, (y) => Math.min(y as number, 1608 - 536));
    expect(await captureEntirePage(tab, new Date(), wait, clock)).toBe("saved");
    expect(injected(scrollPage).map((i) => i.args)).toEqual([[0, false], [536, true], [1072, true]]);
    expect(stitched.size).toEqual([[1200, 3216]]);
    expect(stitched.slices).toEqual([
      { sourceX: 300, sourceY: 128, width: 1200, destY: 0, rows: 1072 },
      { sourceX: 300, sourceY: 128, width: 1200, destY: 1072, rows: 1072 },
      { sourceX: 300, sourceY: 128, width: 1200, destY: 2144, rows: 1072 },
    ]);
  });

  it("leaves at least 500 ms between captures", async () => {
    const tab = fake.addTab({ url: "https://example.com/", active: true });
    page(1500);
    await captureEntirePage(tab, new Date(), wait, clock);
    expect(waits).toEqual([0, 500, 500]);
  });

  it("counts the screens on the button, then clears it", async () => {
    const tab = fake.addTab({ url: "https://example.com/", active: true });
    page(1500);
    await captureEntirePage(tab, new Date(), wait, clock);
    expect(fake.badgeHistory).toEqual(["1", "2", "3", ""]);
  });

  it("makes one capture for a page that fits in the window", async () => {
    const tab = fake.addTab({ url: "https://example.com/", active: true });
    page(500);
    expect(await captureEntirePage(tab, new Date(), wait, clock)).toBe("saved");
    expect(fake.captures).toHaveLength(1);
    expect(fake.downloads).toHaveLength(1);
  });

  it("stops, saves nothing and restores the page when the user switches tabs", async () => {
    const tab = fake.addTab({ url: "https://example.com/", active: true });
    page(1500);
    fake.onInject(scrollPage, (y) => {
      if (y === 600) tab.active = false;
      return y;
    });
    expect(await captureEntirePage(tab, new Date(), wait, clock)).toBe("refused");
    expect(fake.captures).toHaveLength(1);
    expect(fake.downloads).toEqual([]);
    expect(injected(restorePage)).toHaveLength(1);
  });

  it("refuses a page where Chrome refuses the script", async () => {
    const tab = fake.addTab({ url: "https://example.com/doc.pdf", active: true });
    fake.refuseInjection();
    expect(await captureEntirePage(tab, new Date(), wait, clock)).toBe("refused");
    expect(fake.captures).toEqual([]);
    expect(fake.downloads).toEqual([]);
  });

  it("refuses and restores the page when Chrome refuses a capture", async () => {
    const tab = fake.addTab({ url: "https://example.com/", active: true });
    page(1500);
    fake.refuseCaptures();
    expect(await captureEntirePage(tab, new Date(), wait, clock)).toBe("refused");
    expect(fake.downloads).toEqual([]);
    expect(injected(restorePage)).toHaveLength(1);
  });

  it("refuses a blocked page without touching it", async () => {
    const tab = fake.addTab({ url: "chrome://settings/", active: true });
    expect(await captureEntirePage(tab, new Date(), wait, clock)).toBe("refused");
    expect(fake.injections).toEqual([]);
  });

  it("saves a page taller than a canvas allows whole, in numbered parts", async () => {
    const tab = fake.addTab({ url: "https://example.com/", active: true });
    page(20_000);
    expect(await captureEntirePage(tab, new Date(2026, 11, 19, 21, 40, 5), wait, clock)).toBe("saved");
    expect(stitched.size).toEqual([
      [1600, 32_767],
      [1600, 7233],
    ]);
    // The screen at 16,200 CSS pixels crosses the bottom of the first part.
    expect(stitched.slices).toContainEqual({ sourceX: 0, sourceY: 0, width: 1600, destY: 32_400, rows: 367 });
    expect(stitched.slices).toContainEqual({ sourceX: 0, sourceY: 367, width: 1600, destY: 0, rows: 833 });
    expect(fake.downloads.map((d) => [d.url, d.filename])).toEqual([
      ["data:image/png;base64,PART1", "grabd-example.com-2026-12-19-214005-1.png"],
      ["data:image/png;base64,PART2", "grabd-example.com-2026-12-19-214005-2.png"],
    ]);
  });

  it("saves no part when the user switches tabs after the first part is joined", async () => {
    const tab = fake.addTab({ url: "https://example.com/", active: true });
    page(20_000);
    fake.onInject(scrollPage, (y) => {
      if (y === 18_000) tab.active = false;
      return y;
    });
    expect(await captureEntirePage(tab, new Date(), wait, clock)).toBe("refused");
    expect(stitched.size).toHaveLength(2);
    expect(fake.downloads).toEqual([]);
  });

  it("copies the whole page and saves no file when copying is on", async () => {
    fake.granted.add("clipboardWrite");
    stitched.url = "data:image/png;base64,UEFHRQ==";
    const tab = fake.addTab({ url: "https://example.com/", active: true });
    page(1500);
    expect(await captureEntirePage(tab, new Date(), wait, clock)).toBe("copied");
    expect(fake.copies).toEqual(["data:image/png;base64,UEFHRQ=="]);
    expect(fake.downloads).toEqual([]);
  });

  it("saves every part and copies none when copying is on", async () => {
    fake.granted.add("clipboardWrite");
    stitched.url = "data:image/png;base64,UEFHRQ==";
    const tab = fake.addTab({ url: "https://example.com/", active: true });
    page(20_000);
    expect(await captureEntirePage(tab, new Date(2026, 11, 19, 21, 40, 5), wait, clock)).toBe("saved");
    expect(fake.copies).toEqual([]);
    expect(fake.downloads.map((d) => d.filename)).toEqual([
      "grabd-example.com-2026-12-19-214005-1.png",
      "grabd-example.com-2026-12-19-214005-2.png",
    ]);
  });

  it("ignores a second request while one runs", async () => {
    const tab = fake.addTab({ url: "https://example.com/", active: true });
    page(1500);
    let release = () => {};
    const blocked = new Promise<void>((resolve) => (release = resolve));
    const first = captureEntirePage(tab, new Date(), () => blocked, clock);
    await vi.waitFor(() => expect(injected(scrollPage)).toHaveLength(1));
    expect(await captureEntirePage(tab, new Date(), wait, clock)).toBe("busy");
    release();
    expect(await first).toBe("saved");
    expect(fake.downloads).toHaveLength(1);
  });
});
