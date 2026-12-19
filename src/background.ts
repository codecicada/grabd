import { flagRefused } from "./chrome/badge";
import { captureVisible, type CaptureResult } from "./chrome/capture";

/** The message the popup sends when the user picks a mode. */
export interface CaptureRequest {
  type: "capture";
  mode: "visible";
}

function isCaptureRequest(message: unknown): message is CaptureRequest {
  const m = message as Partial<CaptureRequest> | null;
  return m?.type === "capture" && m.mode === "visible";
}

async function captureActiveTab(): Promise<CaptureResult> {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const result = tab === undefined ? "refused" : await captureVisible(tab, new Date());
  if (result === "refused") await flagRefused();
  return result;
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (!isCaptureRequest(message)) return;
  // Answer at once so the popup can close; the capture runs on here.
  sendResponse();
  void captureActiveTab();
});

chrome.commands.onCommand.addListener((command) => {
  if (command !== "capture-visible") return;
  void captureActiveTab();
});
