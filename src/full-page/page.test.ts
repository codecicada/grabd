// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { preparePage, restorePage, scrollPage } from "./page";

let scrolls: [number, number][];

function setScroll(x: number, y: number) {
  Object.defineProperty(window, "scrollX", { value: x, configurable: true });
  Object.defineProperty(window, "scrollY", { value: y, configurable: true });
}

beforeEach(() => {
  document.documentElement.removeAttribute("style");
  document.body.innerHTML = `
    <header id="fixed" style="position: fixed; top: 0">Header</header>
    <nav id="sticky" style="position: sticky; top: 0; visibility: visible">Nav</nav>
    <p id="plain">Text</p>`;
  scrolls = [];
  setScroll(0, 700);
  window.scrollTo = ((x: number, y: number) => {
    scrolls.push([x, y]);
    setScroll(x, y);
  }) as typeof window.scrollTo;
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    callback(0);
    return 0;
  });
  Object.defineProperty(document.documentElement, "scrollHeight", { value: 3000, configurable: true });
  Object.defineProperty(window, "innerWidth", { value: 800, configurable: true });
  Object.defineProperty(window, "innerHeight", { value: 600, configurable: true });
});

afterEach(() => {
  restorePage();
  vi.unstubAllGlobals();
});

const style = (id: string) => (document.getElementById(id) as HTMLElement).style;
const root = () => document.documentElement.style;

describe("preparePage", () => {
  it("measures the page, scrolls to the top and turns off smooth scrolling and the scrollbar", () => {
    expect(preparePage()).toEqual({ pageHeight: 3000, viewport: { width: 800, height: 600 } });
    expect(scrolls).toEqual([[0, 0]]);
    expect(root().getPropertyValue("scroll-behavior")).toBe("auto");
    expect(root().getPropertyValue("scrollbar-width")).toBe("none");
  });
});

describe("scrollPage", () => {
  it("scrolls and returns where the page really is", async () => {
    preparePage();
    expect(await scrollPage(600, false)).toBe(600);
    expect(scrolls.at(-1)).toEqual([0, 600]);
  });

  it("hides nothing for the first screen", async () => {
    preparePage();
    await scrollPage(0, false);
    expect(style("fixed").visibility).toBe("");
    expect(style("sticky").visibility).toBe("visible");
  });

  it("hides fixed and sticky elements when asked, and only them", async () => {
    preparePage();
    await scrollPage(600, true);
    expect(style("fixed").getPropertyValue("visibility")).toBe("hidden");
    expect(style("fixed").getPropertyPriority("visibility")).toBe("important");
    expect(style("sticky").getPropertyValue("visibility")).toBe("hidden");
    expect(style("plain").visibility).toBe("");
  });
});

describe("restorePage", () => {
  it("puts back every style it changed and the scroll position", async () => {
    document.documentElement.style.setProperty("scroll-behavior", "smooth");
    preparePage();
    await scrollPage(600, true);
    await scrollPage(1200, true);
    restorePage();
    expect(style("fixed").visibility).toBe("");
    expect(style("sticky").getPropertyValue("visibility")).toBe("visible");
    expect(style("sticky").getPropertyPriority("visibility")).toBe("");
    expect(root().getPropertyValue("scroll-behavior")).toBe("smooth");
    expect(root().getPropertyValue("scrollbar-width")).toBe("");
    expect(scrolls.at(-1)).toEqual([0, 700]);
  });

  it("does nothing when no capture prepared the page", () => {
    restorePage();
    expect(scrolls).toEqual([]);
  });
});
