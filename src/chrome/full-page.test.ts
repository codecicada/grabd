import { beforeEach, describe, expect, it, vi } from "vitest";
import { installFakeChrome, type FakeChrome } from "../../test/fake-chrome";
import type { Slice } from "../core/full-page";
import { preparePage, restorePage, scrollPage } from "../full-page/page";
import { captureEntirePage } from "./full-page";

const stitched = vi.hoisted(() => ({ size: [] as number[][], slices: [] as Slice[] }));
vi.mock("./stitch", () => ({
  createStitcher: (width: number, height: number) => {
    stitched.size.push([width, height]);
    return {
      add: async (_dataUrl: string, slice: Slice) => void stitched.slices.push(slice),
      toDataUrl: async () => "data:image/png;base64,JOINED",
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
  fake.onInject(preparePage, () => ({ pageHeight, viewport: VIEWPORT }));
  fake.onInject(scrollPage, (y) => Math.max(0, Math.min(y as number, pageHeight - VIEWPORT.height)));
}

const injected = (func: unknown) => fake.injections.filter((i) => i.func === func);

beforeEach(() => {
  fake = installFakeChrome();
  fake.captureSize = { width: 1600, height: 1200 };
  stitched.size = [];
  stitched.slices = [];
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
      { sourceY: 0, destY: 0, rows: 1200 },
      { sourceY: 0, destY: 1200, rows: 1200 },
      { sourceY: 600, destY: 2400, rows: 600 },
    ]);
    expect(fake.downloads).toHaveLength(1);
    expect(fake.downloads[0]?.url).toBe("data:image/png;base64,JOINED");
    expect(injected(restorePage)).toHaveLength(1);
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

  it("saves the top of a page taller than a canvas allows and says it was cut", async () => {
    const tab = fake.addTab({ url: "https://example.com/", active: true });
    page(20_000);
    expect(await captureEntirePage(tab, new Date(), wait, clock)).toBe("capped");
    expect(stitched.size).toEqual([[1600, 32_767]]);
    expect(fake.downloads).toHaveLength(1);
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
