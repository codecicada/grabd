import type { Mode } from "../core/mode";
import { text, type TextKey } from "./text";

export type { Mode };

const MODES: { mode: Mode; label: TextKey }[] = [
  { mode: "visible", label: "modeVisible" },
  { mode: "selection", label: "modeSelection" },
  { mode: "entire", label: "modeEntire" },
];

/** The "Copy instead of save" switch: its state, and how to change it. */
export interface CopySwitch {
  on: boolean;
  /** Asks for the switch to be `on` or off, and returns what it became. */
  change: (on: boolean) => Promise<boolean>;
}

/** Draws the capture modes and the copy switch into `root`, replacing what was there. */
export function renderMenu(
  root: HTMLElement,
  capturable: boolean,
  pick: (mode: Mode) => void,
  copy: CopySwitch,
): void {
  root.replaceChildren();
  const list = document.createElement("div");
  list.className = "modes";
  for (const { mode, label } of MODES) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = text(label);
    button.disabled = !capturable;
    button.addEventListener("click", () => pick(mode));
    list.append(button);
  }
  root.append(list);
  if (!capturable) {
    const reason = document.createElement("p");
    reason.className = "reason";
    reason.textContent = text("blocked");
    root.append(reason);
  }
  root.append(copySwitch(copy));
}

function copySwitch({ on, change }: CopySwitch): HTMLElement {
  const label = document.createElement("label");
  label.className = "copy";
  const box = document.createElement("input");
  box.type = "checkbox";
  box.checked = on;
  box.addEventListener("change", async () => {
    box.checked = await change(box.checked);
  });
  label.append(box, text("copySwitch"));
  return label;
}
