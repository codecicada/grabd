import { isCopying, setCopying } from "../chrome/copying";
import { isCapturable } from "../core/capturable";
import type { CaptureRequest } from "../background";
import { renderMenu, type Mode } from "./render";
import { text } from "./text";

async function main(): Promise<void> {
  const root = document.getElementById("menu");
  if (root === null) return;
  // The language of the texts shown, which is English when grabd lacks Chrome's.
  document.documentElement.lang = text("lang");
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const pick = async (mode: Mode) => {
    const request: CaptureRequest = { type: "capture", mode };
    await chrome.runtime.sendMessage(request);
    window.close();
  };
  renderMenu(root, isCapturable(tab?.url), pick, { on: await isCopying(), change: setCopying });
}

void main();
