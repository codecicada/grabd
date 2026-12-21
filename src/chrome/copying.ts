const COPY = { permissions: ["clipboardWrite" as const] };

/** Whether captures are copied instead of saved: true exactly when grabd holds `clipboardWrite`. */
export function isCopying(): Promise<boolean> {
  return chrome.permissions.contains(COPY);
}

/**
 * Turns copying on, which makes Chrome ask the user, or off. Returns whether it is on now.
 * Chrome only asks from a click, so call this straight from the click's handler.
 */
export async function setCopying(on: boolean): Promise<boolean> {
  await (on ? chrome.permissions.request(COPY) : chrome.permissions.remove(COPY));
  return isCopying();
}
