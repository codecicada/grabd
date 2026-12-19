import { describe, expect, it } from "vitest";
import { fileName } from "./file-name";

describe("fileName", () => {
  it("names the file after the site, date and local time", () => {
    const at = new Date(2026, 11, 18, 18, 30, 12);
    expect(fileName("https://cloud.espritrebelle.com/index.php/apps/files", at)).toBe(
      "grabd-cloud.espritrebelle.com-2026-12-18-183012.png",
    );
  });

  it("pads single-digit months, days, hours, minutes and seconds", () => {
    const at = new Date(2027, 0, 5, 7, 4, 9);
    expect(fileName("https://example.com/", at)).toBe("grabd-example.com-2027-01-05-070409.png");
  });

  it("adds the part number of a capture saved in parts", () => {
    const at = new Date(2026, 11, 19, 21, 40, 5);
    expect(fileName("https://example.com/", at, 2)).toBe("grabd-example.com-2026-12-19-214005-2.png");
  });

  it("uses page when the address has no host name", () => {
    const at = new Date(2026, 11, 18, 18, 30, 12);
    expect(fileName("file:///home/a.html", at)).toBe("grabd-page-2026-12-18-183012.png");
  });

  it("uses page when the address is missing or not a URL", () => {
    const at = new Date(2026, 11, 18, 18, 30, 12);
    expect(fileName(undefined, at)).toBe("grabd-page-2026-12-18-183012.png");
    expect(fileName("not a url", at)).toBe("grabd-page-2026-12-18-183012.png");
  });
});
