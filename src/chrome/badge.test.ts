import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { installFakeChrome, type FakeChrome } from "../../test/fake-chrome";
import { flagCopied, flagRefused } from "./badge";

let fake: FakeChrome;
beforeEach(() => {
  fake = installFakeChrome();
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

describe("flagRefused", () => {
  it("shows a red ! badge, then clears it after 3 seconds", async () => {
    await flagRefused();
    expect(fake.badge).toEqual({ text: "!", color: "#dc2626" });

    await vi.advanceTimersByTimeAsync(2999);
    expect(fake.badge.text).toBe("!");

    await vi.advanceTimersByTimeAsync(1);
    expect(fake.badge.text).toBe("");
  });
});

describe("flagCopied", () => {
  it("shows a green ✓ badge, then clears it after 3 seconds", async () => {
    await flagCopied();
    expect(fake.badge).toEqual({ text: "✓", color: "#15803d" });

    await vi.advanceTimersByTimeAsync(3000);
    expect(fake.badge.text).toBe("");
  });

  it("keeps the newer badge its full time when two follow each other", async () => {
    await flagRefused();
    await vi.advanceTimersByTimeAsync(2000);
    await flagCopied();
    await vi.advanceTimersByTimeAsync(1500);
    expect(fake.badge.text).toBe("✓");
    await vi.advanceTimersByTimeAsync(1500);
    expect(fake.badge.text).toBe("");
  });
});
