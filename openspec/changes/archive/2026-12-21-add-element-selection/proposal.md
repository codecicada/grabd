# Proposal

- In Selection, the element under the pointer is outlined, and a click captures it.
- Dragging a rectangle, Escape and right-click work as before.
- No new permission.

## Why

Capturing one card, image or table cell means drawing a precise rectangle around it by hand.

## What Changes

- Outline the element under the pointer until a drag starts.
- A click captures the part of that element in view.
- **BREAKING:** a click cancelled the selection. It still does on the blank page.

## Non-goals

- Widening the outline to a parent element.
- Scrolling to capture an element larger than the window.
- Reaching inside a frame or a web component.
- Showing the overlay above a page's own dialogs.

## Capabilities

### New Capabilities

None.

### Modified Capabilities
- `area-selection`

## Impact

`src/selection/overlay.ts`, README, privacy policy, store listing.
