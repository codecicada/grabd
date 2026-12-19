import { describe, expect, it } from "vitest";
import { isCapturable } from "./capturable";

describe("isCapturable", () => {
  it.each([
    "chrome://settings/",
    "chrome-extension://abcdefghijklmnop/popup.html",
    "devtools://devtools/bundled/inspector.html",
    "view-source:https://example.com/",
    "about:blank",
    "https://chromewebstore.google.com/detail/grabd/abc",
    "https://chrome.google.com/webstore/detail/abc",
  ])("refuses %s", (url) => {
    expect(isCapturable(url)).toBe(false);
  });

  it("refuses a tab whose address grabd cannot read", () => {
    expect(isCapturable(undefined)).toBe(false);
  });

  it.each(["https://example.com/", "http://localhost:3000/", "file:///home/a.html"])(
    "accepts %s",
    (url) => {
      expect(isCapturable(url)).toBe(true);
    },
  );
});
