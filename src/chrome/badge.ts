const SHOW_FOR_MS = 3000;

/** Tells the user, on the toolbar button, that Chrome refused a capture. */
export async function flagRefused(): Promise<void> {
  await chrome.action.setBadgeBackgroundColor({ color: "#dc2626" });
  await chrome.action.setBadgeText({ text: "!" });
  setTimeout(() => {
    void chrome.action.setBadgeText({ text: "" });
  }, SHOW_FOR_MS);
}
