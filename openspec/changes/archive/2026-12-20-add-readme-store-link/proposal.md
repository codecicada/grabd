# Proposal

- Add an "Install" section to `README.md` that links the Chrome Web Store listing.
- Remove the "Status" section, which still says the store comes next.
- No behaviour change; this change skips specs.

## Why

The Chrome Web Store approved grabd 0.1.0: https://chromewebstore.google.com/detail/grabd/enonfdbgcnhdhodgomkpicmgdocnhbah. The README only explains how to build and load grabd unpacked, and its Status section reads as unpublished.

## What Changes

- Add `## Install`, between the intro and `## What it does`, with the store link.
- Remove `## Status`; its OpenSpec pointer already lives in `CONTRIBUTING.md`.

## Non-goals

- Store badges or images.
- Changing `store/listing.md`, the build steps or the contributor files.
- No new Chrome permission.

## Capabilities

### New Capabilities
- None.

### Modified Capabilities
- None.

## Impact

`README.md` only. No code, permission or spec change.
