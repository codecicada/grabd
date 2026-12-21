import { beforeEach, describe, expect, it, vi } from "vitest";
import { FAKE_EXTENSION_ID, installFakeChrome, type FakeChrome } from "../test/fake-chrome";

vi.mock("./chrome/crop", () => ({ cropPng: async () => "data:image/png;base64,CROPPED" }));

const entire = vi.hoisted(() => ({ result: "saved" as string, tabs: [] as unknown[] }));
vi.mock("./chrome/full-page", () => ({
  captureEntirePage: async (tab: unknown) => {
    entire.tabs.push(tab);
    return entire.result;
  },
}));

let fake: FakeChrome;
beforeEach(async () => {
  vi.resetModules();
  fake = installFakeChrome();
  entire.result = "saved";
  entire.tabs = [];
  await import("./background");
});

describe("background", () => {
  it("captures the active tab when the menu asks for the visible part", async () => {
    fake.addTab({ url: "https://example.com/", active: true });
    await fake.sendMessage({ type: "capture", mode: "visible" });
    await vi.waitFor(() => expect(fake.downloads).toHaveLength(1));
    expect(fake.downloads[0]?.filename).toMatch(/^grabd-example\.com-\d{4}-\d{2}-\d{2}-\d{6}\.png$/);
  });

  it("shows the ! badge when Chrome refuses a capture asked from the menu", async () => {
    fake.refuseCaptures();
    fake.addTab({ url: "https://example.com/", active: true });
    await fake.sendMessage({ type: "capture", mode: "visible" });
    await vi.waitFor(() => expect(fake.badge.text).toBe("!"));
    expect(fake.downloads).toEqual([]);
  });

  it("ignores messages that are not a capture request", async () => {
    fake.addTab({ url: "https://example.com/", active: true });
    await fake.sendMessage({ type: "something-else" });
    await new Promise((resolve) => setTimeout(resolve, 10));
    expect(fake.downloads).toEqual([]);
  });

  it("captures the active tab on the capture-visible shortcut", async () => {
    fake.addTab({ url: "https://example.com/", active: true });
    await fake.pressCommand("capture-visible");
    await vi.waitFor(() => expect(fake.downloads).toHaveLength(1));
    expect(fake.badge.text).toBe("");
  });

  it("shows the ! badge when the shortcut is used on a blocked page", async () => {
    fake.addTab({ url: "chrome://settings/", active: true });
    await fake.pressCommand("capture-visible");
    await vi.waitFor(() => expect(fake.badge.text).toBe("!"));
    expect(fake.downloads).toEqual([]);
  });

  describe("copying", () => {
    beforeEach(() => {
      fake.granted.add("clipboardWrite");
      fake.captureSize = { width: 800, height: 600 };
      fake.addTab({ url: "https://example.com/", active: true });
    });

    it("shows the ✓ badge after the visible part is copied, from the menu and the shortcut", async () => {
      await fake.sendMessage({ type: "capture", mode: "visible" });
      await vi.waitFor(() => expect(fake.badgeHistory).toEqual(["✓"]));
      await fake.pressCommand("capture-visible");
      await vi.waitFor(() => expect(fake.badgeHistory).toEqual(["✓", "✓"]));
      expect(fake.copies).toHaveLength(2);
      expect(fake.downloads).toEqual([]);
    });

    it("shows the ✓ badge after a selection is copied", async () => {
      await fake.sendMessage(
        {
          type: "selection",
          start: { x: 0, y: 0 },
          end: { x: 90, y: 90 },
          viewport: { width: 800, height: 600 },
          density: 1,
        },
        { id: FAKE_EXTENSION_ID, tab: { id: 1, windowId: 1, url: "https://example.com/" } },
      );
      await vi.waitFor(() => expect(fake.badge.text).toBe("✓"));
      expect(fake.copies).toHaveLength(1);
      expect(fake.downloads).toEqual([]);
    });

    it("shows the ✓ badge after the entire page is copied, not after it is saved", async () => {
      await fake.pressCommand("capture-entire-page");
      await vi.waitFor(() => expect(entire.tabs).toHaveLength(1));
      await new Promise((resolve) => setTimeout(resolve, 10));
      expect(fake.badge.text).toBe("");
      entire.result = "copied";
      await fake.pressCommand("capture-entire-page");
      await vi.waitFor(() => expect(fake.badge.text).toBe("✓"));
    });

    it("shows no badge when the copy fails and the capture is saved", async () => {
      fake.refuseCopies();
      await fake.pressCommand("capture-visible");
      await vi.waitFor(() => expect(fake.downloads).toHaveLength(1));
      await new Promise((resolve) => setTimeout(resolve, 10));
      expect(fake.badgeHistory).toEqual([]);
    });
  });

  describe("selection", () => {
    const selection = {
      type: "selection",
      start: { x: 10, y: 20 },
      end: { x: 110, y: 70 },
      viewport: { width: 800, height: 600 },
      density: 1,
    };

    it("draws the overlay when the menu asks for a selection", async () => {
      const tab = fake.addTab({ url: "https://example.com/", active: true });
      await fake.sendMessage({ type: "capture", mode: "selection" });
      await vi.waitFor(() => expect(fake.injections).toHaveLength(1));
      expect(fake.injections[0]?.tabId).toBe(tab.id);
    });

    it("draws the overlay on the capture-selection shortcut", async () => {
      fake.addTab({ url: "https://example.com/", active: true });
      await fake.pressCommand("capture-selection");
      await vi.waitFor(() => expect(fake.injections).toHaveLength(1));
    });

    it("shows the ! badge on a blocked page, from the menu and the shortcut", async () => {
      fake.addTab({ url: "chrome://settings/", active: true });
      await fake.pressCommand("capture-selection");
      await vi.waitFor(() => expect(fake.badge.text).toBe("!"));
      fake.badge.text = "";
      await fake.sendMessage({ type: "capture", mode: "selection" });
      await vi.waitFor(() => expect(fake.badge.text).toBe("!"));
      expect(fake.injections).toEqual([]);
    });

    it("shows the ! badge when Chrome refuses the overlay", async () => {
      fake.refuseInjection();
      fake.addTab({ url: "https://example.com/doc.pdf", active: true });
      await fake.pressCommand("capture-selection");
      await vi.waitFor(() => expect(fake.badge.text).toBe("!"));
    });

    it("saves the area the overlay reports from its own tab", async () => {
      fake.captureSize = { width: 800, height: 600 };
      const tab = { id: 5, windowId: 1, url: "https://example.com/" };
      await fake.sendMessage(selection, { id: FAKE_EXTENSION_ID, tab });
      await vi.waitFor(() => expect(fake.downloads).toHaveLength(1));
      expect(fake.downloads[0]?.url).toBe("data:image/png;base64,CROPPED");
      expect(fake.downloads[0]?.filename).toMatch(/^grabd-example\.com-/);
    });

    it("ignores a selection from another extension or from no tab", async () => {
      fake.captureSize = { width: 800, height: 600 };
      const tab = { id: 5, windowId: 1, url: "https://example.com/" };
      await fake.sendMessage(selection, { id: "someone-else", tab });
      await fake.sendMessage(selection, { id: FAKE_EXTENSION_ID });
      await new Promise((resolve) => setTimeout(resolve, 10));
      expect(fake.captures).toEqual([]);
      expect(fake.downloads).toEqual([]);
    });

    it("ignores a selection that does not say its density", async () => {
      fake.captureSize = { width: 800, height: 600 };
      const tab = { id: 5, windowId: 1, url: "https://example.com/" };
      await fake.sendMessage({ ...selection, density: undefined }, { id: FAKE_EXTENSION_ID, tab });
      await new Promise((resolve) => setTimeout(resolve, 10));
      expect(fake.captures).toEqual([]);
    });

    it("saves nothing and shows no badge for a click", async () => {
      const tab = { id: 5, windowId: 1, url: "https://example.com/" };
      await fake.sendMessage({ ...selection, end: selection.start }, { id: FAKE_EXTENSION_ID, tab });
      await new Promise((resolve) => setTimeout(resolve, 10));
      expect(fake.captures).toEqual([]);
      expect(fake.badge.text).toBe("");
    });
  });

  describe("entire page", () => {
    it("captures the entire page when the menu asks for it", async () => {
      const tab = fake.addTab({ url: "https://example.com/", active: true });
      await fake.sendMessage({ type: "capture", mode: "entire" });
      await vi.waitFor(() => expect(entire.tabs).toHaveLength(1));
      expect((entire.tabs[0] as { id: number }).id).toBe(tab.id);
      expect(fake.badge.text).toBe("");
    });

    it("captures the entire page on the capture-entire-page shortcut", async () => {
      fake.addTab({ url: "https://example.com/", active: true });
      await fake.pressCommand("capture-entire-page");
      await vi.waitFor(() => expect(entire.tabs).toHaveLength(1));
    });

    it("shows the ! badge when the capture is refused", async () => {
      fake.addTab({ url: "https://example.com/", active: true });
      entire.result = "refused";
      await fake.pressCommand("capture-entire-page");
      await vi.waitFor(() => expect(fake.badge.text).toBe("!"));
    });

    it("shows no badge when the capture is saved", async () => {
      fake.addTab({ url: "https://example.com/", active: true });
      entire.result = "saved";
      await fake.pressCommand("capture-entire-page");
      await vi.waitFor(() => expect(entire.tabs).toHaveLength(1));
      await new Promise((resolve) => setTimeout(resolve, 10));
      expect(fake.badge.text).toBe("");
    });

    it("shows no badge when a capture is already running", async () => {
      fake.addTab({ url: "https://example.com/", active: true });
      entire.result = "busy";
      await fake.pressCommand("capture-entire-page");
      await vi.waitFor(() => expect(entire.tabs).toHaveLength(1));
      await new Promise((resolve) => setTimeout(resolve, 10));
      expect(fake.badge.text).toBe("");
    });
  });
});
