# Proposal

- While you drag in Selection, a small label shows the size of the PNG you will get, such as `640 × 360`.
- It counts the saved pixels, so it is right on high-density screens and zoomed pages.
- No new permission.

## Why

Someone who needs an image of a given size finds out only after opening the file.

## What Changes

- Show the label next to the dragged rectangle, inside the window.
- Crop with the scale the label used, so the two agree to the pixel.

## Non-goals

- A size on the outlined element before a click.
- Typing a size, fixed ratios or snapping.
- A setting to count page pixels instead.

## Capabilities

### New Capabilities

None.

### Modified Capabilities
- `area-selection`

## Impact

`src/selection/overlay.ts`, `src/core/selection.ts`, `src/chrome/selection.ts`, `src/background.ts`, README, store listing and its selection screenshot.
