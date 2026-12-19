# Tasks

## 1. Package script (`scripts/package.ts`, `package.json`, CI)

- [ ] 1.1 Write `scripts/package.ts` from parkd's: walk `dist/`, sort paths, fail on `.map` files or dotfiles, write `grabd-<version>.zip` with `crc32` and `deflateRawSync` from `node:zlib`, fixed timestamps. Add `"package": "npm run build && node scripts/package.ts"` to `package.json`. Verify: `npm run package`, then `unzip -l grabd-0.1.0.zip`.
  - tdd: no — a build script, checked by its output in 1.2.
  - Accept: the zip's root holds `manifest.json`, `background.js` and `popup.html`; every entry comes from `dist/`; none ends in `.map` or `.ts` or starts with a dot.
- [ ] 1.2 Check determinism and git hygiene. Verify: two runs, `sha256sum`, `git status --porcelain`, `unzip -t`.
  - tdd: no — observed on the built zip.
  - Accept: both runs give the same `sha256sum`; `git status --porcelain` does not list the zip; `unzip -t` reports no errors.
- [ ] 1.3 Replace `npm run build` with `npm run package` in `.github/workflows/ci.yml`. Verify: CI on the pull request.
  - tdd: no — the CI run is the check.
  - Accept: the workflow names `npm run package`; `ci` is green.
- [ ] 1.4 Add a "Package for the store" line to the README's build section. Verify: read the README.
  - tdd: no — documentation.
  - Accept: the README shows `npm run package` and the zip name.

## 2. Version check (`test/release.ts`, `test/release.test.ts`, `CHANGELOG.md`)

- [ ] 2.1 Write `test/release.ts` (`checkVersions({ packageJson, manifest, changelog })`, returning the mismatches as messages naming each file and version) and `test/release.test.ts` with fixtures for each scenario, plus one test on the real files. Verify: `npx vitest run test/release.test.ts`.
  - tdd: yes — the real-files test fails until 2.2 adds the changelog; the fixtures pin each message.
  - Accept: matching versions give no message; manifest 0.2.0 against package 0.1.0 names both; changelog 0.1.0 against 0.2.0 names the changelog.
- [ ] 2.2 Write `CHANGELOG.md` in Keep a Changelog form with a `## [0.1.0]` entry listing visible part, selection and entire page (inner panels, parts past the image limit). Verify: same test file.
  - tdd: no — content; 2.1's real-files test is its check.
  - Accept: the first `## [` heading is `0.1.0`; the real-files test passes.

## 3. Store material (`PRIVACY.md`, `store/`, icon)

- [ ] 3.1 Write `PRIVACY.md`: grabd collects, stores and sends nothing; screenshots go from the tab to Downloads only; what each permission is for; questions through GitHub issues. Link it from the README. Verify: read it against the code.
  - tdd: no — documentation.
  - Accept: every permission in `public/manifest.json` is named; no claim the code contradicts.
- [ ] 3.2 Write `store/listing.md`: name, short and detailed description, category Productivity, single-purpose statement, one justification per permission (`activeTab`, `downloads`, `scripting`), data-use answers (none collected). Verify: read it against the README and the manifest.
  - tdd: no — documentation.
  - Accept: the permissions match the manifest; the descriptions match what the README says.
- [ ] 3.3 Re-render `public/icons/128.png` from `assets/icon.svg` with ImageMagick: artwork 96×96 centred on a transparent 128×128 canvas. Verify: `magick identify` and a look at the edges.
  - tdd: no — an image.
  - Accept: 128×128; a 16px transparent border on every side.
- [ ] 3.4 Capture `store/screenshots/menu.png` and `store/screenshots/selection.png` at 1280×800 from the unzipped build in headless Chromium, on a local sample page. Verify: `magick identify` and a look.
  - tdd: no — images.
  - Accept: both 1280×800; no real site, name or browsing data shows.
- [ ] 3.5 Draw `store/promo-small.svg` (icon and name) and render `store/promo-small.png` at 440×280. Verify: `magick identify`.
  - tdd: no — an image.
  - Accept: 440×280.
- [ ] 3.6 Write `store/README.md`: what each file is for, how each image was made, how to upload a release. Verify: read it.
  - tdd: no — documentation.
  - Accept: every file in `store/` is named.

## 4. Contributor files (root, `.github/`)

- [ ] 4.1 Write `CONTRIBUTING.md`: spec-first OpenSpec flow, grabd's rules (simplicity, local only, least permissions, inspired by never copied), `npm ci`, `npm test`, `npm run typecheck`, `npm run package`. Verify: read it against `AGENTS.md`.
  - tdd: no — documentation.
- [ ] 4.2 Write `SECURITY.md` pointing to GitHub private vulnerability reporting, and `CODE_OF_CONDUCT.md` adopting the Contributor Covenant 2.1 with its attribution and the same contact. Verify: read them.
  - tdd: no — documentation.
- [ ] 4.3 Add `.github/ISSUE_TEMPLATE/bug_report.md`, `feature_request.md` (asks which of the three modes the idea serves) and `.github/pull_request_template.md`. Verify: read them.
  - tdd: no — templates.
- [ ] 4.4 Add `.github/dependabot.yml` for `npm` and `github-actions`, weekly. Verify: read it.
  - tdd: no — configuration.
  - Accept: `version: 2` and one `updates` entry per ecosystem.

## 5. Integration check

- [ ] 5.1 Load the unzipped `grabd-0.1.0.zip` in Chrome: each mode saves a PNG, the 128px icon renders on `chrome://extensions`, and no request leaves during a capture.
  - tdd: no — manual integration in a real Chrome.
- [ ] 5.2 Confirm `dist/manifest.json` lists only `activeTab`, `downloads` and `scripting`, and no host permissions. Verify: `node -e` prints them.
  - tdd: no — observed on the built manifest.
- [ ] 5.3 `npm run typecheck`, `npm test` and `npm run package` pass; `ci` is green on the pull request.
  - tdd: no — the CI run is the check.

## Workflow follow-up

- Open the pull request, verify `ci` green on its head, archive the change, verify the apply, merge on explicit request.
