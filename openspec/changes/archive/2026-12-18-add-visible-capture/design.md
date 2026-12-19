# Design

Motivation: see proposal.md. Behaviour: see specs/page-capture/spec.md and specs/screenshot-saving/spec.md. Each decision below is a short ADR.

Seam: none — grabd has no code yet; this change creates the first modules.

## 1. Build with plain Vite, two entries

**Context.** An MV3 extension needs a background service worker, a popup page for the menu and a `manifest.json`. TypeScript must compile to what Chrome loads.

**Decision.** Vite builds `popup.html` at the repository root and `src/background.ts`, emitted as `background.js` (ES module). The modulepreload polyfill is off. `public/manifest.json` and `public/icons/` are copied to `dist/` unchanged. TypeScript `strict`, `@types/chrome`, Node 24 in `.nvmrc`, npm with a committed lockfile. The same setup as parkd.

**Consequences.** The manifest stays a hand-written file a reviewer can read. Needed by every scenario: nothing runs without a build.

**Alternatives.** `@crxjs/vite-plugin`: hot reload and a generated manifest, at the cost of a dependency between source and shipped code. Rejected, as in parkd.

## 2. Pure core, thin Chrome adapter

**Context.** Tests must run in Node without a browser.

**Decision.** `src/core/` holds pure functions: `fileName(url, date)` builds `grabd-<site>-<date>-<time>.png` (scenarios "Named after the site", "Page without a host name"), and `isCapturable(url)` refuses `chrome://`, `chrome-extension://`, `devtools://`, `view-source:`, `about:` and Chrome Web Store addresses (scenario "Menu on a Chrome page"). `src/chrome/` holds the only code that calls `chrome.*`. Vitest tests the core directly and the adapter against an in-memory fake of `chrome.tabs`, `chrome.downloads` and `chrome.action` in `test/fake-chrome.ts`.

**Consequences.** File naming and blocked-page rules are tested without Chrome. Pixel density, the real download folder and the shortcut are checked by hand on a loaded build.

**Alternatives.** End-to-end tests in a real Chrome: heavier CI, flaky with extensions. Deferred, as in parkd.

## 3. The background worker does every capture

**Context.** The menu and the shortcut both capture. The shortcut has no page of its own, so its capture must run in the service worker.

**Decision.** `src/chrome/capture.ts` exports `captureVisible(tab)`: check `isCapturable`, call `chrome.tabs.captureVisibleTab(tab.windowId, { format: "png" })`, then save (decision 4). The popup sends one `chrome.runtime` message, `{ type: "capture", mode: "visible" }`, and closes itself. `chrome.commands.onCommand` calls the same function for `capture-visible`. Opening the popup and pressing a command shortcut both grant `activeTab`, which is what `captureVisibleTab` and reading the tab's address need (scenarios "Capture the visible part from the menu", "Capture the visible part with the shortcut").

**Consequences.** One code path for both entry points; selection and entire page will add a mode to the same message. The popup closes before the capture, so the menu never appears in the screenshot.

**Alternatives.** Capture inside the popup: works for the menu, but the shortcut would need a second implementation.

## 4. Save the data URL with `chrome.downloads`

**Context.** `captureVisibleTab` returns a PNG data URL at device pixels. A service worker has no `URL.createObjectURL`.

**Decision.** `chrome.downloads.download({ url: dataUrl, filename, saveAs: false, conflictAction: "uniquify" })`. `saveAs: false` asks for no dialog; `uniquify` makes Chrome add a number when the name exists (scenario "Two captures in the same second"). The image is not decoded or resized, so the screen's pixel density is kept (scenario "High-density screen").

**Consequences.** Adds the `downloads` permission. No page opens and nothing leaves the device (requirement "Screenshots stay on the device").

**Alternatives.** A result tab with a save link: no extra permission, but an extra page and click for every screenshot. Rejected in explore.

## 5. Refusal: disabled entry in the menu, badge for the shortcut

**Context.** Chrome refuses captures of its own pages and of the Web Store; the user must see why nothing was saved.

**Decision.** The popup reads the active tab's address on open and, when `isCapturable` is false, disables "Visible part" and shows one line: "Chrome does not allow screenshots of this page." From the shortcut, a refused tab, or any rejected `captureVisibleTab` call, sets the badge text "!" with a red background, cleared after 3 seconds (scenario "Shortcut on a blocked page").

**Consequences.** No `notifications` permission. The rejection fallback covers blocked pages the address list does not know.

**Alternatives.** A system notification: needs the `notifications` permission for one message.

## 6. Shortcut as a manifest command

**Context.** Each mode gets its own key (spec "Keyboard shortcut per mode").

**Decision.** `manifest.json` declares the command `capture-visible` with `suggested_key.default` `Alt+Shift+V`. Before merge, check it against Chrome's own shortcuts on Linux and Windows; if it clashes, pick another Alt+Shift letter and update the specs.

**Consequences.** Users change the key at `chrome://extensions/shortcuts` (scenario "User changes the shortcut"). A key already held by another extension is left unassigned by Chrome.

**Alternatives.** One key that opens the menu: two steps per screenshot. Rejected in explore.

## 7. Popup in plain TypeScript DOM, original icon

**Context.** One small menu; a new extension needs icons.

**Decision.** `src/popup/` renders the menu with DOM calls and `textContent`, minimal CSS with `prefers-color-scheme`. Icons: an original SVG, four corner marks around an empty square, in `assets/icon.svg`, exported once to `public/icons/16.png`, `48.png`, `128.png`.

**Consequences.** No UI framework. The SVG source stays in the repository for later edits.

**Alternatives.** Preact or React: a runtime dependency for one menu.

## 8. CI on every pull request

**Context.** The `main` ruleset requires the `ci` check, and the change flow needs a verified green check before archive.

**Decision.** One workflow, `ci`, runs `npm ci`, `npm run typecheck`, `npm test`, `npm run build` on pull requests and on pushes to `main`.

**Consequences.** Store packaging is not part of this change.

**Alternatives.** Separate jobs per step: not needed yet.

## Risks / Trade-offs

- [Chrome's "Ask where to save each file" setting may still show a dialog despite `saveAs: false`] → Check by hand with the setting on; if it prompts, record it in the README as Chrome behaviour.
- [`Alt+Shift+V` may clash with a Chrome or OS shortcut] → Decision 6 check before merge.
- [The blocked-address list misses a page] → Decision 5: any rejected capture also shows the badge.
