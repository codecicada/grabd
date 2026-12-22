# Tasks

## 1. Version and changelog

- [x] 1.1 In `test/release.ts`, add `undatedReleases(changelog)`, and in `test/release.test.ts` test it with fixtures for each scenario and once on the real `CHANGELOG.md`.
  - tdd: yes — new behaviour; the real file still has `## [0.1.0] - Unreleased`
  - Acceptance: "Dated releases", "Undated release" and "Work not yet released" pass on fixtures; the real-file test fails, naming 0.1.0, until 1.2.
  - red: `npx vitest run test/release.test.ts` against a stub → `× names a release left undated, or with something else than a date`: `expected [] to deeply equal [ '0.3.0', '0.2.0', '0.1.0' ]`; with the function written → `× are each dated in the changelog`: `expected [ '0.1.0' ] to deeply equal []`
- [x] 1.2 Date 0.1.0 `2026-12-20`; turn `## Unreleased` into `## [0.2.0] - <the merge day>`; set 0.2.0 with `npm version 0.2.0 --no-git-tag-version` and in `public/manifest.json`.
  - tdd: no — data, held by 1.1 and the existing version test
  - Acceptance: `npm test` passes; `package.json`, `package-lock.json` and the manifest say 0.2.0.
  - Result: `## [0.2.0] - 2026-12-21` and `## [0.1.0] - 2026-12-20`; the three files say 0.2.0 and the tests pass. If the merge falls on another day, the 0.2.0 date moves with it.
- [x] 1.3 In `store/README.md`, add to the upload steps: tag the merge commit `v<version>`, signed, and publish a GitHub release with the zip sent to the store; paste the French listing too.
  - tdd: no — documentation
  - Acceptance: the steps name the tag, the GitHub release and the French listing.
  - Result: steps 5 and 6 tag the release commit and publish `grabd <version>` with the same zip; step 3 names the French listing; step 1 says the date is the merge day.

## 2. Verify

- [x] 2.1 `npm run typecheck`, `npm test` and `npm run package` pass; `grabd-0.2.0.zip` holds the build only, and two runs give the same bytes.
  - tdd: no — the checks themselves
  - Acceptance: all three exit 0; `unzip -l` shows `manifest.json` at the root and both `_locales`; two `sha256sum` match.
  - Result: all three exit 0, 187 tests. `grabd-0.2.0.zip`: 11 files, `manifest.json`, `background.js` and `popup.html` at the root, both `_locales`, no map or dotfile; `unzip -t` finds no error; two runs give `5b3d2abf386206f6…`; `git status` does not list it. Its manifest says 0.2.0, permissions `activeTab`, `downloads`, `scripting`, optional `clipboardWrite`, no host permissions.
- [x] 2.2 In headless Chrome, compare `chrome.management.getPermissionWarningsByManifest` for the 0.1.0 manifest at tag `v0.1.0` and for the 0.2.0 one in the zip.
  - tdd: no — a check against Chrome
  - Acceptance: both give the same warnings.
  - Result (2026-12-21): headless Chrome 159 gives `["Manage your downloads"]` for both. As a check of the check, the 0.2.0 manifest with `clipboardWrite` made required gives `["Modify data you copy and paste", "Manage your downloads"]`.
- [x] 2.3 By hand, the operator unzips `grabd-0.2.0.zip`, loads it unpacked in Chrome on Linux, and tries each mode, the copy switch, a clicked element, the size label and the arrow keys.
  - tdd: no — needs a real browser
  - Acceptance: each works; Windows is recorded as not tried.
  - Result (2026-12-21): the operator loaded `/tmp/grabd-0.2.0`, unzipped from the `grabd-0.2.0.zip` above, in Chrome on Linux and reported that it works; their captures of a site's projects page, a full page, a part and an element, came out right. Windows was not tried.
- [x] 2.4 Every CI check is green on the pull request.
  - tdd: no — the CI run is the check
  - Acceptance: each check by name passes on the head commit.
  - Result: run 50940608034 on `753db10` (pull request #15): `ci`, the one required check, `success`; merge state `CLEAN`.

## After the merge

Not tasks of this change; each on the operator's word: the signed tag `v0.2.0` and a GitHub release with the zip, the upload to the Chrome Web Store, and, once approved, the `/grabd` page in `codecicada/codecicada`.
