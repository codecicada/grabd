import { beforeEach, describe, expect, it } from "vitest";
import { installFakeChrome, type FakeChrome } from "./fake-chrome";

let fake: FakeChrome;
beforeEach(() => {
  fake = installFakeChrome();
});

describe("fake chrome", () => {
  it("records a capture, a download and a badge", async () => {
    const tab = fake.addTab({ url: "https://a.test/", active: true, windowId: 7 });
    const [active] = await chrome.tabs.query({ active: true, currentWindow: true });
    expect(active?.id).toBe(tab.id);

    const dataUrl = await chrome.tabs.captureVisibleTab(7, { format: "png" });
    await chrome.downloads.download({ url: dataUrl, filename: "a.png" });
    await chrome.action.setBadgeText({ text: "!" });

    expect(fake.captures).toEqual([{ windowId: 7, format: "png" }]);
    expect(fake.downloads).toEqual([{ url: dataUrl, filename: "a.png" }]);
    expect(fake.badge.text).toBe("!");
  });

  it("rejects captures when told to, like Chrome on a protected page", async () => {
    fake.refuseCaptures();
    await expect(chrome.tabs.captureVisibleTab(1, { format: "png" })).rejects.toThrow();
  });

  it("records an injection, refuses one when told to, and passes the sender", async () => {
    const func = () => {};
    await chrome.scripting.executeScript({ target: { tabId: 4 }, func });
    expect(fake.injections).toEqual([{ tabId: 4, func }]);
    fake.refuseInjection();
    await expect(chrome.scripting.executeScript({ target: { tabId: 4 }, func })).rejects.toThrow();

    const senders: unknown[] = [];
    chrome.runtime.onMessage.addListener((_m, sender) => void senders.push(sender));
    await fake.sendMessage({ type: "x" });
    await fake.sendMessage({ type: "x" }, { id: "other" });
    expect(senders).toEqual([{ id: chrome.runtime.id }, { id: "other" }]);
  });
});
