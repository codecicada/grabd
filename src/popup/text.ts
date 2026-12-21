import type messages from "../../public/_locales/en/messages.json";

/** The name of a text in `public/_locales/<locale>/messages.json`. */
export type TextKey = keyof typeof messages;

/** The text called `key`, in Chrome's display language when grabd has it, in English otherwise. */
export function text(key: TextKey): string {
  return chrome.i18n.getMessage(key);
}
