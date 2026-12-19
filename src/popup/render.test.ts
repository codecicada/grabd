// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { renderMenu } from "./render";

describe("renderMenu", () => {
  it("lists the visible part, the selection, then the entire page, and no other mode", () => {
    const root = document.createElement("div");
    renderMenu(root, true, () => {});
    const buttons = [...root.querySelectorAll("button")];
    expect(buttons.map((b) => b.textContent)).toEqual(["Visible part", "Selection", "Entire page"]);
    expect(buttons.map((b) => b.disabled)).toEqual([false, false, false]);
    expect(root.textContent).not.toContain("does not allow");
  });

  it("calls back with the mode when the user picks it", () => {
    const root = document.createElement("div");
    const pick = vi.fn();
    renderMenu(root, true, pick);
    const [visible, selection, entirePage] = root.querySelectorAll("button");
    visible?.click();
    selection?.click();
    entirePage?.click();
    expect(pick.mock.calls).toEqual([["visible"], ["selection"], ["entire"]]);
  });

  it("disables every mode and says why on a page Chrome blocks", () => {
    const root = document.createElement("div");
    const pick = vi.fn();
    renderMenu(root, false, pick);
    const buttons = [...root.querySelectorAll("button")];
    expect(buttons.map((b) => b.disabled)).toEqual([true, true, true]);
    expect(root.textContent).toContain("Chrome does not allow screenshots of this page.");
    for (const button of buttons) button.click();
    expect(pick).not.toHaveBeenCalled();
  });
});
