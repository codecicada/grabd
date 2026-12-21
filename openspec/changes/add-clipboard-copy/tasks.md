# Tasks

## 1. Manifest

- [ ] 1.1 In `public/manifest.json`, set `minimum_chrome_version` to `157` and add `"optional_permissions": ["clipboardWrite"]`; cover both in `test/release.test.ts`, and that `permissions` is still `activeTab`, `downloads`, `scripting`.
  - tdd: yes — the manifest is what "Off by default" and "Older Chrome" rest on
  - Acceptance: `npm test -- test/release.test.ts` passes.

## 2. Copy or save

- [ ] 2.1 In `test/fake-chrome.ts`, add `permissions` (`contains`, `request`, `remove`), a fake clipboard that records what is written, and ways to decline the request and refuse the write; cover them in `test/fake-chrome.test.ts`.
  - tdd: no — test support
  - Acceptance: `npm test -- test/fake-chrome.test.ts` passes.
- [ ] 2.2 In `src/chrome/capture.ts`, add `deliverPng`: copy when the permission is held, else `savePng`, also when the write throws. `captureVisible` calls it and returns `"copied"`, `"saved"` or `"refused"`. Tests in `src/chrome/capture.test.ts`.
  - tdd: yes — new behaviour
  - Acceptance: "Copy the visible part" and "Copy refused" pass, and the existing save tests pass unchanged.
- [ ] 2.3 In `src/chrome/selection.ts`, `finishSelection` calls `deliverPng`. Tests in `src/chrome/selection.test.ts`.
  - tdd: yes — new behaviour
  - Acceptance: "Copy a selection" passes.
- [ ] 2.4 In `src/chrome/full-page.ts`, one part calls `deliverPng` and several parts call `savePng`. Tests in `src/chrome/full-page.test.ts`.
  - tdd: yes — new behaviour
  - Acceptance: "Copy the entire page with the shortcut" and "Page in parts" pass.

## 3. Confirmation

- [ ] 3.1 In `src/chrome/badge.ts`, share the timed badge between `flagRefused` and a new `flagCopied` (green "✓"); `src/background.ts` calls `flagCopied` when a capture returns `"copied"`. Tests in `src/chrome/badge.test.ts` and `src/background.test.ts`.
  - tdd: yes — new behaviour
  - Acceptance: "Badge after a copy" passes for the three modes, "No badge after a save" passes, and the "!" tests pass unchanged.

## 4. Menu

- [ ] 4.1 In `src/popup/render.ts`, draw a labelled "Copy instead of save" checkbox under the modes, given its state and a callback, enabled on pages Chrome blocks too. Style it in `src/popup/popup.css` for light and dark. Tests in `src/popup/render.test.ts`.
  - tdd: yes — new behaviour
  - Acceptance: it reflects the state given, reports a change, and the three modes keep their order.
- [ ] 4.2 In `src/popup/popup.ts`, read the state with `permissions.contains`, and request or remove the permission on change; the checkbox then shows whether grabd holds it. Tests in `src/popup/popup.test.ts`.
  - tdd: yes — new behaviour
  - Acceptance: "Off by default", "Turn copying on", "Permission declined" and "Turn copying off" pass.

## 5. Text

- [ ] 5.1 `README.md`: the switch, the optional permission and Chrome 157. `AGENTS.md` and `CONTRIBUTING.md`: a screenshot goes to a file, or to the clipboard when the user turned that on, and nowhere else; `CONTRIBUTING.md` also names the optional permission. `SECURITY.md`: the same sentence. `CHANGELOG.md`: an Unreleased entry.
  - tdd: no — documentation
  - Acceptance: `git grep -n "Chrome 121" -- ':!openspec/changes/archive'` prints nothing, and each file above names the clipboard.
- [ ] 5.2 `PRIVACY.md` and `store/listing.md`: the same facts, marked as from 0.2.0, with a justification for `clipboardWrite`.
  - tdd: no — documentation
  - Acceptance: both name `clipboardWrite`, and `PRIVACY.md` still says grabd stores nothing.

## 6. Verify

- [ ] 6.1 `npm run typecheck`, `npm test` and `npm run package` pass.
  - tdd: no — the checks themselves
  - Acceptance: all three exit 0.
- [ ] 6.2 By hand, in Chrome on Linux with `dist/` loaded unpacked: turn the switch on, answer Chrome's question, copy in each mode from the menu and by shortcut, and paste each into another application. Turn it off and check that a file is saved. Record what the menu does while Chrome asks.
  - tdd: no — needs a real desktop clipboard
  - Acceptance: every paste shows the capture, "✓" appears each time, and no file is saved while the switch is on.
- [ ] 6.3 Every CI check is green on the pull request.
  - tdd: no — the CI run is the check
  - Acceptance: each check by name passes on the head commit.
