# Tasks

## 1. Version and changelog

- [ ] 1.1 In `test/release.ts`, add `undatedReleases(changelog)`, and in `test/release.test.ts` test it with fixtures for each scenario and once on the real `CHANGELOG.md`.
  - tdd: yes — new behaviour; the real file still has `## [0.1.0] - Unreleased`
  - Acceptance: "Dated releases", "Undated release" and "Work not yet released" pass on fixtures; the real-file test fails, naming 0.1.0, until 1.2.
- [ ] 1.2 Date 0.1.0 `2026-12-20`; turn `## Unreleased` into `## [0.2.0] - <the merge day>`; set 0.2.0 with `npm version 0.2.0 --no-git-tag-version` and in `public/manifest.json`.
  - tdd: no — data, held by 1.1 and the existing version test
  - Acceptance: `npm test` passes; `package.json`, `package-lock.json` and the manifest say 0.2.0.
- [ ] 1.3 In `store/README.md`, add to the upload steps: tag the merge commit `v<version>`, signed, and publish a GitHub release with the zip sent to the store; paste the French listing too.
  - tdd: no — documentation
  - Acceptance: the steps name the tag, the GitHub release and the French listing.

## 2. Verify

- [ ] 2.1 `npm run typecheck`, `npm test` and `npm run package` pass; `grabd-0.2.0.zip` holds the build only, and two runs give the same bytes.
  - tdd: no — the checks themselves
  - Acceptance: all three exit 0; `unzip -l` shows `manifest.json` at the root and both `_locales`; two `sha256sum` match.
- [ ] 2.2 In headless Chrome, compare `chrome.management.getPermissionWarningsByManifest` for the 0.1.0 manifest at tag `v0.1.0` and for the 0.2.0 one in the zip.
  - tdd: no — a check against Chrome
  - Acceptance: both give the same warnings.
- [ ] 2.3 By hand, the operator unzips `grabd-0.2.0.zip`, loads it unpacked in Chrome on Linux, and tries each mode, the copy switch, a clicked element, the size label and the arrow keys.
  - tdd: no — needs a real browser
  - Acceptance: each works; Windows is recorded as not tried.
- [ ] 2.4 Every CI check is green on the pull request.
  - tdd: no — the CI run is the check
  - Acceptance: each check by name passes on the head commit.

## After the merge

Not tasks of this change; each on the operator's word: the signed tag `v0.2.0` and a GitHub release with the zip, the upload to the Chrome Web Store, and, once approved, the `/grabd` page in `codecicada/codecicada`.
