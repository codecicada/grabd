/** The site part of a file name: the address's host name, or `page` when it has none. */
function site(url: string | undefined): string {
  if (url === undefined) return "page";
  try {
    return new URL(url).hostname || "page";
  } catch {
    return "page";
  }
}

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

/**
 * `grabd-<site>-<YYYY>-<MM>-<DD>-<HHMMSS>.png`, in the user's local time, with `-<part>` before
 * `.png` for one part of a capture saved in several.
 */
export function fileName(url: string | undefined, date: Date, part?: number): string {
  const day = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  const time = `${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
  return `grabd-${site(url)}-${day}-${time}${part === undefined ? "" : `-${part}`}.png`;
}
