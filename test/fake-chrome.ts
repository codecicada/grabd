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

type MessageListener = (message: unknown, sender: unknown, sendResponse: (r?: unknown) => void) => unknown;
type CommandListener = (command: string) => unknown;

export interface FakeChrome {
  api: typeof chrome;
  tabs: FakeTab[];
  captures: { windowId: number; format?: string }[];
  downloads: FakeDownload[];
  badge: { text: string; color?: string };
  /** Makes every `tabs.captureVisibleTab` reject, as Chrome does on a page it protects. */
  refuseCaptures(): void;
  addTab(tab: Partial<FakeTab> & { url?: string }): FakeTab;
  /** Runs the `runtime.onMessage` listeners and waits for what they return. */
  sendMessage(message: unknown): Promise<void>;
  /** Runs the `commands.onCommand` listeners and waits for what they return. */
  pressCommand(command: string): Promise<void>;
}

export function installFakeChrome(): FakeChrome {
  let nextId = 1;
  let refuse = false;
  const tabs: FakeTab[] = [];
  const captures: FakeChrome["captures"] = [];
  const downloads: FakeDownload[] = [];
  const badge: FakeChrome["badge"] = { text: "" };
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
      captureVisibleTab: async (windowId: number, options?: { format?: string }) => {
        if (refuse) throw new Error("Cannot access contents of the page.");
        captures.push({ windowId, format: options?.format });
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
      },
      setBadgeBackgroundColor: async ({ color }: { color: string }) => {
        badge.color = color;
      },
    },
    runtime: {
      onMessage: { addListener: (listener: MessageListener) => messageListeners.push(listener) },
    },
    commands: {
      onCommand: { addListener: (listener: CommandListener) => commandListeners.push(listener) },
    },
  } as unknown as typeof chrome;

  (globalThis as { chrome?: typeof chrome }).chrome = api;

  return {
    api,
    tabs,
    captures,
    downloads,
    badge,
    addTab,
    refuseCaptures: () => {
      refuse = true;
    },
    sendMessage: async (message) => {
      await Promise.all(messageListeners.map((listener) => listener(message, {}, () => {})));
    },
    pressCommand: async (command) => {
      await Promise.all(commandListeners.map((listener) => listener(command)));
    },
  };
}
