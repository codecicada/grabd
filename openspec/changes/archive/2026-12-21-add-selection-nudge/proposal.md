# Proposal

- While you drag in Selection, the arrow keys move the corner under the pointer by one saved pixel, ten with Shift.
- Letting go still saves: one gesture.
- No new permission.

## Why

Letting go saves at once, so a rectangle one pixel off means starting again.

## What Changes

- Arrow keys move the dragged corner while the button is down; the size label follows.
- The shift survives the next mouse movement; the rectangle still stops at the window's edge.
- The page under the overlay ignores the arrow keys.

## Non-goals

- Handles, or changes after letting go.
- Moving the corner where the drag began.
- Keys before a rectangle shows.

## Capabilities

### New Capabilities

None.

### Modified Capabilities
- `area-selection`

## Impact

`src/selection/overlay.ts`, README, changelog and store listing.
