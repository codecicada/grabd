import { bytesToDataUrl } from "../src/core/data-url";
import { pngHeader } from "./png-header";

/** In-memory stand-in for the parts of `chrome.*` grabd uses. */

export interface FakeTab {
  id: number;
  windowId: number;
  url?: string;
  active: boolean;
}

export interface FakeDownload {
  url: string;
  filename?: string;
  saveAs?: boolean;
  conflictAction?: string;
}

export interface FakeSender {
  id?: string;
  tab?: { id: number; windowId: number; url?: string };
}

type MessageListener = (message: unknown, sender: FakeSender, sendResponse: (r?: unknown) => void) => unknown;
type CommandListener = (command: string) => unknown;

export interface FakeChrome {
  api: typeof chrome;
  tabs: FakeTab[];
  captures: { windowId: number; format?: string }[];
  downloads: FakeDownload[];
  badge: { text: string; color?: string };
  injections: { tabId: number; func: unknown; args?: unknown[] }[];
  /** Every badge text set, in order. */
  badgeHistory: string[];
  /** Makes `executeScript` with `func` return what `handler` returns for its `args`. */
  onInject(func: unknown, handler: (...args: unknown[]) => unknown): void;
  /** Makes every `tabs.captureVisibleTab` reject, as Chrome does on a page it protects. */
  refuseCaptures(): void;
  /** Makes every `scripting.executeScript` reject, as Chrome does in its PDF viewer. */
  refuseInjection(): void;
  /** Makes `captureVisibleTab` return a PNG header of this size instead of `FAKE<windowId>`. */
  captureSize?: { width: number; height: number };
  addTab(tab: Partial<FakeTab> & { url?: string }): FakeTab;
  /** Runs the `runtime.onMessage` listeners and waits for what they return. */
  sendMessage(message: unknown, sender?: FakeSender): Promise<void>;
  /** Runs the `commands.onCommand` listeners and waits for what they return. */
  pressCommand(command: string): Promise<void>;
}

/** The id `chrome.runtime.id` reports in tests. */
export const FAKE_EXTENSION_ID = "grabdfakeextensionid";

export function installFakeChrome(): FakeChrome {
  let nextId = 1;
  let refuse = false;
  let refuseInject = false;
  const injections: FakeChrome["injections"] = [];
  const tabs: FakeTab[] = [];
  const captures: FakeChrome["captures"] = [];
  const downloads: FakeDownload[] = [];
  const badge: FakeChrome["badge"] = { text: "" };
  const badgeHistory: string[] = [];
  const injectHandlers = new Map<unknown, (...args: unknown[]) => unknown>();
  const messageListeners: MessageListener[] = [];
  const commandListeners: CommandListener[] = [];

  const addTab: FakeChrome["addTab"] = (tab) => {
    const created: FakeTab = { id: nextId++, windowId: 1, active: false, ...tab };
    tabs.push(created);
    return created;
  };

  const api = {
    tabs: {
      query: async ({ active }: { active?: boolean; currentWindow?: boolean }) =>
        tabs.filter((tab) => active === undefined || tab.active === active).map((t) => ({ ...t })),
      get: async (tabId: number) => {
        const tab = tabs.find((t) => t.id === tabId);
        if (tab === undefined) throw new Error(`No tab with id: ${tabId}.`);
        return { ...tab };
      },
      captureVisibleTab: async (windowId: number, options?: { format?: string }) => {
        if (refuse) throw new Error("Cannot access contents of the page.");
        captures.push({ windowId, format: options?.format });
        if (fake.captureSize) {
          const { width, height } = fake.captureSize;
          return bytesToDataUrl(pngHeader(width, height), "image/png");
        }
        return `data:image/png;base64,FAKE${windowId}`;
      },
    },
    downloads: {
      download: async (options: FakeDownload) => {
        downloads.push({ ...options });
        return downloads.length;
      },
    },
    action: {
      setBadgeText: async ({ text }: { text: string }) => {
        badge.text = text;
        badgeHistory.push(text);
      },
      setBadgeBackgroundColor: async ({ color }: { color: string }) => {
        badge.color = color;
      },
    },
    scripting: {
      executeScript: async ({ target, func, args }: { target: { tabId: number }; func: unknown; args?: unknown[] }) => {
        if (refuseInject) throw new Error("Cannot access contents of the page.");
        injections.push(args === undefined ? { tabId: target.tabId, func } : { tabId: target.tabId, func, args });
        const handler = injectHandlers.get(func);
        return [{ frameId: 0, result: handler === undefined ? undefined : await handler(...(args ?? [])) }];
      },
    },
    runtime: {
      id: FAKE_EXTENSION_ID,
      onMessage: { addListener: (listener: MessageListener) => messageListeners.push(listener) },
    },
    commands: {
      onCommand: { addListener: (listener: CommandListener) => commandListeners.push(listener) },
    },
  } as unknown as typeof chrome;

  (globalThis as { chrome?: typeof chrome }).chrome = api;

  const fake: FakeChrome = {
    api,
    tabs,
    captures,
    downloads,
    badge,
    injections,
    badgeHistory,
    onInject: (func, handler) => {
      injectHandlers.set(func, handler);
    },
    addTab,
    refuseCaptures: () => {
      refuse = true;
    },
    refuseInjection: () => {
      refuseInject = true;
    },
    sendMessage: async (message, sender = { id: FAKE_EXTENSION_ID }) => {
      await Promise.all(messageListeners.map((listener) => listener(message, sender, () => {})));
    },
    pressCommand: async (command) => {
      await Promise.all(commandListeners.map((listener) => listener(command)));
    },
  };
  return fake;
}
