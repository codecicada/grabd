import type { Mode } from "../core/mode";

export type { Mode };

const MODES: { mode: Mode; label: string }[] = [
  { mode: "visible", label: "Visible part" },
  { mode: "selection", label: "Selection" },
  { mode: "entire", label: "Entire page" },
];

/** Draws the menu of capture modes into `root`, replacing what was there. */
export function renderMenu(root: HTMLElement, capturable: boolean, pick: (mode: Mode) => void): void {
  root.replaceChildren();
  const list = document.createElement("div");
  list.className = "modes";
  for (const { mode, label } of MODES) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.disabled = !capturable;
    button.addEventListener("click", () => pick(mode));
    list.append(button);
  }
  root.append(list);
  if (!capturable) {
    const reason = document.createElement("p");
    reason.className = "reason";
    reason.textContent = "Chrome does not allow screenshots of this page.";
    root.append(reason);
  }
}
