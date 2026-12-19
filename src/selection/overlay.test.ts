// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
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
});

afterEach(() => {
  document.querySelector("[data-grabd-selection]")?.remove();
  vi.unstubAllGlobals();
});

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
