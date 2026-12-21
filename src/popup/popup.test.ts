// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { installFakeChrome, type FakeChrome } from "../../test/fake-chrome";
import { i18nIn } from "../../test/i18n";

let fake: FakeChrome;
beforeEach(() => {
  fake = installFakeChrome();
  fake.addTab({ url: "https://example.com/", active: true });
});

/** Opens the menu afresh, as Chrome does on every click of the button, and returns its switch. */
async function openMenu(): Promise<HTMLInputElement> {
  document.body.innerHTML = '<main id="menu"></main>';
  vi.resetModules();
  await import("./popup");
  return vi.waitFor(() => {
    const box = document.querySelector<HTMLInputElement>("input[type=checkbox]");
    if (box === null) throw new Error("no copy switch in the menu");
    return box;
  });
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 10));

describe("copy switch", () => {
  it("is off by default and asks for nothing", async () => {
    expect((await openMenu()).checked).toBe(false);
    expect(fake.permissionRequests).toEqual([]);
  });

  it("turns on when the user accepts, and is still on in the next menu", async () => {
    (await openMenu()).click();
    await settle();
    expect(fake.permissionRequests).toEqual(["clipboardWrite"]);
    expect([...fake.granted]).toEqual(["clipboardWrite"]);
    expect((await openMenu()).checked).toBe(true);
  });

  it("goes back to off when the user declines", async () => {
    fake.declinePermissions();
    const box = await openMenu();
    box.click();
    expect(box.checked).toBe(true);
    await vi.waitFor(() => expect(box.checked).toBe(false));
    expect(fake.granted.size).toBe(0);
  });

  it("gives the permission back when turned off", async () => {
    fake.granted.add("clipboardWrite");
    const box = await openMenu();
    expect(box.checked).toBe(true);
    box.click();
    await vi.waitFor(() => expect(fake.granted.size).toBe(0));
    await settle();
    expect(box.checked).toBe(false);
  });
});

describe("menu language", () => {
  it("is marked English in an English Chrome, and French in a French one", async () => {
    await openMenu();
    expect(document.documentElement.lang).toBe("en");
    fake.api.i18n = i18nIn("fr") as typeof chrome.i18n;
    await openMenu();
    expect(document.documentElement.lang).toBe("fr");
  });
});
