// Addresses Chrome does not let an extension capture.
const BLOCKED_PREFIXES = [
  "chrome://",
  "chrome-extension://",
  "devtools://",
  "view-source:",
  "about:",
  "https://chromewebstore.google.com/",
  "https://chrome.google.com/webstore",
];

/** Whether grabd may try to capture a tab showing this address. */
export function isCapturable(url: string | undefined): boolean {
  if (url === undefined) return false;
  return !BLOCKED_PREFIXES.some((prefix) => url.startsWith(prefix));
}
