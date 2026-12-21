// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { i18nIn } from "../../test/i18n";
import { renderMenu } from "./render";

beforeEach(() => {
  vi.stubGlobal("chrome", { i18n: i18nIn("en") });
});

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

describe("renderMenu in a French Chrome", () => {
  beforeEach(() => {
    vi.stubGlobal("chrome", { i18n: i18nIn("fr") });
  });

  it("names the modes and the copy switch in French", () => {
    const root = document.createElement("div");
    renderMenu(root, true, () => {}, COPY_OFF);
    expect([...root.querySelectorAll("button")].map((b) => b.textContent)).toEqual([
      "Partie visible",
      "Sélection",
      "Page entière",
    ]);
    expect(root.querySelector("label")?.textContent).toBe("Copier au lieu d'enregistrer");
  });

  it("says in French why a protected page cannot be captured", () => {
    const root = document.createElement("div");
    renderMenu(root, false, () => {}, COPY_OFF);
    expect(root.querySelector(".reason")?.textContent).toBe("Chrome n'autorise pas les captures d'écran de cette page.");
  });
});
