// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cropBox, MIN_SELECTION, selectionRect } from "../core/selection";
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
  vi.stubGlobal("devicePixelRatio", 1);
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

/** Starts the overlay and returns its closed root. */
function open(): ShadowRoot {
  const attach = vi.spyOn(Element.prototype, "attachShadow");
  selectArea();
  const root = attach.mock.results.at(-1)?.value as ShadowRoot;
  attach.mockRestore();
  return root;
}

/** Starts the overlay and returns what it outlines: `left,top,width,height`, or "none". */
function select(): () => string {
  const { style } = open().firstElementChild as HTMLElement;
  return () =>
    style.display === "none"
      ? "none"
      : [style.left, style.top, style.width, style.height].map((length) => parseFloat(length)).join();
}

/** Starts the overlay and returns its size label: what it says, "none" when hidden, and where it is. */
function measure() {
  const label = open().lastElementChild as HTMLElement;
  // jsdom has no layout: the label is 70 by 20 whenever it shows.
  const side = (pixels: number) => () => (label.style.display === "none" ? 0 : pixels);
  Object.defineProperty(label, "offsetWidth", { get: side(70) });
  Object.defineProperty(label, "offsetHeight", { get: side(20) });
  return {
    style: label.style,
    says: () => (label.style.display === "none" ? "none" : label.textContent),
    at: () => [label.style.left, label.style.top].map((length) => parseFloat(length)).join(),
  };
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

function key(name: string, { shiftKey = false, target = window as EventTarget } = {}): KeyboardEvent {
  const event = new KeyboardEvent("keydown", { key: name, shiftKey, bubbles: true, cancelable: true });
  target.dispatchEvent(event);
  return event;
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
      density: 1,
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
      density: 1,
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

describe("selectArea's size label", () => {
  it("follows the drag, in any direction", () => {
    const label = measure();
    expect(label.says()).toBe("none");
    pointer("pointerdown", 300, 300);
    pointer("pointermove", 400, 350);
    expect(label.says()).toBe("100 × 50");
    pointer("pointermove", 100, 200);
    expect(label.says()).toBe("200 × 100");
  });

  it("counts the pixels of the saved image", () => {
    vi.stubGlobal("devicePixelRatio", 2);
    const label = measure();
    pointer("pointerdown", 100, 100);
    pointer("pointermove", 300, 200);
    expect(label.says()).toBe("400 × 200");
  });

  it("rounds as the crop does, edge by edge", () => {
    vi.stubGlobal("devicePixelRatio", 1.25);
    const label = measure();
    pointer("pointerdown", 101, 102);
    pointer("pointermove", 203, 204);
    const { start, end } = { start: { x: 101, y: 102 }, end: { x: 203, y: 204 } };
    const viewport = { width: 800, height: 600 };
    const box = cropBox(selectionRect(start, end, viewport)!, viewport, { width: 1000, height: 750 }, 1.25);
    expect(label.says()).toBe(`${box.width} × ${box.height}`);
    expect(label.says()).toBe("128 × 127");
  });

  it("stops counting at the edges of the window", () => {
    const label = measure();
    pointer("pointerdown", 700, 500);
    pointer("pointermove", 2000, 2000);
    expect(label.says()).toBe("100 × 100");
  });

  it("shows nothing over an outlined element, or for a rectangle too thin to save", () => {
    place("p", [40, 40, 400, 50]);
    const label = measure();
    pointer("pointermove", 50, 50);
    expect(label.says()).toBe("none");
    pointer("pointerdown", 50, 50);
    expect(label.says()).toBe("none");
    pointer("pointermove", 350, 50 + MIN_SELECTION - 1);
    expect(label.says()).toBe("none");
    pointer("pointermove", 350, 50 + MIN_SELECTION);
    expect(label.says()).toBe(`300 × ${MIN_SELECTION}`);
    pointer("pointermove", 350, 51);
    expect(label.says()).toBe("none");
  });

  it("stays in the window: above the rectangle, then below, then inside, and clear of the scrollbar", () => {
    const label = measure();
    pointer("pointerdown", 100, 100);
    pointer("pointermove", 300, 200);
    expect(label.at()).toBe("100,76");
    pointer("pointermove", 300, 10);
    expect(label.at()).toBe("100,104");
    pointer("pointermove", 780, 0);
    expect(label.at()).toBe("100,104");
    key("Escape");

    const tall = measure();
    pointer("pointerdown", 100, 0);
    pointer("pointermove", 300, 600);
    expect(tall.at()).toBe("100,4");
    key("Escape");

    const right = measure();
    pointer("pointerdown", 780, 100);
    pointer("pointermove", 790, 200);
    expect(right.at()).toBe("715,76");
  });

  it("reads left to right on any page, and lets the pointer through", () => {
    const { style } = measure();
    expect(style.direction).toBe("ltr");
    expect(style.pointerEvents).toBe("none");
  });
});

describe("selectArea's arrow keys", () => {
  /** The width the worker crops from the last area sent, at `density` over a window 800 by 600. */
  const cropped = (density: number) => {
    const [start, end] = sent() as [{ x: number; y: number }, { x: number; y: number }];
    const viewport = { width: 800, height: 600 };
    const image = { width: 800 * density, height: 600 * density };
    const box = cropBox(selectionRect(start, end, viewport)!, viewport, image, density);
    return `${box.width} × ${box.height}`;
  };

  it("move the dragged corner one saved pixel per press, and release sends it", () => {
    const label = measure();
    pointer("pointerdown", 100, 100);
    pointer("pointermove", 500, 300);
    expect(label.says()).toBe("400 × 200");
    key("ArrowRight");
    expect(label.says()).toBe("401 × 200");
    key("ArrowDown");
    key("ArrowDown");
    key("ArrowUp");
    key("ArrowLeft");
    key("ArrowLeft");
    expect(label.says()).toBe("399 × 201");
    pointer("pointerup", 500, 300);
    expect(sent()).toEqual([
      { x: 100, y: 100 },
      { x: 499, y: 301 },
    ]);
  });

  it("move ten pixels with Shift", () => {
    const label = measure();
    pointer("pointerdown", 100, 100);
    pointer("pointermove", 500, 300);
    key("ArrowUp", { shiftKey: true });
    expect(label.says()).toBe("400 × 190");
    key("ArrowRight", { shiftKey: true });
    expect(label.says()).toBe("410 × 190");
  });

  it("keep their shift while the pointer moves, and forget it on the next press", () => {
    const label = measure();
    pointer("pointerdown", 100, 100);
    pointer("pointermove", 500, 300);
    key("ArrowRight");
    key("ArrowRight");
    pointer("pointermove", 600, 350);
    expect(label.says()).toBe("502 × 250");
    pointer("pointerup", 601, 350);
    expect(sent()).toEqual([
      { x: 100, y: 100 },
      { x: 603, y: 350 },
    ]);
    const again = measure();
    pointer("pointerdown", 100, 100);
    pointer("pointermove", 500, 300);
    expect(again.says()).toBe("400 × 200");
  });

  it("add exactly one pixel per press at a fractional density, as the crop counts it", () => {
    vi.stubGlobal("devicePixelRatio", 1.25);
    const label = measure();
    pointer("pointerdown", 101, 102);
    pointer("pointermove", 203, 204);
    const widths = [Number(label.says().split(" ")[0])];
    for (let press = 0; press < 10; press++) {
      key("ArrowRight");
      widths.push(Number(label.says().split(" ")[0]));
    }
    expect(widths.slice(1).map((width, press) => width - widths[press]!)).toEqual(Array(10).fill(1));
    const says = label.says();
    pointer("pointerup", 203, 204);
    expect(cropped(1.25)).toBe(says);
  });

  it("stop the corner at the edges of the window, and come back at the first press", () => {
    const label = measure();
    pointer("pointerdown", 700, 500);
    pointer("pointermove", 2000, 2000);
    expect(label.says()).toBe("100 × 100");
    key("ArrowRight");
    key("ArrowDown", { shiftKey: true });
    expect(label.says()).toBe("100 × 100");
    key("ArrowLeft");
    key("ArrowUp");
    expect(label.says()).toBe("99 × 99");
    pointer("pointerup", 2000, 2000);
    expect(sent()).toEqual([
      { x: 700, y: 500 },
      { x: 799, y: 599 },
    ]);

    const top = measure();
    pointer("pointerdown", 100, 100);
    pointer("pointermove", 0, 0);
    key("ArrowLeft");
    key("ArrowUp");
    expect(top.says()).toBe("100 × 100");
    pointer("pointerup", 0, 0);

    // Moved out by the keys first, then by the pointer: the first press back still shows.
    const pushed = measure();
    pointer("pointerdown", 700, 500);
    pointer("pointermove", 790, 590);
    key("ArrowRight", { shiftKey: true });
    key("ArrowRight", { shiftKey: true });
    pointer("pointermove", 2000, 2000);
    expect(pushed.says()).toBe("100 × 100");
    key("ArrowLeft");
    expect(pushed.says()).toBe("99 × 100");
  });

  it("never reach the page, and move nothing before a rectangle shows", () => {
    const card = place("div", [100, 100, 200, 150]);
    const page = vi.fn();
    document.body.addEventListener("keydown", page);
    const label = measure();
    for (const name of ["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight"]) {
      expect(key(name, { target: document.body }).defaultPrevented).toBe(true);
    }
    expect(key(" ", { target: document.body }).defaultPrevented).toBe(false);
    expect(page).toHaveBeenCalledTimes(1);

    pointer("pointerdown", 150, 150);
    key("ArrowRight", { target: card });
    key("ArrowDown", { target: card, shiftKey: true });
    expect(label.says()).toBe("none");
    pointer("pointerup", 151, 150);
    expect(sent()).toEqual([
      { x: 100, y: 100 },
      { x: 300, y: 250 },
    ]);
    document.body.removeEventListener("keydown", page);
  });
});
