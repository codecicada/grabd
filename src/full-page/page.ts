/**
 * The page side of an entire-page capture: scroll, hide what stays in place, and put the page
 * back. The worker injects each function with `chrome.scripting.executeScript({ func, args })`.
 *
 * Chrome serialises each function on its own, so each must stay self-contained — no imports,
 * no reference to anything outside its body. They share state through a property on `window`,
 * which lives in grabd's isolated world and lasts across injections in the same document.
 * Styles go through `element.style`, which a strict page CSP does not block.
 */

/** What `preparePage` measures, in CSS pixels. */
export interface PageMetrics {
  pageHeight: number;
  viewport: { width: number; height: number };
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
  saved: SavedStyle[];
  hidden: Set<HTMLElement>;
}

/** Saves what the capture changes, turns off smooth scrolling and the scrollbar, scrolls to the top and measures. */
export function preparePage(): PageMetrics {
  const KEY = "__grabdEntirePage";
  const store = window as unknown as Record<string, CaptureState | undefined>;
  const root = document.documentElement;
  if (store[KEY] === undefined) {
    const state: CaptureState = { scrollX: window.scrollX, scrollY: window.scrollY, saved: [], hidden: new Set() };
    for (const property of ["scroll-behavior", "scrollbar-width"]) {
      state.saved.push({
        element: root,
        property,
        value: root.style.getPropertyValue(property),
        priority: root.style.getPropertyPriority(property),
      });
    }
    store[KEY] = state;
  }
  root.style.setProperty("scroll-behavior", "auto", "important");
  root.style.setProperty("scrollbar-width", "none", "important");
  window.scrollTo(0, 0);
  return {
    pageHeight: Math.max(root.scrollHeight, document.body?.scrollHeight ?? 0),
    viewport: { width: window.innerWidth, height: window.innerHeight },
  };
}

/**
 * Scrolls to `y` and, when `hideFixed` is set, hides every element the page keeps in place
 * (`position: fixed` or `sticky`). Waits until the page has repainted and returns where it
 * really is: the browser stops the last screen at the bottom of the page.
 */
export async function scrollPage(y: number, hideFixed: boolean): Promise<number> {
  const KEY = "__grabdEntirePage";
  const state = (window as unknown as Record<string, CaptureState | undefined>)[KEY];
  window.scrollTo(0, y);
  if (hideFixed && state !== undefined) {
    // Scanned on each screen: some pages fix their header only once it has scrolled away.
    for (const element of document.querySelectorAll<HTMLElement>("body *")) {
      if (state.hidden.has(element)) continue;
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
  return window.scrollY;
}

/** Scrolls back to where the user was and puts back every style the capture changed. */
export function restorePage(): void {
  const KEY = "__grabdEntirePage";
  const store = window as unknown as Record<string, CaptureState | undefined>;
  const state = store[KEY];
  if (state === undefined) return;
  // Scroll before smooth scrolling comes back, so the return is instant.
  window.scrollTo(state.scrollX, state.scrollY);
  for (const { element, property, value, priority } of state.saved.reverse()) {
    if (value === "") element.style.removeProperty(property);
    else element.style.setProperty(property, value, priority);
  }
  delete store[KEY];
}
