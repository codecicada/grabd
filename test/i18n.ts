import en from "../public/_locales/en/messages.json";
import fr from "../public/_locales/fr/messages.json";

const LOCALES = { en, fr } as const;

/** `chrome.i18n` as Chrome gives it in a browser whose display language is `locale`. */
export function i18nIn(locale: keyof typeof LOCALES): Pick<typeof chrome.i18n, "getMessage"> {
  const messages: Record<string, { message: string } | undefined> = LOCALES[locale];
  return { getMessage: (key: string) => messages[key]?.message ?? "" };
}
