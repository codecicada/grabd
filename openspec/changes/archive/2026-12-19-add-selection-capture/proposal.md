# Proposal

- Add Selection: drag a rectangle, release, and grabd saves only that area.
- Start it from the menu or Alt+Shift+S; Escape, right-click or a click cancels.
- Adds the `scripting` permission to draw the rectangle on the page.

## Why

Selection is grabd's second mode. Today, saving part of a page means capturing it all and cropping elsewhere.

## What Changes

- Menu entry "Selection" and a `capture-selection` command on Alt+Shift+S.
- A dimmed overlay with a clear rectangle; the PNG is saved on release.
- The crop keeps the screen's full pixel density.

## Non-goals

- A selection larger than the window (needs the entire-page stitching).
- Resize handles, a size label, editing.

## Capabilities

### New Capabilities

- `area-selection`: marking the area a selection keeps.

### Modified Capabilities

- `page-capture`: Selection in the menu and its shortcut.

## Impact

Adds `scripting`: injects the overlay into the chosen tab under `activeTab`, with no install warning. No host permissions.
