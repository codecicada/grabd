# Tasks

## 1. Manifest

- [x] 1.1 In `public/manifest.json`, set `minimum_chrome_version` to `157` and add `"optional_permissions": ["clipboardWrite"]`; cover both in `test/release.test.ts`, and that `permissions` is still `activeTab`, `downloads`, `scripting`.
  - tdd: yes — the manifest is what "Off by default" and "Older Chrome" rest on
  - red: `npm test` → `× keeps copying optional, so an update asks for no new permission` and `× needs Chrome 157, the first whose workers can write to the clipboard`
  - Acceptance: `npm test -- test/release.test.ts` passes.

## 2. Copy or save

- [x] 2.1 In `test/fake-chrome.ts`, add `permissions` (`contains`, `request`, `remove`), a fake clipboard that records what is written, and ways to decline the request and refuse the write; cover them in `test/fake-chrome.test.ts`.
  - tdd: no — test support
  - Acceptance: `npm test -- test/fake-chrome.test.ts` passes.
- [x] 2.2 In `src/chrome/capture.ts`, add `deliverPng`: copy when the permission is held, else `savePng`, also when the write throws. `captureVisible` calls it and returns `"copied"`, `"saved"` or `"refused"`. Tests in `src/chrome/capture.test.ts`.
  - tdd: yes — new behaviour
  - red: `npm test` → `× copies the PNG Chrome captured and saves no file`: `expected 'saved' to be 'copied'`
  - Acceptance: "Copy the visible part" and "Copy refused" pass, and the existing save tests pass unchanged.
- [x] 2.3 In `src/chrome/selection.ts`, `finishSelection` calls `deliverPng`. Tests in `src/chrome/selection.test.ts`.
  - tdd: yes — new behaviour
  - red: `npm test` → `× copies the selected area and saves no file when copying is on`: `expected 'saved' to be 'copied'`
  - Acceptance: "Copy a selection" passes.
- [x] 2.4 In `src/chrome/full-page.ts`, one part calls `deliverPng` and several parts call `savePng`. Tests in `src/chrome/full-page.test.ts`.
  - tdd: yes — new behaviour
  - red: `npm test` → `× copies the whole page and saves no file when copying is on`: `expected 'saved' to be 'copied'`
  - Acceptance: "Copy the entire page with the shortcut" and "Page in parts" pass.

## 3. Confirmation

- [x] 3.1 In `src/chrome/badge.ts`, share the timed badge between `flagRefused` and a new `flagCopied` (green "✓"); `src/background.ts` calls `flagCopied` when a capture returns `"copied"`. Tests in `src/chrome/badge.test.ts` and `src/background.test.ts`.
  - tdd: yes — new behaviour
  - red: `npm test` → `TypeError: flagCopied is not a function`, and `× shows the ✓ badge after …` for the three modes
  - Acceptance: "Badge after a copy" passes for the three modes, "No badge after a save" passes, and the "!" tests pass unchanged.

## 4. Menu

- [x] 4.1 In `src/popup/render.ts`, draw a labelled "Copy instead of save" checkbox under the modes, given its state and a callback, enabled on pages Chrome blocks too. Style it in `src/popup/popup.css` for light and dark. Tests in `src/popup/render.test.ts`.
  - tdd: yes — new behaviour
  - red: `npm test` → `× shows the copy switch under the modes, in the state given, on a blocked page too`
  - Acceptance: it reflects the state given, reports a change, and the three modes keep their order.
- [x] 4.2 In `src/chrome/copying.ts`, read the state with `permissions.contains`, and request or remove the permission; `src/popup/popup.ts` passes both to the menu; the checkbox then shows whether grabd holds it. Tests in `src/popup/popup.test.ts`.
  - tdd: yes — new behaviour
  - red: `npm test` → `Error: no copy switch in the menu`, in the four `copy switch` tests
  - Acceptance: "Off by default", "Turn copying on", "Permission declined" and "Turn copying off" pass.

## 5. Text

- [x] 5.1 `README.md`: the switch, the optional permission and Chrome 157. `AGENTS.md` and `CONTRIBUTING.md`: a screenshot goes to a file, or to the clipboard when the user turned that on, and nowhere else; `CONTRIBUTING.md` also names the optional permission. `SECURITY.md`: the same sentence. `CHANGELOG.md`: an Unreleased entry.
  - tdd: no — documentation
  - Acceptance: `git grep -n "Chrome 121" -- ':!openspec/changes/archive'` prints nothing, and each file above names the clipboard.
- [x] 5.2 `PRIVACY.md` and `store/listing.md`: the same facts, marked as from 0.2.0, with a justification for `clipboardWrite`.
  - tdd: no — documentation
  - Acceptance: both name `clipboardWrite`, and `PRIVACY.md` still says grabd stores nothing.
- [x] 5.3 `scripts/store-screenshots.ts`: give its stand-in `chrome` the `permissions` the menu now reads, and regenerate `store/screenshots/menu.png` with the switch in it.
  - tdd: no — a store image
  - Acceptance: `npm run screenshots` writes both images, `menu.png` shows the switch, and `selection.png` is unchanged.

## 6. Verify

- [x] 6.1 `npm run typecheck`, `npm test` and `npm run package` pass.
  - tdd: no — the checks themselves
  - Acceptance: all three exit 0. The build was also run in headless Chrome 159: with copying on, the three modes were pasted back at the right size with no file saved, and a 40,000-pixel page gave two files and left the clipboard alone; with it off, every capture was saved and no "✓" showed.
- [x] 6.2 By hand, in Chrome on Linux with `dist/` loaded unpacked: turn the switch on, answer Chrome's question, copy in each mode from the menu and by shortcut, and paste each into another application. Turn it off and check that a file is saved. Record what the menu does while Chrome asks.
  - tdd: no — needs a real desktop clipboard
  - Acceptance: every paste shows the capture, "✓" appears each time, and no file is saved while the switch is on.
  - Result, 2026-12-21, Chrome on Linux: turning the switch on made Chrome ask "It could: Modify data you copy and paste", with the menu no longer in view. After Allow, the visible part, a selection and an entire page were pasted into another application, each showing the capture. The tester reported that it works, without separate notes for the shortcuts or for turning the switch off; those rest on the automated tests and the headless run in 6.1.
- [x] 6.3 Every CI check is green on the pull request.
  - tdd: no — the CI run is the check
  - Acceptance: each check by name passes on the head commit.
  - Result: `ci` passed on `90dd614`, pull request 10.
