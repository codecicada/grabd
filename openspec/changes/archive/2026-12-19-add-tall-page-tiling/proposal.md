# Proposal

- Entire page now saves a page of any height: past Chrome's image size limit, it saves several PNG files.
- The parts are numbered, `-1.png`, `-2.png`, and join top to bottom.
- No new permission.

## Why

A page taller than Chrome lets one image be is saved today only down to that limit, with a red "!".

## What Changes

- Such a page is saved as several PNGs, each within the limit, numbered in page order.
- A page under the limit still gives one file, named as today.
- The "!" for a cut page goes; nothing is cut any more.

## Non-goals

- A cap on the number of files; joining the parts again; PDF.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `full-page-capture`: saved in parts.
- `screenshot-saving`: part number in the file name.

## Impact

No new permission and no host permissions.
