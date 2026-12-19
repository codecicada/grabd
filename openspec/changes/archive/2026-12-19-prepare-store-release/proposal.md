# Proposal

- grabd gets everything the Chrome Web Store asks for: a store zip, a privacy policy, listing text, screenshots and a promo tile.
- A test keeps the manifest, `package.json` and changelog versions equal; the first release is 0.1.0.
- Contributor files as in parkd. No new permission, no behaviour change.

## Why

grabd's three modes work, but it cannot be published: there is no store zip, no privacy policy and no contributor guide.

## What Changes

- `npm run package` writes `grabd-<version>.zip`; CI runs it.
- `PRIVACY.md` and `store/`: listing, two screenshots, promo tile; 128px icon padded for the store.
- `CONTRIBUTING.md`, `SECURITY.md`, `CODE_OF_CONDUCT.md`, `CHANGELOG.md`, templates, Dependabot.

## Non-goals

- Uploading; GitHub settings; any extension change.

## Capabilities

### New Capabilities

- `release-packaging`: the store zip and one version.

### Modified Capabilities

None.

## Impact

Tooling, docs and assets only.
