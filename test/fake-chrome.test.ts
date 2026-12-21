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

  it("grants, declines and gives back an optional permission", async () => {
    const copy = { permissions: ["clipboardWrite" as const] };
    expect(await chrome.permissions.contains(copy)).toBe(false);
    expect(await chrome.permissions.request(copy)).toBe(true);
    expect(await chrome.permissions.contains(copy)).toBe(true);
    await chrome.permissions.remove(copy);
    expect(await chrome.permissions.contains(copy)).toBe(false);
    fake.declinePermissions();
    expect(await chrome.permissions.request(copy)).toBe(false);
    expect(await chrome.permissions.contains(copy)).toBe(false);
    expect(fake.permissionRequests).toEqual(["clipboardWrite", "clipboardWrite"]);
  });

  it("records a PNG written to the clipboard, and refuses it without the permission or when told to", async () => {
    const png = () => [new ClipboardItem({ "image/png": new Blob([new Uint8Array([1, 2, 3])], { type: "image/png" }) })];
    await expect(navigator.clipboard.write(png())).rejects.toThrow("denied");
    fake.granted.add("clipboardWrite");
    await navigator.clipboard.write(png());
    expect(fake.copies).toEqual(["data:image/png;base64,AQID"]);
    fake.refuseCopies();
    await expect(navigator.clipboard.write(png())).rejects.toThrow("denied");
    expect(fake.copies).toHaveLength(1);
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

  it("answers a stubbed injection, reads a tab and records every badge text", async () => {
    const measure = (factor: number) => factor;
    fake.onInject(measure, (factor) => (factor as number) * 2);
    const [answer] = await chrome.scripting.executeScript({ target: { tabId: 4 }, func: measure, args: [21] });
    expect(answer?.result).toBe(42);
    expect(fake.injections.at(-1)).toEqual({ tabId: 4, func: measure, args: [21] });

    const tab = fake.addTab({ url: "https://a.test/", active: true });
    expect((await chrome.tabs.get(tab.id)).active).toBe(true);
    tab.active = false;
    expect((await chrome.tabs.get(tab.id)).active).toBe(false);
    await expect(chrome.tabs.get(999)).rejects.toThrow();

    await chrome.action.setBadgeText({ text: "1" });
    await chrome.action.setBadgeText({ text: "" });
    expect(fake.badgeHistory).toEqual(["1", ""]);
  });
});
