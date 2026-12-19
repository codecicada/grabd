# Design

Motivation: see proposal.md. Behaviour: see specs/release-packaging/spec.md. Each decision below is a short ADR. The shape follows parkd's own `prepare-store-release`, which reached the store.

Seam: none — grabd has no packaging, release test or store material yet; this change adds `scripts/package.ts`, `test/release.ts`, `store/` and the root community files, and touches the extension only through the 128px icon.

## 1. Zip written by a Node script, no new dependency

**Context.** The store takes a zip with `manifest.json` at its root. parkd writes one with `node:zlib` alone.

**Decision.** `scripts/package.ts`, taken from parkd with the name changed, reads `dist/` recursively, sorts the paths, refuses `.map` files and dotfiles, and writes `grabd-<version>.zip` (version from `package.json`) with a fixed 1980-01-01 timestamp on every entry. `npm run package` is `npm run build && node scripts/package.ts`. CI runs `npm run package` instead of `npm run build`. `*.zip` is already in `.gitignore`. Needed by "Fresh package", "Only build output", "Same input, same zip" and "Zip stays out of git".

**Consequences.** One commit gives one zip, byte for byte. Node 24 runs the TypeScript script without a build step, as in parkd.

**Alternatives.** A zip package from npm, or the `zip` command: a new dependency, or a tool CI may not have and that stamps the time. Rejected.

## 2. Versions checked by a test, not generated

**Context.** The version lives in `package.json`, `public/manifest.json` and, from now on, `CHANGELOG.md`.

**Decision.** `test/release.ts` holds a pure function that compares the three and names each value that differs; `test/release.test.ts` tests it with fixtures and runs it on the real files. The newest changelog entry is the first `## [x.y.z]` heading. `CHANGELOG.md` starts at `## [0.1.0]`, listing the three modes. Needed by "Versions match", "Manifest bumped alone" and "Changelog not updated".

**Consequences.** A release bumps three places by hand, and CI catches a missed one.

**Alternatives.** Generate the manifest version from `package.json` at build time: hides the version the store sees from review. Rejected, as in parkd.

## 3. Store material in `store/`, privacy policy at the root

**Context.** The store dashboard asks for listing text, a single-purpose statement, permission justifications, a privacy policy URL, screenshots and a promo tile; none ships in the zip.

**Decision.** `store/listing.md` holds every text field, checked against the README: short description "Grab what you see.", category Productivity, one justification each for `activeTab`, `downloads` and `scripting`. `PRIVACY.md` says grabd collects, stores and sends nothing: a screenshot goes from the tab to Downloads only. `store/README.md` says what each file is for, how each image was made, and how to upload.

**Consequences.** The privacy policy URL is the GitHub page of `PRIVACY.md`.

**Alternatives.** A privacy page on codecicada.com: comes with change 8, the product page; the store needs a URL first.

## 4. Images made locally, with sample pages only

**Context.** The store asks for a 128px icon with 16px of transparent padding, screenshots at 1280×800 and a 440×280 small promo tile.

**Decision.** `public/icons/128.png` is re-rendered from `assets/icon.svg` with ImageMagick, artwork 96×96 centred on a transparent 128×128 canvas; 16px and 48px stay. Two screenshots come from the unzipped build in headless Chromium driven over the DevTools protocol, at 1280×800, device scale 1, on a local sample page with example text and no real site: the menu open over the page, and a selection being dragged. `store/promo-small.svg` is drawn from the icon and the name, and rendered to PNG with ImageMagick.

**Consequences.** Retaking a screenshot needs only the build and the sample page, both in the repository.

**Alternatives.** Screenshots taken by hand in a real browser: harder to retake, and real data could show.

## 5. Contributor files point at GitHub, not at an email

**Decision.** As in parkd: `SECURITY.md` and the conduct contact use GitHub private vulnerability reporting; `CODE_OF_CONDUCT.md` adopts the Contributor Covenant 2.1 with its attribution; `CONTRIBUTING.md` describes the spec-first flow and grabd's rules (simplicity, local only, least permissions); issue and pull request templates; `.github/dependabot.yml` for npm and GitHub Actions, weekly.

**Consequences.** No personal address in a public repository.

## Risks

- Private vulnerability reporting must be turned on in the repository's GitHub settings for `SECURITY.md` to work: a GitHub setting, outside this change; the operator turns it on.
- A store reviewer may ask for more on `scripting`: the justification names the overlay and the page scrolling, and no host permissions.
