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
    expect(preparePage()).toEqual({
      pageHeight: 3000,
      viewport: { width: 800, height: 600 },
      area: { x: 0, y: 0, width: 800, height: 600 },
    });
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

/** Makes `element` a panel that scrolls: `content` CSS pixels of content in a `box` on screen. */
function panel(element: HTMLElement, box: { x: number; y: number; width: number; height: number }, content: number) {
  element.style.overflowY = "auto";
  let top = 0;
  Object.defineProperty(element, "scrollTop", {
    get: () => top,
    set: (value: number) => (top = Math.max(0, Math.min(value, content - box.height))),
    configurable: true,
  });
  Object.defineProperty(element, "scrollHeight", { value: content, configurable: true });
  Object.defineProperty(element, "clientHeight", { value: box.height, configurable: true });
  Object.defineProperty(element, "clientWidth", { value: box.width, configurable: true });
  element.getBoundingClientRect = () =>
    ({ left: box.x, top: box.y, right: box.x + box.width, bottom: box.y + box.height, width: box.width, height: box.height }) as DOMRect;
}

describe("a page that scrolls an inner panel", () => {
  let sidebar: HTMLElement;
  let list: HTMLElement;

  beforeEach(() => {
    Object.defineProperty(document.documentElement, "scrollHeight", { value: 600, configurable: true });
    document.body.innerHTML = `<aside id="sidebar"></aside><main id="list"></main><p id="other">x</p>`;
    sidebar = document.getElementById("sidebar") as HTMLElement;
    list = document.getElementById("list") as HTMLElement;
    panel(sidebar, { x: 0, y: 64, width: 200, height: 536 }, 900);
    panel(list, { x: 200, y: 64, width: 600, height: 536 }, 1608);
  });

  it("picks the largest panel and reports its content and its place", () => {
    list.scrollTop = 300;
    expect(preparePage()).toEqual({
      pageHeight: 1608,
      viewport: { width: 800, height: 600 },
      area: { x: 200, y: 64, width: 600, height: 536 },
    });
    expect(list.scrollTop).toBe(0);
    expect(list.style.getPropertyValue("scrollbar-width")).toBe("none");
    expect(list.style.getPropertyValue("scroll-behavior")).toBe("auto");
    expect(sidebar.style.getPropertyValue("scrollbar-width")).toBe("");
    expect(scrolls).toEqual([]);
  });

  it("scrolls the panel, not the window", async () => {
    preparePage();
    expect(await scrollPage(536, false)).toBe(536);
    expect(list.scrollTop).toBe(536);
    expect(scrolls).toEqual([]);
  });

  it("returns where the panel stopped at its bottom", async () => {
    preparePage();
    expect(await scrollPage(1072, false)).toBe(1072);
    expect(await scrollPage(1608, false)).toBe(1072);
  });

  it("puts the panel back where it was, with its own styles", async () => {
    list.style.setProperty("scroll-behavior", "smooth");
    list.scrollTop = 300;
    preparePage();
    await scrollPage(536, true);
    restorePage();
    expect(list.scrollTop).toBe(300);
    expect(list.style.getPropertyValue("scroll-behavior")).toBe("smooth");
    expect(list.style.getPropertyValue("scrollbar-width")).toBe("");
  });

  it("hides what stays in place over the panel, but never the panel or what holds it", async () => {
    document.body.innerHTML = `<div id="app" style="position: fixed"><main id="list"><div id="row" style="position: sticky">Row</div></main></div>`;
    list = document.getElementById("list") as HTMLElement;
    panel(list, { x: 200, y: 64, width: 600, height: 536 }, 1608);
    preparePage();
    await scrollPage(536, true);
    expect(style("app").getPropertyValue("visibility")).toBe("");
    expect(style("row").getPropertyValue("visibility")).toBe("hidden");
  });

  it("keeps the whole window when no panel scrolls", () => {
    document.body.innerHTML = `<p>Short</p>`;
    expect(preparePage().area).toEqual({ x: 0, y: 0, width: 800, height: 600 });
  });
});

