/** The texts of one `_locales/<locale>/messages.json` file, by key. */
export type Messages = Record<string, { message: string; description?: string }>;

/** Says, for each locale, which key another locale has and it lacks, and which of its texts are empty. */
export function missingTexts(locales: Record<string, Messages>): string[] {
  const names = Object.keys(locales);
  const keys = [...new Set(names.flatMap((name) => Object.keys(locales[name] ?? {})))];
  const lacking = names.flatMap((name) =>
    keys.filter((key) => !(key in (locales[name] ?? {}))).map((key) => `${name} lacks ${key}`),
  );
  const empty = names.flatMap((name) =>
    Object.entries(locales[name] ?? {})
      .filter(([, { message }]) => message.trim() === "")
      .map(([key]) => `${name} has an empty ${key}`),
  );
  return [...lacking, ...empty];
}
