import { flagCopied, flagRefused } from "./chrome/badge";
import { captureVisible } from "./chrome/capture";
import { captureEntirePage, type EntireResult } from "./chrome/full-page";
import { finishSelection, startSelection, type FinishResult, type SelectionMessage, type StartResult } from "./chrome/selection";
import type { Mode } from "./core/mode";

/** The message the popup sends when the user picks a mode. */
export interface CaptureRequest {
  type: "capture";
  mode: Mode;
}

const COMMANDS: Record<string, Mode> = {
  "capture-visible": "visible",
  "capture-selection": "selection",
  "capture-entire-page": "entire",
};

function isCaptureRequest(message: unknown): message is CaptureRequest {
  const m = message as Partial<CaptureRequest> | null;
  return m?.type === "capture" && (m.mode === "visible" || m.mode === "selection" || m.mode === "entire");
}

function isSelectionMessage(message: unknown): message is SelectionMessage {
  const m = message as Partial<SelectionMessage> | null;
  const isPoint = (p: unknown) =>
    typeof (p as { x?: unknown })?.x === "number" && typeof (p as { y?: unknown })?.y === "number";
  return (
    m?.type === "selection" &&
    isPoint(m.start) &&
    isPoint(m.end) &&
    typeof m.viewport?.width === "number" &&
    typeof m.viewport?.height === "number" &&
    typeof m.density === "number"
  );
}

async function captureActiveTab(mode: Mode): Promise<void> {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab === undefined) return flagRefused();
  const now = new Date();
  const result =
    mode === "visible"
      ? await captureVisible(tab, now)
      : mode === "selection"
        ? await startSelection(tab)
        : await captureEntirePage(tab, now);
  await flagResult(result);
}

/** Shows how a capture ended. A saved one needs no badge: Chrome shows the download. */
async function flagResult(result: StartResult | FinishResult | EntireResult): Promise<void> {
  if (result === "refused") await flagRefused();
  if (result === "copied") await flagCopied();
}

async function saveSelection(
  message: SelectionMessage,
  tab: { windowId: number; url?: string },
): Promise<void> {
  await flagResult(await finishSelection(message, tab, new Date()));
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (isCaptureRequest(message)) {
    // Answer at once so the popup can close; the capture runs on here.
    sendResponse();
    void captureActiveTab(message.mode);
    return;
  }
  // Only the overlay grabd injected can send this: web pages cannot message the extension.
  if (isSelectionMessage(message) && sender.id === chrome.runtime.id && sender.tab !== undefined) {
    void saveSelection(message, sender.tab);
  }
});

chrome.commands.onCommand.addListener((command) => {
  const mode = COMMANDS[command];
  if (mode !== undefined) void captureActiveTab(mode);
});
