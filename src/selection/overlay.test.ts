// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MIN_SELECTION } from "../core/selection";
import { selectArea } from "./overlay";

const sendMessage = vi.fn();

beforeEach(() => {
  sendMessage.mockReset();
  vi.stubGlobal("chrome", { runtime: { sendMessage } });
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    callback(0);
    return 0;
  });
  vi.stubGlobal("innerWidth", 800);
  vi.stubGlobal("innerHeight", 600);
  // jsdom has no layout: the window is 800 by 600 with a 15-pixel scrollbar, and `place` puts
  // elements in it. The overlay, on top, is always the first thing under the pointer.
  sizes(document.documentElement, 785, 600);
  placed.length = 0;
  document.elementsFromPoint = (x, y) => {
    const under = placed.filter(({ box }) => x >= box.left && x < box.right && y >= box.top && y < box.bottom);
    const overlay = document.querySelector("[data-grabd-selection]");
    return [
      ...(overlay ? [overlay] : []),
      ...under.map(({ element }) => element).reverse(),
      document.body,
      document.documentElement,
    ];
  };
  vi.spyOn(document.body, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 785, 3000));
});

afterEach(() => {
  key("Escape"); // Takes down an overlay the test left up, with its listeners.
  document.body.replaceChildren();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const placed: { element: Element; box: DOMRect }[] = [];

function sizes(element: Element, width: number, height: number): void {
  Object.defineProperty(element, "clientWidth", { configurable: true, value: width });
  Object.defineProperty(element, "clientHeight", { configurable: true, value: height });
}

/** Adds a `tag` to `parent`, shown at `left`, `top`, above what was placed before it. */
function place(
  tag: string,
  [left, top, width, height]: [number, number, number, number],
  { parent = document.body, style = "" }: { parent?: Element; style?: string } = {},
): Element {
  const element = tag === "svg" || tag === "path" ? document.createElementNS(SVG, tag) : document.createElement(tag);
  element.setAttribute("style", style);
  const box = new DOMRect(left, top, width, height);
  element.getBoundingClientRect = () => box;
  sizes(element, width, height);
  parent.append(element);
  placed.push({ element, box });
  return element;
}

const SVG = "http://www.w3.org/2000/svg";

/** Starts the overlay and returns what it outlines: `left,top,width,height`, or "none". */
function select(): () => string {
  const attach = vi.spyOn(Element.prototype, "attachShadow");
  selectArea();
  const root = attach.mock.results.at(-1)?.value as ShadowRoot;
  attach.mockRestore();
  const { style } = root.firstElementChild as HTMLElement;
  return () =>
    style.display === "none"
      ? "none"
      : [style.left, style.top, style.width, style.height].map((length) => parseFloat(length)).join();
}

function click(x: number, y: number): void {
  pointer("pointerdown", x, y);
  pointer("pointerup", x, y);
}

/** The area last sent to the worker, as its two corners. */
const sent = () => {
  const message = sendMessage.mock.lastCall?.[0] as { start: object; end: object } | undefined;
  return message && [message.start, message.end];
};

const overlays = () => document.querySelectorAll("[data-grabd-selection]").length;

function pointer(type: string, x: number, y: number, button = 0): MouseEvent {
  const event = new MouseEvent(type, { clientX: x, clientY: y, button, bubbles: true, cancelable: true });
  window.dispatchEvent(event);
  return event;
}

function key(name: string): void {
  window.dispatchEvent(new KeyboardEvent("keydown", { key: name, bubbles: true, cancelable: true }));
}

describe("selectArea", () => {
  it("shows one overlay and reports the drag on release", () => {
    selectArea();
    expect(overlays()).toBe(1);
    pointer("pointerdown", 110, 70);
    pointer("pointermove", 50, 40);
    pointer("pointerup", 10, 20);
    expect(overlays()).toBe(0);
    expect(sendMessage).toHaveBeenCalledExactlyOnceWith({
      type: "selection",
      start: { x: 110, y: 70 },
      end: { x: 10, y: 20 },
      viewport: { width: 800, height: 600 },
    });
  });

  it("cancels on Escape, before a drag or during one", () => {
    selectArea();
    key("Escape");
    expect(overlays()).toBe(0);
    selectArea();
    pointer("pointerdown", 10, 10);
    pointer("pointermove", 100, 100);
    key("Escape");
    pointer("pointerup", 100, 100);
    expect(overlays()).toBe(0);
    expect(sendMessage).not.toHaveBeenCalled();
  });

  it("cancels on the right button and keeps the context menu shut", () => {
    selectArea();
    pointer("pointerdown", 10, 10, 2);
    expect(overlays()).toBe(0);
    expect(pointer("contextmenu", 10, 10, 2).defaultPrevented).toBe(true);
    selectArea();
    expect(pointer("contextmenu", 10, 10, 2).defaultPrevented).toBe(true);
    expect(overlays()).toBe(0);
    expect(sendMessage).not.toHaveBeenCalled();
  });

  it("keeps the page from scrolling under the overlay", () => {
    selectArea();
    const wheel = new WheelEvent("wheel", { deltaY: 100, bubbles: true, cancelable: true });
    window.dispatchEvent(wheel);
    expect(wheel.defaultPrevented).toBe(true);
  });

  it("adds no second overlay when started again", () => {
    selectArea();
    selectArea();
    expect(overlays()).toBe(1);
  });

  it("leaves the page alone once removed", () => {
    selectArea();
    key("Escape");
    const wheel = new WheelEvent("wheel", { deltaY: 100, bubbles: true, cancelable: true });
    window.dispatchEvent(wheel);
    expect(wheel.defaultPrevented).toBe(false);
  });
});

describe("selectArea on an element", () => {
  it("outlines the element under the pointer, and follows the pointer", () => {
    place("section", [20, 20, 300, 200]);
    place("p", [40, 40, 100, 50]);
    const outlined = select();
    expect(outlined()).toBe("none");
    pointer("pointermove", 30, 30);
    expect(outlined()).toBe("20,20,300,200");
    pointer("pointermove", 50, 50);
    expect(outlined()).toBe("40,40,100,50");
  });

  it("outlines the whole of an SVG icon", () => {
    const icon = place("svg", [100, 100, 24, 24]);
    place("path", [105, 105, 6, 2], { parent: icon });
    const outlined = select();
    pointer("pointermove", 106, 106);
    expect(outlined()).toBe("100,100,24,24");
  });

  it("stops the outline at the edges of the window, without its scrollbar", () => {
    place("div", [700, -100, 200, 2000]);
    const outlined = select();
    pointer("pointermove", 750, 300);
    expect(outlined()).toBe("700,0,85,600");
  });

  it("stops the outline at the edges of a panel that scrolls", () => {
    const panel = place("div", [100, 100, 200, 120], { style: "overflow: auto" });
    place("ul", [100, 60, 400, 900], { parent: panel });
    const outlined = select();
    pointer("pointermove", 150, 150);
    expect(outlined()).toBe("100,100,200,120");
  });

  it("does not cut an element that its panel does not clip", () => {
    const panel = place("div", [100, 100, 200, 120], { style: "overflow: hidden" });
    place("div", [50, 300, 300, 40], { parent: panel, style: "position: fixed" });
    place("div", [50, 400, 300, 40], { parent: panel, style: "position: absolute" });
    const outlined = select();
    pointer("pointermove", 60, 310);
    expect(outlined()).toBe("50,300,300,40");
    pointer("pointermove", 60, 410);
    expect(outlined()).toBe("50,400,300,40");
  });

  it("cuts an absolute element at a positioned panel", () => {
    const panel = place("div", [100, 100, 200, 120], { style: "overflow: hidden; position: relative" });
    place("div", [50, 150, 300, 40], { parent: panel, style: "position: absolute" });
    const outlined = select();
    pointer("pointermove", 150, 160);
    expect(outlined()).toBe("100,150,200,40");
  });

  it("outlines nothing on the blank page, and a click there cancels", () => {
    const outlined = select();
    pointer("pointermove", 400, 300);
    expect(outlined()).toBe("none");
    click(400, 300);
    expect(overlays()).toBe(0);
    expect(sendMessage).not.toHaveBeenCalled();
  });

  it("treats what fills the window, or barely shows, as the blank page", () => {
    place("main", [0, -50, 785, 3000]);
    place("hr", [100, 100, 300, 2]);
    const outlined = select();
    pointer("pointermove", 400, 300);
    expect(outlined()).toBe("none");
    pointer("pointermove", 200, 101);
    expect(outlined()).toBe("none");
    click(200, 101);
    expect(overlays()).toBe(0);
    expect(sendMessage).not.toHaveBeenCalled();
  });

  it("sends the element's corners on a click, even one that shakes a little", () => {
    place("p", [40, 40, 100, 50]);
    const outlined = select();
    pointer("pointermove", 50, 50);
    pointer("pointerdown", 50, 50);
    pointer("pointermove", 50 + MIN_SELECTION - 1, 50 - MIN_SELECTION + 1);
    expect(outlined()).toBe("40,40,100,50");
    pointer("pointerup", 50 + MIN_SELECTION - 1, 50 - MIN_SELECTION + 1);
    expect(overlays()).toBe(0);
    expect(sendMessage).toHaveBeenCalledExactlyOnceWith({
      type: "selection",
      start: { x: 40, y: 40 },
      end: { x: 140, y: 90 },
      viewport: { width: 800, height: 600 },
    });
  });

  it("sends the element clicked before the pointer has moved", () => {
    place("p", [40, 40, 100, 50]);
    select();
    click(50, 50);
    expect(sent()).toEqual([{ x: 40, y: 40 }, { x: 140, y: 90 }]);
  });

  it("gives way to the rectangle once the pointer moves as far as a selection", () => {
    place("p", [40, 40, 100, 50]);
    const outlined = select();
    pointer("pointermove", 50, 50);
    pointer("pointerdown", 50, 50);
    pointer("pointermove", 50 + MIN_SELECTION, 50);
    expect(outlined()).toBe(`50,50,${MIN_SELECTION},0`);
    pointer("pointermove", 90, 80);
    expect(outlined()).toBe("50,50,40,30");
    pointer("pointerup", 90, 80);
    expect(sent()).toEqual([{ x: 50, y: 50 }, { x: 90, y: 80 }]);
  });

  it("sends a thin drag as a drag, which the worker cancels", () => {
    place("p", [40, 40, 400, 50]);
    select();
    pointer("pointerdown", 50, 50);
    pointer("pointermove", 350, 52);
    pointer("pointerup", 350, 52);
    expect(sent()).toEqual([{ x: 50, y: 50 }, { x: 350, y: 52 }]);
  });
});
