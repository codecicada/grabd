# Design

Motivation: see proposal.md. Behaviour: see specs/clipboard-copy/spec.md and specs/screenshot-saving/spec.md. Each decision below is a short ADR.

Seam: `src/chrome/capture.ts` — every mode already ends in `savePng`; a new `deliverPng` beside it copies or saves, and the three modes call it.

## 1. The optional permission is the switch

**Context.** `clipboardWrite` shows a warning. Added as a required permission, it would disable grabd for every user at the update until they accept. A remembered setting would need the `storage` permission, and `PRIVACY.md` says grabd stores nothing.

**Decision.** `clipboardWrite` goes in `optional_permissions`. The popup calls `permissions.request` and `permissions.remove` from the switch's click; popup and worker read the state with `permissions.contains`. A small new module, `src/chrome/copying.ts`, holds these calls for both. Needed by "Off by default", "Turn copying on", "Permission declined" and "Turn copying off".

**Consequences.** Popup and worker cannot disagree. If Chrome closes the menu to ask its question, the answer still counts and the next menu shows it. After the first acceptance Chrome usually grants it again without asking.

**Alternatives.** `chrome.storage`: one more permission, and two states that can disagree. IndexedDB: no permission, but it stores something. Rejected.

## 2. The worker writes to the clipboard, so Chrome 157

**Context.** Captures end in the service worker. From Chrome 157 it can call `navigator.clipboard.write`; before, that object does not exist there. Tried on 2026-12-21 in headless Chrome 159: the worker copied PNGs without a user gesture, up to 8192 by 32,767 pixels (5.9 s). In Chrome 151, `navigator.clipboard` was undefined in the worker. Without the permission, Chrome 159 refused with `NotAllowedError`.

**Decision.** `minimum_chrome_version` goes from 121 to 157, and the worker writes a `ClipboardItem` of type `image/png`. Needed by "Copy the entire page with the shortcut" and "Older Chrome".

**Consequences.** One behaviour to test. Users on an older Chrome keep 0.1.0 until they update Chrome.

**Alternatives.** Keep 121 and hide the switch below 157: a second behaviour for a shrinking group. An offscreen document: one more permission and a page to maintain. Writing from the captured page: fails on pages without a secure context. Rejected.

## 3. Copy, else save

**Context.** The clipboard holds one image, and a write can fail. An entire-page capture takes many seconds; losing it is worse than finding it in Downloads.

**Decision.** `deliverPng(dataUrl, url, now)` returns `"copied"` or `"saved"`: it copies when the permission is held, and falls back to `savePng` when it is not or when the write throws. A capture in several parts calls `savePng` directly. Needed by "Page in parts" and "Copy refused".

**Consequences.** After a failed copy the usual download appears and no "✓" does.

**Alternatives.** Show "!" and drop the capture: rejected, it loses the user's work.

## 4. "✓" beside "!"

**Context.** A copy leaves no trace on screen. `badge.ts` already shows "!" for three seconds.

**Decision.** `flagCopied` shares that code with another text and colour. The worker calls it after the capture returns, because an entire-page capture clears its progress count from the badge when it ends. Needed by "Badge after a copy" and "No badge after a save".

**Consequences.** No notification permission.

**Alternatives.** `chrome.notifications`: a new permission for one word. Rejected.
