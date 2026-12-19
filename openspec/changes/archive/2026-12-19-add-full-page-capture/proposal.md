# Proposal

- Add Entire page: grabd scrolls the page, captures each screen and saves one tall PNG.
- Start it from the menu or Alt+Shift+F; the toolbar button counts the screens.
- No new permission.

## Why

Entire page is grabd's third and last mode, the one most people install a screenshot extension for.

## What Changes

- Menu entry "Entire page" and a `capture-entire-page` command on Alt+Shift+F.
- Captures paced to Chrome's limit of two a second; fixed and sticky bars appear once.
- A page taller than a canvas allows is saved down to the limit, with the "!" badge.

## Non-goals

- Pages that scroll an inner panel (Nextcloud, Gmail); splitting very tall pages into files. Both later.
- Content an infinite scroll adds after the start.

## Capabilities

### New Capabilities

- `full-page-capture`: scrolling, pacing and joining a page's screens.

### Modified Capabilities

- `page-capture`: Entire page in the menu and its shortcut.

## Impact

No new permission: `scripting` under `activeTab` runs the page script. No host permissions. `minimum_chrome_version` goes from 116 to 121, for `scrollbar-width`.
