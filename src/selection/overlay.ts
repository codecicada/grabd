/**
 * Draws the selection overlay on the page and reports the drag to the worker. A click is
 * reported as a drag around the element it lands on. A drag shows the size of the PNG it saves.
 *
 * Injected with `chrome.scripting.executeScript({ func })`: Chrome serialises this function
 * on its own, so it must stay self-contained — no imports, no reference to anything outside
 * its body. Styles go through `element.style`, which a strict page CSP does not block.
 */
export function selectArea(): void {
  const MARK = "data-grabd-selection";
  const DIM = "rgba(0, 0, 0, 0.4)";
  /** A press that moves less than this both ways is a click. `MIN_SELECTION`, which cannot be imported. */
  const MIN_DRAG = 4;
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
  const label = document.createElement("div");
  // Inherited properties reach into a shadow root. `all` resets them, except the direction.
  label.style.setProperty("all", "initial");
  Object.assign(label.style, {
    position: "absolute",
    display: "none",
    direction: "ltr",
    pointerEvents: "none",
    whiteSpace: "nowrap",
    padding: "2px 6px",
    borderRadius: "3px",
    background: "rgba(0, 0, 0, 0.8)",
    color: "#fff",
    font: "12px/16px system-ui, sans-serif",
    fontVariantNumeric: "tabular-nums",
  });
  shadow.append(box, label);

  type Point = { x: number; y: number };
  type Box = { left: number; top: number; right: number; bottom: number };

  /** Where the left button went down, while it is down. */
  let start: Point | null = null;
  /** Whether the pointer has moved far enough from `start` to draw a rectangle. */
  let dragging = false;
  /** The box of the element a click would capture. */
  let outline: Box | null = null;
  const capture = { capture: true } as const;
  const active = { capture: true, passive: false } as const;

  const swallow = (event: Event) => {
    event.preventDefault();
    event.stopPropagation();
  };

  const cut = (a: Box, b: Box): Box => ({
    left: Math.max(a.left, b.left),
    top: Math.max(a.top, b.top),
    right: Math.min(a.right, b.right),
    bottom: Math.min(a.bottom, b.bottom),
  });

  /** The window without its scrollbars: the body carries that size in quirks mode. */
  const view = () => {
    const { clientWidth, clientHeight } = document.scrollingElement ?? document.documentElement;
    return { clientWidth, clientHeight };
  };

  /** The part in view of the innermost element at a point; `null` on the blank page. */
  const elementAt = ({ x, y }: Point): Box | null => {
    const root = document.documentElement;
    let element = document.elementsFromPoint(x, y).find((hit) => hit !== host);
    while (element instanceof SVGElement && element.ownerSVGElement !== null) element = element.ownerSVGElement;
    if (element === undefined || element === root || element === document.body) return null;

    const { clientWidth, clientHeight } = view();
    let area = cut(element.getBoundingClientRect(), { left: 0, top: 0, right: clientWidth, bottom: clientHeight });
    let { position } = getComputedStyle(element);
    for (let parent = element.parentElement; parent !== null; parent = parent.parentElement) {
      // The window clips a fixed element, and an absolute one ignores its static ancestors.
      if (parent === document.body || parent === root || position === "fixed") break;
      const style = getComputedStyle(parent);
      if (position === "absolute" && style.position === "static") continue;
      position = style.position;
      // An inline element has no client width, and clips nothing.
      if (style.overflow === "visible" || parent.clientWidth === 0) continue;
      const edge = parent.getBoundingClientRect();
      const left = edge.left + parent.clientLeft;
      const top = edge.top + parent.clientTop;
      area = cut(area, { left, top, right: left + parent.clientWidth, bottom: top + parent.clientHeight });
    }

    const width = area.right - area.left;
    const height = area.bottom - area.top;
    if (width < MIN_DRAG || height < MIN_DRAG) return null;
    if (width >= clientWidth && height >= clientHeight) return null;
    return area;
  };

  /** Lights up `area` and dims the rest, or dims everything. */
  const show = (area: Box | null) => {
    host.style.background = area === null ? DIM : "transparent";
    if (area === null) {
      box.style.display = "none";
      return;
    }
    Object.assign(box.style, {
      display: "block",
      left: `${area.left}px`,
      top: `${area.top}px`,
      width: `${Math.max(0, area.right - area.left)}px`,
      height: `${Math.max(0, area.bottom - area.top)}px`,
    });
  };

  /** Says how large a PNG `area` saves, next to it; nothing when it is too thin to save. */
  const measure = (area: Box) => {
    if (area.right - area.left < MIN_DRAG || area.bottom - area.top < MIN_DRAG) {
      label.style.display = "none";
      return;
    }
    // Edge by edge, as `cropBox` rounds them.
    const pixels = (from: number, to: number) =>
      Math.round(to * devicePixelRatio) - Math.round(from * devicePixelRatio);
    label.textContent = `${pixels(area.left, area.right)} × ${pixels(area.top, area.bottom)}`;
    label.style.display = "block";

    const GAP = 4;
    const { clientWidth, clientHeight } = view();
    const above = area.top - GAP - label.offsetHeight;
    const below = area.bottom + GAP;
    const fitsBelow = below + label.offsetHeight <= clientHeight;
    label.style.top = `${above >= 0 ? above : fitsBelow ? below : area.top + GAP}px`;
    label.style.left = `${Math.max(0, Math.min(area.left, clientWidth - label.offsetWidth))}px`;
  };

  /** Draws the rectangle from `from` to `to`, once they are far enough apart for a drag. */
  const drag = (from: Point, to: Point) => {
    dragging ||= Math.abs(to.x - from.x) >= MIN_DRAG || Math.abs(to.y - from.y) >= MIN_DRAG;
    if (!dragging) return;
    const drawn = {
      left: Math.min(from.x, to.x),
      top: Math.min(from.y, to.y),
      right: Math.max(from.x, to.x),
      bottom: Math.max(from.y, to.y),
    };
    const area = cut(drawn, { left: 0, top: 0, right: innerWidth, bottom: innerHeight });
    show(area);
    measure(area);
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
    dragging = false;
    // Looked up again: Chrome sends no move for a pointer that was already there.
    outline = elementAt(start);
    show(outline);
  };

  const onPointerMove = (event: MouseEvent) => {
    const at = { x: event.clientX, y: event.clientY };
    if (start === null) {
      show(elementAt(at));
      return;
    }
    swallow(event);
    drag(start, at);
  };

  const onPointerUp = (event: MouseEvent) => {
    if (start === null || event.button !== 0) return;
    swallow(event);
    const end = { x: event.clientX, y: event.clientY };
    drag(start, end);
    const corners = dragging
      ? { start, end }
      : outline && { start: { x: outline.left, y: outline.top }, end: { x: outline.right, y: outline.bottom } };
    remove();
    if (corners === null) return;
    const message = {
      type: "selection",
      ...corners,
      viewport: { width: innerWidth, height: innerHeight },
      density: devicePixelRatio,
    };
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
