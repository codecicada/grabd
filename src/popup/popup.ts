import { isCapturable } from "../core/capturable";
import type { CaptureRequest } from "../background";
import { renderMenu } from "./render";

async function main(): Promise<void> {
  const root = document.getElementById("menu");
  if (root === null) return;
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  renderMenu(root, isCapturable(tab?.url), async (mode) => {
    const request: CaptureRequest = { type: "capture", mode };
    await chrome.runtime.sendMessage(request);
    window.close();
  });
}

void main();
