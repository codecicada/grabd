// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { renderMenu } from "./render";

describe("renderMenu", () => {
  it("lists the visible part and no other mode", () => {
    const root = document.createElement("div");
    renderMenu(root, true, () => {});
    const buttons = [...root.querySelectorAll("button")];
    expect(buttons.map((b) => b.textContent)).toEqual(["Visible part"]);
    expect(buttons[0]?.disabled).toBe(false);
    expect(root.textContent).not.toContain("does not allow");
  });

  it("calls back with the mode when the user picks it", () => {
    const root = document.createElement("div");
    const pick = vi.fn();
    renderMenu(root, true, pick);
    root.querySelector("button")?.click();
    expect(pick).toHaveBeenCalledWith("visible");
  });

  it("disables the mode and says why on a page Chrome blocks", () => {
    const root = document.createElement("div");
    const pick = vi.fn();
    renderMenu(root, false, pick);
    const button = root.querySelector("button");
    expect(button?.disabled).toBe(true);
    expect(root.textContent).toContain("Chrome does not allow screenshots of this page.");
    button?.click();
    expect(pick).not.toHaveBeenCalled();
  });
});
