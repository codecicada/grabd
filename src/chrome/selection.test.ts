import { beforeEach, describe, expect, it, vi } from "vitest";
import { installFakeChrome, type FakeChrome } from "../../test/fake-chrome";
import { selectArea } from "../selection/overlay";
import { cropPng } from "./crop";
import { finishSelection, startSelection, type SelectionMessage } from "./selection";

vi.mock("./crop", () => ({
  cropPng: vi.fn(async (_dataUrl: string, box: object) => `data:image/png;base64,CROP${JSON.stringify(box)}`),
}));

let fake: FakeChrome;
beforeEach(() => {
  fake = installFakeChrome();
  vi.mocked(cropPng).mockClear();
});

const at = new Date(2026, 11, 18, 18, 30, 12);

function drag(start: [number, number], end: [number, number], density = 2): SelectionMessage {
  return {
    type: "selection",
    start: { x: start[0], y: start[1] },
    end: { x: end[0], y: end[1] },
    viewport: { width: 800, height: 600 },
    density,
  };
}

describe("startSelection", () => {
  it("draws the overlay on an ordinary page", async () => {
    const tab = fake.addTab({ url: "https://example.com/" });
    expect(await startSelection(tab)).toBe("started");
    expect(fake.injections).toEqual([{ tabId: tab.id, func: selectArea }]);
  });

  it("refuses a Chrome page without injecting", async () => {
    const tab = fake.addTab({ url: "chrome://settings/" });
    expect(await startSelection(tab)).toBe("refused");
    expect(fake.injections).toEqual([]);
  });

  it("refuses when Chrome will not let grabd draw on the page", async () => {
    fake.refuseInjection();
    const tab = fake.addTab({ url: "https://example.com/report.pdf" });
    expect(await startSelection(tab)).toBe("refused");
  });
});

describe("finishSelection", () => {
  it("crops the capture to the dragged area at the image's pixel density", async () => {
    fake.captureSize = { width: 1600, height: 1200 };
    const tab = fake.addTab({ url: "https://example.com/a", windowId: 2 });
    expect(await finishSelection(drag([110, 70], [10, 20]), tab, at)).toBe("saved");
    expect(fake.captures).toEqual([{ windowId: 2, format: "png" }]);
    expect(vi.mocked(cropPng).mock.calls[0]?.[1]).toEqual({ x: 20, y: 40, width: 200, height: 100 });
    expect(fake.downloads).toEqual([
      {
        url: 'data:image/png;base64,CROP{"x":20,"y":40,"width":200,"height":100}',
        filename: "grabd-example.com-2026-12-18-183012.png",
        saveAs: false,
        conflictAction: "uniquify",
      },
    ]);
  });

  it("crops at the density the overlay measured with", async () => {
    fake.captureSize = { width: 1001, height: 750 };
    const tab = fake.addTab({ url: "https://example.com/" });
    await finishSelection(drag([0, 0], [780, 100], 1.25), tab, at);
    expect(vi.mocked(cropPng).mock.calls[0]?.[1]).toEqual({ x: 0, y: 0, width: 975, height: 125 });
  });

  it("copies the selected area and saves no file when copying is on", async () => {
    fake.granted.add("clipboardWrite");
    fake.captureSize = { width: 1600, height: 1200 };
    vi.mocked(cropPng).mockResolvedValueOnce("data:image/png;base64,Q1JPUA==");
    const tab = fake.addTab({ url: "https://example.com/" });
    expect(await finishSelection(drag([10, 20], [110, 70]), tab, at)).toBe("copied");
    expect(vi.mocked(cropPng).mock.calls[0]?.[1]).toEqual({ x: 20, y: 40, width: 200, height: 100 });
    expect(fake.copies).toEqual(["data:image/png;base64,Q1JPUA=="]);
    expect(fake.downloads).toEqual([]);
  });

  it("saves nothing for a click or a tiny drag", async () => {
    fake.captureSize = { width: 800, height: 600 };
    const tab = fake.addTab({ url: "https://example.com/" });
    expect(await finishSelection(drag([10, 10], [12, 300]), tab, at)).toBe("cancelled");
    expect(fake.captures).toEqual([]);
    expect(fake.downloads).toEqual([]);
  });

  it("refuses when Chrome refuses the capture", async () => {
    fake.refuseCaptures();
    const tab = fake.addTab({ url: "https://example.com/" });
    expect(await finishSelection(drag([10, 10], [200, 200]), tab, at)).toBe("refused");
    expect(fake.downloads).toEqual([]);
  });
});
