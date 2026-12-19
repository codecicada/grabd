/**
 * The page side of an entire-page capture: scroll, hide what stays in place, and put the page
 * back. The worker injects each function with `chrome.scripting.executeScript({ func, args })`.
 *
 * Chrome serialises each function on its own, so each must stay self-contained — no imports,
 * no reference to anything outside its body. They share state through a property on `window`,
 * which lives in grabd's isolated world and lasts across injections in the same document.
 * Styles go through `element.style`, which a strict page CSP does not block.
 */

/**
 * What `preparePage` measures, in CSS pixels. `pageHeight` is the height of what scrolls: the
 * page, or the panel when the page fits in the window. `area` is where that sits in the window.
 */
export interface PageMetrics {
  pageHeight: number;
  viewport: { width: number; height: number };
  area: { x: number; y: number; width: number; height: number };
}

/** A style value grabd changed, to put back. */
interface SavedStyle {
  element: HTMLElement;
  property: string;
  value: string;
  priority: string;
}

interface CaptureState {
  scrollX: number;
  scrollY: number;
  /** The panel that scrolls instead of the page, and where the user had left it. */
  panel?: HTMLElement;
  panelTop: number;
  saved: SavedStyle[];
  hidden: Set<HTMLElement>;
}

/**
 * Saves what the capture changes, picks what scrolls, turns off its smooth scrolling and its
 * scrollbar, scrolls it to the top and measures. The page scrolls when it is taller than the
 * window; otherwise the largest panel that scrolls does, if there is one.
 */
export function preparePage(): PageMetrics {
  const KEY = "__grabdEntirePage";
  const store = window as unknown as Record<string, CaptureState | undefined>;
  const root = document.documentElement;
  const viewport = { width: window.innerWidth, height: window.innerHeight };
  let state = store[KEY];
  if (state === undefined) {
    state = { scrollX: window.scrollX, scrollY: window.scrollY, panelTop: 0, saved: [], hidden: new Set() };
    const pageHeight = Math.max(root.scrollHeight, document.body?.scrollHeight ?? 0);
    if (pageHeight <= viewport.height) {
      // The largest scrolling panel, by how much of it shows in the window.
      let largest = 0;
      for (const element of document.querySelectorAll<HTMLElement>("body, body *")) {
        if (element.scrollHeight <= element.clientHeight) continue;
        const overflow = getComputedStyle(element).overflowY;
        if (overflow !== "auto" && overflow !== "scroll" && overflow !== "overlay") continue;
        const box = element.getBoundingClientRect();
        const shown =
          Math.max(0, Math.min(box.right, viewport.width) - Math.max(box.left, 0)) *
          Math.max(0, Math.min(box.bottom, viewport.height) - Math.max(box.top, 0));
        if (shown > largest) {
          largest = shown;
          state.panel = element;
        }
      }
      state.panelTop = state.panel?.scrollTop ?? 0;
    }
    const target = state.panel ?? root;
    for (const property of ["scroll-behavior", "scrollbar-width"]) {
      state.saved.push({
        element: target,
        property,
        value: target.style.getPropertyValue(property),
        priority: target.style.getPropertyPriority(property),
      });
    }
    store[KEY] = state;
  }
  const panel = state.panel;
  const target = panel ?? root;
  target.style.setProperty("scroll-behavior", "auto", "important");
  target.style.setProperty("scrollbar-width", "none", "important");
  if (panel === undefined) {
    window.scrollTo(0, 0);
    return {
      pageHeight: Math.max(root.scrollHeight, document.body?.scrollHeight ?? 0),
      viewport,
      area: { x: 0, y: 0, ...viewport },
    };
  }
  panel.scrollTop = 0;
  // The panel's content box, without its borders, clipped to the window.
  const box = panel.getBoundingClientRect();
  const left = Math.max(0, box.left + panel.clientLeft);
  const top = Math.max(0, box.top + panel.clientTop);
  const right = Math.min(viewport.width, box.left + panel.clientLeft + panel.clientWidth);
  const bottom = Math.min(viewport.height, box.top + panel.clientTop + panel.clientHeight);
  return {
    pageHeight: panel.scrollHeight,
    viewport,
    area: { x: left, y: top, width: Math.max(0, right - left), height: Math.max(0, bottom - top) },
  };
}

/**
 * Scrolls the page, or the panel `preparePage` picked, to `y` and, when `hideFixed` is set, hides
 * every element the page keeps in place (`position: fixed` or `sticky`), except the panel and
 * what holds it. Waits until the page has repainted and returns where it really is: the browser
 * stops the last screen at the bottom.
 */
export async function scrollPage(y: number, hideFixed: boolean): Promise<number> {
  const KEY = "__grabdEntirePage";
  const state = (window as unknown as Record<string, CaptureState | undefined>)[KEY];
  const panel = state?.panel;
  if (panel === undefined) window.scrollTo(0, y);
  else panel.scrollTop = y;
  if (hideFixed && state !== undefined) {
    // Scanned on each screen: some pages fix their header only once it has scrolled away.
    for (const element of document.querySelectorAll<HTMLElement>("body *")) {
      if (state.hidden.has(element)) continue;
      if (panel !== undefined && element.contains(panel)) continue;
      const position = getComputedStyle(element).position;
      if (position !== "fixed" && position !== "sticky") continue;
      state.saved.push({
        element,
        property: "visibility",
        value: element.style.getPropertyValue("visibility"),
        priority: element.style.getPropertyPriority("visibility"),
      });
      state.hidden.add(element);
      element.style.setProperty("visibility", "hidden", "important");
    }
  }
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  return panel === undefined ? window.scrollY : panel.scrollTop;
}

/** Scrolls the page or the panel back to where the user was and puts back every style the capture changed. */
export function restorePage(): void {
  const KEY = "__grabdEntirePage";
  const store = window as unknown as Record<string, CaptureState | undefined>;
  const state = store[KEY];
  if (state === undefined) return;
  // Scroll before smooth scrolling comes back, so the return is instant.
  if (state.panel === undefined) window.scrollTo(state.scrollX, state.scrollY);
  else state.panel.scrollTop = state.panelTop;
  for (const { element, property, value, priority } of state.saved.reverse()) {
    if (value === "") element.style.removeProperty(property);
    else element.style.setProperty(property, value, priority);
  }
  delete store[KEY];
}
