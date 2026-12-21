import { beforeEach, describe, expect, it } from "vitest";
import { installFakeChrome, type FakeChrome } from "../../test/fake-chrome";
import { pngHeader } from "../../test/png-header";
import { bytesToDataUrl } from "../core/data-url";
import { captureVisible, savePng } from "./capture";

let fake: FakeChrome;
beforeEach(() => {
  fake = installFakeChrome();
});

const at = new Date(2026, 11, 18, 18, 30, 12);

describe("captureVisible", () => {
  it("captures an ordinary page and saves it to Downloads without a dialog", async () => {
    const tab = fake.addTab({ url: "https://cloud.espritrebelle.com/index.php/apps/files", windowId: 3 });
    expect(await captureVisible(tab, at)).toBe("saved");
    expect(fake.captures).toEqual([{ windowId: 3, format: "png" }]);
    expect(fake.downloads).toEqual([
      {
        url: "data:image/png;base64,FAKE3",
        filename: "grabd-cloud.espritrebelle.com-2026-12-18-183012.png",
        saveAs: false,
        conflictAction: "uniquify",
      },
    ]);
  });

  it("refuses a Chrome page without capturing or saving", async () => {
    const tab = fake.addTab({ url: "chrome://settings/" });
    expect(await captureVisible(tab, at)).toBe("refused");
    expect(fake.captures).toEqual([]);
    expect(fake.downloads).toEqual([]);
  });

  it("refuses when Chrome rejects the capture, and saves nothing", async () => {
    fake.refuseCaptures();
    const tab = fake.addTab({ url: "https://example.com/" });
    expect(await captureVisible(tab, at)).toBe("refused");
    expect(fake.downloads).toEqual([]);
  });
});

describe("captureVisible with copying on", () => {
  beforeEach(() => {
    fake.granted.add("clipboardWrite");
    fake.captureSize = { width: 1600, height: 1200 };
  });

  it("copies the PNG Chrome captured and saves no file", async () => {
    const tab = fake.addTab({ url: "https://example.com/" });
    expect(await captureVisible(tab, at)).toBe("copied");
    expect(fake.copies).toEqual([bytesToDataUrl(pngHeader(1600, 1200), "image/png")]);
    expect(fake.downloads).toEqual([]);
  });

  it("saves the PNG when Chrome refuses the copy", async () => {
    fake.refuseCopies();
    const tab = fake.addTab({ url: "https://example.com/" });
    expect(await captureVisible(tab, at)).toBe("saved");
    expect(fake.copies).toEqual([]);
    expect(fake.downloads.map((d) => d.filename)).toEqual(["grabd-example.com-2026-12-18-183012.png"]);
  });
});

describe("savePng", () => {
  it("adds the part number to the file name of one part", async () => {
    await savePng("data:image/png;base64,PART", "https://example.com/", at, 3);
    expect(fake.downloads.map((d) => d.filename)).toEqual(["grabd-example.com-2026-12-18-183012-3.png"]);
  });

  it("names a whole capture without a part number", async () => {
    await savePng("data:image/png;base64,WHOLE", "https://example.com/", at);
    expect(fake.downloads.map((d) => d.filename)).toEqual(["grabd-example.com-2026-12-18-183012.png"]);
  });
});
