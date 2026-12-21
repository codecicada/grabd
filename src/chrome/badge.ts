const SHOW_FOR_MS = 3000;

let clearing: ReturnType<typeof setTimeout> | undefined;

/** Tells the user, on the toolbar button, that Chrome refused a capture. */
export function flagRefused(): Promise<void> {
  return flag("!", "#dc2626");
}

/** Tells the user, on the toolbar button, that a capture is on the clipboard. */
export function flagCopied(): Promise<void> {
  return flag("✓", "#15803d");
}

async function flag(text: string, color: string): Promise<void> {
  clearTimeout(clearing);
  await chrome.action.setBadgeBackgroundColor({ color });
  await chrome.action.setBadgeText({ text });
  clearing = setTimeout(() => {
    void chrome.action.setBadgeText({ text: "" });
  }, SHOW_FOR_MS);
}
