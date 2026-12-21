# Proposal

- Add a "Copy instead of save" switch to the menu, off by default.
- When on, captures go to the clipboard instead of Downloads, in every mode.
- grabd now needs Chrome 157; it needed 121.

## Why

Many screenshots are pasted straight into a chat or a document. Today that means a trip through Downloads.

## What Changes

- Add `clipboardWrite` as an **optional** permission, to write the PNG. Chrome asks only when the switch is turned on.
- Holding that permission is the switch, so grabd still stores nothing.
- A green "✓" on the button confirms a copy.
- What cannot be copied is saved as before.

## Non-goals

- Copying and saving at once.
- Copying a page saved in parts.

## Capabilities

### New Capabilities
- `clipboard-copy`

### Modified Capabilities
- `screenshot-saving`

## Impact

Manifest, popup, worker, docs, store listing.
