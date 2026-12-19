/**
 * Draws the selection overlay on the page and reports the drag to the worker.
 *
 * Injected with `chrome.scripting.executeScript({ func })`: Chrome serialises this function
 * on its own, so it must stay self-contained — no imports, no reference to anything outside
 * its body. Styles go through `element.style`, which a strict page CSP does not block.
 */
export function selectArea(): void {
  const MARK = "data-grabd-selection";
  const DIM = "rgba(0, 0, 0, 0.4)";
  if (document.querySelector(`[${MARK}]`) !== null) return;

  const host = document.createElement("div");
  host.setAttribute(MARK, "");
  Object.assign(host.style, {
    position: "fixed",
    inset: "0",
    zIndex: "2147483647",
    cursor: "crosshair",
    background: DIM,
    margin: "0",
    padding: "0",
    border: "0",
  });
  const shadow = host.attachShadow({ mode: "closed" });
  const box = document.createElement("div");
  Object.assign(box.style, {
    position: "absolute",
    display: "none",
    boxShadow: `0 0 0 100vmax ${DIM}`,
    outline: "1px solid rgba(255, 255, 255, 0.9)",
  });
  shadow.append(box);

  let start: { x: number; y: number } | null = null;
  const capture = { capture: true } as const;
  const active = { capture: true, passive: false } as const;

  const swallow = (event: Event) => {
    event.preventDefault();
    event.stopPropagation();
  };

  const draw = (x: number, y: number) => {
    if (start === null) return;
    const left = Math.max(0, Math.min(start.x, x));
    const top = Math.max(0, Math.min(start.y, y));
    const right = Math.min(innerWidth, Math.max(start.x, x));
    const bottom = Math.min(innerHeight, Math.max(start.y, y));
    Object.assign(box.style, {
      display: "block",
      left: `${left}px`,
      top: `${top}px`,
      width: `${Math.max(0, right - left)}px`,
      height: `${Math.max(0, bottom - top)}px`,
    });
  };

  const onPointerDown = (event: MouseEvent) => {
    swallow(event);
    if (event.button === 2) {
      // The context menu follows the right button; keep it shut once the overlay is gone.
      window.addEventListener("contextmenu", swallow, { capture: true, once: true });
      setTimeout(() => window.removeEventListener("contextmenu", swallow, capture), 1000);
      remove();
      return;
    }
    if (event.button !== 0) return;
    start = { x: event.clientX, y: event.clientY };
    host.style.background = "transparent";
    draw(event.clientX, event.clientY);
  };

  const onPointerMove = (event: MouseEvent) => {
    if (start === null) return;
    swallow(event);
    draw(event.clientX, event.clientY);
  };

  const onPointerUp = (event: MouseEvent) => {
    if (start === null || event.button !== 0) return;
    swallow(event);
    const message = {
      type: "selection",
      start,
      end: { x: event.clientX, y: event.clientY },
      viewport: { width: innerWidth, height: innerHeight },
    };
    remove();
    // Two frames: the page repaints without the overlay before the worker captures it.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        void chrome.runtime.sendMessage(message);
      }),
    );
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "Escape") return;
    swallow(event);
    remove();
  };

  const onContextMenu = (event: MouseEvent) => {
    swallow(event);
    remove();
  };

  const onWheel = (event: WheelEvent) => {
    event.preventDefault();
  };

  function remove() {
    window.removeEventListener("pointerdown", onPointerDown, capture);
    window.removeEventListener("pointermove", onPointerMove, capture);
    window.removeEventListener("pointerup", onPointerUp, capture);
    window.removeEventListener("keydown", onKeyDown, capture);
    window.removeEventListener("contextmenu", onContextMenu, capture);
    window.removeEventListener("wheel", onWheel, capture);
    host.remove();
  }

  window.addEventListener("pointerdown", onPointerDown, active);
  window.addEventListener("pointermove", onPointerMove, active);
  window.addEventListener("pointerup", onPointerUp, active);
  window.addEventListener("keydown", onKeyDown, active);
  window.addEventListener("contextmenu", onContextMenu, active);
  window.addEventListener("wheel", onWheel, active);
  document.documentElement.append(host);
}
