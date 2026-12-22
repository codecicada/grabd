# Design

Motivation: see proposal.md. Behaviour: see specs/release-packaging/spec.md. Each decision below is a short ADR.

Seam: `test/release.ts` — `newestChangelogVersion` already reads the changelog's `## [x.y.z]` headings for the version test.

## 1. Every released version carries its date

**Context.** 0.1.0 reached the store on 2026-12-20, and its heading still says "Unreleased". Nothing checked it.

**Decision.** A test fails when a `## [x.y.z]` heading lacks a ` - YYYY-MM-DD` date, and names the version. The `## Unreleased` section, which has no version, stays allowed. Needed by "Undated release".

**Consequences.** Work in progress still collects under `## Unreleased`; only giving it a version requires a date.

**Alternatives.** Fix the heading by hand: the next release can repeat the slip. Rejected.

## 2. Which day each version carries

**Context.** A Keep a Changelog date is the day of the release. 0.1.0 was submitted on 2026-12-19 and approved by 2026-12-20.

**Decision.** 0.1.0 carries 2026-12-20, the day users could install it. 0.2.0 carries the day this change merges and its zip is built, since the store's review date is not known in advance.

**Consequences.** 0.2.0 may reach the store a few days after its date.

**Alternatives.** Wait for the review to date 0.2.0: the zip would carry a changelog that later changes. Rejected.

## 3. An update brings no new permission warning

**Context.** Chrome disables an extension on update when the new version adds a permission with a warning, until the user accepts it. 0.2.0 adds `clipboardWrite`, but as optional, and `default_locale`.

**Decision.** Compare `chrome.management.getPermissionWarningsByManifest` for the 0.1.0 and 0.2.0 manifests in Chrome; they must be equal. Needed by no scenario: a check of this release, recorded in its tasks.

**Consequences.** A later release that adds a required permission shows up in the same check.

**Alternatives.** Trust the existing test that `clipboardWrite` is optional: it does not ask Chrome. Rejected.

## 4. The release ends on GitHub too

**Context.** 0.1.0 went to the store with no tag and no GitHub release; both were added on 2026-12-21. `store/README.md` lists upload steps without them.

**Decision.** Its steps add: tag the merge commit `v<version>`, signed, and publish a GitHub release with the zip sent to the store. Done after the merge, on the operator's word. Needed by no scenario: documentation.

**Consequences.** The zip on GitHub is the one the store got.

**Alternatives.** Leave it to memory: it was forgotten once. Rejected.
