# area-selection Specification

## Purpose

How a user picks part of the window to capture: an overlay that dims the page, a dragged rectangle that is saved on release, and the ways to cancel without saving.

## Requirements

### Requirement: Drag a rectangle to choose the area
While the selection overlay is shown, the page SHALL be dimmed except for the rectangle the user drags, under a crosshair cursor, with no text. Releasing the mouse SHALL save that area of the window and remove the overlay.

#### Scenario: Drag and release saves the area
- **GIVEN** the selection overlay is shown
- **WHEN** the user drags from one point to another and releases the mouse
- **THEN** grabd saves a PNG of exactly the area between the two points
- **AND** the overlay is gone

#### Scenario: Drag in any direction
- **WHEN** the user drags up and to the left instead of down and to the right
- **THEN** grabd saves the same area as the drag in the other direction

#### Scenario: Overlay is not in the image
- **WHEN** a selection is saved
- **THEN** the PNG shows the page without the dimming or the rectangle

#### Scenario: Selection at full pixel density
- **GIVEN** a screen with a device pixel ratio of 2
- **WHEN** the user saves a selection 100 by 50 CSS pixels
- **THEN** the PNG is 200 by 100 pixels

### Requirement: The selection stays inside the window
The rectangle SHALL stop at the edges of the window, and the page SHALL NOT scroll while the overlay is shown.

#### Scenario: Drag past the window edge
- **WHEN** the user drags past an edge of the window
- **THEN** the rectangle stops at that edge
- **AND** the saved area ends at that edge

#### Scenario: Wheel does not scroll the page
- **GIVEN** the selection overlay is shown
- **WHEN** the user turns the mouse wheel
- **THEN** the page does not scroll

### Requirement: Cancel saves nothing
Escape, a right-click, or a release with a rectangle under 4 CSS pixels wide or high SHALL remove the overlay and save nothing.

#### Scenario: Escape cancels
- **GIVEN** the selection overlay is shown
- **WHEN** the user presses Escape, during a drag or before one
- **THEN** the overlay is gone and no file is saved

#### Scenario: Right-click cancels
- **GIVEN** the selection overlay is shown
- **WHEN** the user presses the right mouse button
- **THEN** the overlay is gone, no file is saved and no context menu opens

#### Scenario: A click is not a selection
- **GIVEN** the selection overlay is shown
- **WHEN** the user clicks without dragging, or drags less than 4 CSS pixels in either direction
- **THEN** the overlay is gone and no file is saved

#### Scenario: One overlay at a time
- **GIVEN** the selection overlay is shown
- **WHEN** the user starts a selection again
- **THEN** the page still shows one overlay
