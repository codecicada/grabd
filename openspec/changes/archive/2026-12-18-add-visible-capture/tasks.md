# Tasks

## 1. Scaffold

- [x] 1.1 Add `.nvmrc` (Node 24) and `package.json` (`private`, `license: MIT`, `type: module`) with scripts `dev`, `build`, `typecheck`, `test`; devDependencies `typescript`, `vite`, `vitest`, `@types/chrome`, `@types/node`, `jsdom` at parkd's versions. Verify: `npm install` succeeds and writes `package-lock.json`. Acceptance: no runtime `dependencies` key.
  - tdd: no — configuration, no behaviour to test.
- [x] 1.2 Add `tsconfig.json` (`strict`, `noUncheckedIndexedAccess`, bundler resolution, `types: ["chrome", "vite/client"]`, includes `src` and `test`) and `tsconfig.node.json` for `vite.config.ts`. Verify: `npm run typecheck` exits 0 with a placeholder `src/background.ts`.
  - tdd: no — configuration.
- [x] 1.3 Add `vite.config.ts` with inputs `popup.html` and `src/background.ts`, `background.js` at the `dist/` root, no modulepreload polyfill, Vitest including `src/**/*.test.ts` and `test/**/*.test.ts`. Verify: `npm run build` emits `dist/background.js` and `dist/popup.html`.
  - tdd: no — build configuration, checked by the build output.
- [x] 1.4 Add `public/manifest.json`: MV3, name `grabd`, version `0.1.0`, `minimum_chrome_version` `116`, module service worker `background.js`, `action.default_popup` `popup.html`, permissions `activeTab` and `downloads` only, command `capture-visible` with `suggested_key.default` `Alt+Shift+V`. Verify: `dist/manifest.json` exists after build. Acceptance: no `host_permissions` key, no other permission.
  - tdd: no — static manifest, checked on load in task 6.1.
- [x] 1.5 Draw `assets/icon.svg` (original: four corner marks around an empty square) and export `public/icons/16.png`, `48.png`, `128.png`; reference them in the manifest under `icons` and `action.default_icon`. Verify: Load unpacked `dist/` shows the grabd icon with no manifest error.
  - tdd: no — artwork.
  - checked 2026-12-18 by the operator: Load unpacked shows the grabd card and icon, no error.

## 2. Core (`src/core/`)

- [x] 2.1 Implement `fileName(url: string, date: Date): string` in `src/core/file-name.ts`: `grabd-<host>-<YYYY>-<MM>-<DD>-<HHMMSS>.png` in local time, `page` when the URL has no host name. Verify: `src/core/file-name.test.ts` covers "Named after the site" (`https://cloud.espritrebelle.com/index.php/apps/files` at 2026-12-18 18:30:12 → `grabd-cloud.espritrebelle.com-2026-12-18-183012.png`), zero-padding of single-digit months and hours, and "Page without a host name" (`file:///home/a.html` → `page`). Acceptance: matches spec "File name gives site, date and time".
  - tdd: yes — pure function with exact expected strings.
  - red: `npx vitest run src/core/file-name.test.ts` → `AssertionError: expected '' to be 'grabd-cloud.espritrebelle.com-2026-12…'`
- [x] 2.2 Implement `isCapturable(url: string | undefined): boolean` in `src/core/capturable.ts`: false for `undefined`, `chrome://`, `chrome-extension://`, `devtools://`, `view-source:`, `about:`, `https://chromewebstore.google.com/` and `https://chrome.google.com/webstore`; true for other `http`, `https` and `file` URLs. Verify: `src/core/capturable.test.ts` has one case per prefix plus an ordinary `https` page. Acceptance: matches spec "Menu on a Chrome page".
  - tdd: yes — pure predicate.
  - red: `npx vitest run src/core/capturable.test.ts` → `AssertionError: expected true to be false`

## 3. Chrome adapter (`src/chrome/`, `test/`)

- [x] 3.1 Add an in-memory fake of `chrome.tabs.captureVisibleTab`, `chrome.tabs.query`, `chrome.downloads.download` and `chrome.action.setBadgeText`/`setBadgeBackgroundColor` in `test/fake-chrome.ts`, able to make `captureVisibleTab` reject. Verify: `test/fake-chrome.test.ts` smoke test records a capture, a download and a badge.
  - tdd: no — test support code, checked by its own smoke test.
- [x] 3.2 Implement `captureVisible(tab, now)` in `src/chrome/capture.ts`: refuse when `isCapturable` is false; otherwise `captureVisibleTab(tab.windowId, { format: "png" })`, then `downloads.download({ url, filename: fileName(tab.url, now), saveAs: false, conflictAction: "uniquify" })`. Return `"saved"` or `"refused"`. Verify: `src/chrome/capture.test.ts` covers an ordinary page (one capture, one download with the expected name and options), a `chrome://` page (no capture, no download), and a rejected `captureVisibleTab` (no download, `"refused"`). Acceptance: matches "Save as PNG in Downloads" and "Two captures in the same second" (`conflictAction: "uniquify"`).
  - tdd: yes — behaviour is observable through the fake.
  - red: `npx vitest run src/chrome/capture.test.ts` → `AssertionError: expected [] to deeply equal [ { windowId: 3, format: 'png' } ]`
- [x] 3.3 Implement `flagRefused()` in `src/chrome/badge.ts`: badge "!" on a red background, cleared after 3 seconds. Verify: test with fake timers asserts the badge is set, then empty after 3 s. Acceptance: matches "Shortcut on a blocked page".
  - tdd: yes — timing and badge calls are checkable with fake timers.
  - red: `npx vitest run src/chrome/badge.test.ts` → `AssertionError: expected { text: '' } to deeply equal { text: '!', color: '#dc2626' }`
- [x] 3.4 Wire `src/background.ts`: `chrome.runtime.onMessage` handles `{ type: "capture", mode: "visible" }` from the popup; `chrome.commands.onCommand` handles `capture-visible`. Both query the active tab, call `captureVisible`, and the command path calls `flagRefused` on `"refused"`. Verify: `src/background.test.ts` dispatches both events through the fake and asserts one download each; a refused command sets the badge.
  - tdd: yes — event routing is checkable through the fake.
  - red: `npx vitest run src/background.test.ts` → `AssertionError: expected [] to have a length of 1 but got +0`
  - note: a capture Chrome refuses from the menu also sets the badge (design decision 5), so a blocked page the address list misses is still reported.

## 4. Popup menu (`popup.html`, `src/popup/`)

- [x] 4.1 Add `popup.html` and `src/popup/popup.css` (light and dark via `prefers-color-scheme`). Verify: the popup opens from the built extension with no console error.
  - tdd: no — markup and style, checked by hand.
  - checked 2026-12-18 by the operator: the menu opens with no error, in the browser's theme.
- [x] 4.2 Implement `renderMenu(root, capturable)` in `src/popup/render.ts`: one button "Visible part"; when not capturable, the button is disabled and a line reads "Chrome does not allow screenshots of this page." Uses `textContent` only. Verify: `src/popup/render.test.ts` (jsdom) asserts one entry and no other mode, and the disabled state with the reason. Acceptance: matches "Menu lists only the modes that exist" and "Menu on a Chrome page".
  - tdd: yes — DOM output is checkable in jsdom.
  - red: `npx vitest run src/popup/render.test.ts` → `AssertionError: expected [] to deeply equal [ 'Visible part' ]`
- [x] 4.3 Implement `src/popup/popup.ts`: query the active tab, render, and on click send `{ type: "capture", mode: "visible" }` then `window.close()`. Verify: manual on a loaded build — choosing "Visible part" saves a PNG and the menu is not in the image.
  - tdd: no — glue between Chrome and the tested renderer, checked by hand.
  - checked 2026-12-18 by the operator: "Visible part" saves the PNG, and the menu is not in the image.

## 5. CI and docs

- [x] 5.1 Add `.github/workflows/ci.yml` (job `ci`) running `npm ci`, `npm run typecheck`, `npm test`, `npm run build` on `pull_request` and on `push` to `main`, Node from `.nvmrc`. Verify: the workflow runs green on the pull request. Acceptance: the check is named `ci`, which the `main` ruleset requires.
  - tdd: no — CI configuration, checked by its run.
  - checked 2026-12-18: `ci` read `success` on pull request #1 at `755bd3c` (openspec-wait-ci verdict green, merge state `CLEAN`).
- [x] 5.2 Update `README.md`: "Build and load locally" (`npm ci`, `npm run build`, Load unpacked `dist/`), the shortcut, and a permissions table for `activeTab` and `downloads` with reasons. Verify: the steps work from a fresh clone.
  - tdd: no — documentation.
  - checked: a fresh clone of the branch ran `npm ci`, `npm run typecheck`, `npm test` (29 passed) and `npm run build`, giving `dist/`. Load unpacked is checked in 6.1.

## 6. Integration check

- [x] 6.1 Manual pass on a loaded build against every scenario in `specs/page-capture/spec.md` and `specs/screenshot-saving/spec.md`: menu capture, Alt+Shift+V, changed shortcut, `chrome://` page in the menu and from the shortcut, PNG width on a high-density screen or at 200% display scaling, file name, two captures in one second. Verify: each scenario observed; results noted in the pull request.
  - tdd: no — manual integration in a real Chrome.
  - checked 2026-12-18 by the operator on Linux: every scenario passed — menu capture, Alt+Shift+V, a changed shortcut, `chrome://settings` and the Web Store in the menu and from the shortcut, PNG width at device pixel ratio 1 and 2 (`--force-device-scale-factor=2`), two captures in one second.
- [x] 6.2 Check Alt+Shift+V against Chrome's own shortcuts on Linux and Windows (design decision 6), and the "Ask where to save each file" setting with `saveAs: false` (design risks). Verify: findings noted in the pull request; a clash changes the key in the specs and manifest before merge.
  - tdd: no — environment check.
  - partial, 2026-12-18: Chrome's Windows & Linux shortcut list (support.google.com/chrome/answer/157179) has Alt+Shift with T, I, A and N only, so no Chrome shortcut uses Alt+Shift+V, S or F. Operator, 2026-12-18: no clash on the Linux desktop; with "Ask where to save each file" on, the capture behaved as specified. Windows: not tested, no Windows machine available.
- [x] 6.3 Confirm no network use: the service worker's and the popup's DevTools Network panels show no request during a capture. Verify: empty request log noted in the pull request. Acceptance: matches "Screenshots stay on the device".
  - tdd: no — observed in DevTools.
  - checked 2026-12-18 by the operator: the service worker's and the popup's Network panels showed only grabd's own `chrome-extension://` files during captures.

## Workflow follow-up

- Open the pull request, verify `ci` green on its head, archive the change, verify the apply, merge on explicit request.
