import { describe, expect, it } from "vitest";
import manifest from "../public/manifest.json?raw";
import { missingTexts, type Messages } from "./locales";

const files = import.meta.glob<Messages>("../public/_locales/*/messages.json", { eager: true, import: "default" });
const locales = Object.fromEntries(
  Object.entries(files).map(([path, messages]) => [path.split("/").at(-2) ?? path, messages]),
);

describe("interface texts", () => {
  it("come in English and French", () => {
    expect(Object.keys(locales).sort()).toEqual(["en", "fr"]);
  });

  it("are all in both languages, and none is empty", () => {
    expect(missingTexts(locales)).toEqual([]);
  });

  it("cover every text the manifest names", () => {
    const named = [...manifest.matchAll(/__MSG_(\w+)__/g)].map(([, key]) => key);
    expect(named.length).toBeGreaterThan(0);
    expect(named.filter((key) => key !== undefined && !(key in (locales.en ?? {})))).toEqual([]);
  });
});

describe("missingTexts", () => {
  it("names a text one language lacks, and an empty one", () => {
    expect(
      missingTexts({
        en: { a: { message: "A" }, b: { message: "B" } },
        fr: { a: { message: "" }, c: { message: "C" } },
      }),
    ).toEqual(["en lacks c", "fr lacks b", "fr has an empty a"]);
  });

  it("finds nothing when both languages match", () => {
    expect(missingTexts({ en: { a: { message: "A" } }, fr: { a: { message: "À" } } })).toEqual([]);
  });
});
