// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { renderMenu } from "./render";

const COPY_OFF = { on: false, change: async () => false };

describe("renderMenu", () => {
  it("lists the visible part, the selection, then the entire page, and no other mode", () => {
    const root = document.createElement("div");
    renderMenu(root, true, () => {}, COPY_OFF);
    const buttons = [...root.querySelectorAll("button")];
    expect(buttons.map((b) => b.textContent)).toEqual(["Visible part", "Selection", "Entire page"]);
    expect(buttons.map((b) => b.disabled)).toEqual([false, false, false]);
    expect(root.textContent).not.toContain("does not allow");
  });

  it("calls back with the mode when the user picks it", () => {
    const root = document.createElement("div");
    const pick = vi.fn();
    renderMenu(root, true, pick, COPY_OFF);
    const [visible, selection, entirePage] = root.querySelectorAll("button");
    visible?.click();
    selection?.click();
    entirePage?.click();
    expect(pick.mock.calls).toEqual([["visible"], ["selection"], ["entire"]]);
  });

  it("disables every mode and says why on a page Chrome blocks", () => {
    const root = document.createElement("div");
    const pick = vi.fn();
    renderMenu(root, false, pick, COPY_OFF);
    const buttons = [...root.querySelectorAll("button")];
    expect(buttons.map((b) => b.disabled)).toEqual([true, true, true]);
    expect(root.textContent).toContain("Chrome does not allow screenshots of this page.");
    for (const button of buttons) button.click();
    expect(pick).not.toHaveBeenCalled();
  });

  it("shows the copy switch under the modes, in the state given, on a blocked page too", () => {
    for (const [capturable, on] of [[true, false], [true, true], [false, true]] as const) {
      const root = document.createElement("div");
      renderMenu(root, capturable, () => {}, { on, change: async () => on });
      const box = root.querySelector<HTMLInputElement>("input[type=checkbox]");
      expect(box?.checked).toBe(on);
      expect(box?.disabled).toBe(false);
      expect(box?.labels?.[0]?.textContent).toBe("Copy instead of save");
      const lastMode = [...root.querySelectorAll("button")].at(-1);
      expect(lastMode?.compareDocumentPosition(box as Node)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    }
  });

  it("asks for the change when the switch is clicked, then shows what it became", async () => {
    // In the document: a checkbox outside it reports no change.
    const root = document.body.appendChild(document.createElement("div"));
    const change = vi.fn(async () => false);
    renderMenu(root, true, () => {}, { on: false, change });
    const box = root.querySelector<HTMLInputElement>("input[type=checkbox]");
    box?.click();
    expect(change.mock.calls).toEqual([[true]]);
    await vi.waitFor(() => expect(box?.checked).toBe(false));
  });
});
