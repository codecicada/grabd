import { beforeEach, describe, expect, it, vi } from "vitest";
import { installFakeChrome, type FakeChrome } from "../test/fake-chrome";

let fake: FakeChrome;
beforeEach(async () => {
  vi.resetModules();
  fake = installFakeChrome();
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
});
