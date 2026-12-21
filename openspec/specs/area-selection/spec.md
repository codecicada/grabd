# area-selection Specification

## Purpose

How a user picks part of the window to capture: an overlay that dims the page, a dragged rectangle that shows the size of its image and that the arrow keys adjust, or a clicked element, and the ways to cancel without capturing anything.

## Requirements

### Requirement: Drag a rectangle to choose the area
While the selection overlay is shown, the page SHALL be dimmed except for the rectangle the user drags or, before a drag, the element under the pointer, under a crosshair cursor, with no text but the size of a dragged rectangle. Releasing the mouse after a drag SHALL save that area of the window and remove the overlay.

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
- **THEN** the PNG shows the page without the dimming, the rectangle, the outline or the size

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

### Requirement: Click an element to choose it
Before a drag, the overlay SHALL outline the innermost element under the pointer. A click SHALL save exactly that element's part in view, as a drag around it would, and remove the overlay. A press that moves under 4 CSS pixels both ways is a click.

#### Scenario: Pointer moves over the page
- **GIVEN** the selection overlay is shown
- **WHEN** the user moves the pointer from one element to another
- **THEN** the outline moves to the second element

#### Scenario: Click saves the element
- **GIVEN** an element is outlined
- **WHEN** the user clicks, moving the mouse 3 CSS pixels or less
- **THEN** grabd saves a PNG of that element
- **AND** the overlay is gone

#### Scenario: Click before the pointer has moved
- **GIVEN** the overlay was opened with the shortcut and the pointer has not moved since
- **WHEN** the user clicks
- **THEN** grabd saves the element under the pointer

#### Scenario: Drag from an outlined element
- **GIVEN** an element is outlined
- **WHEN** the user presses the mouse on it and drags
- **THEN** the outline gives way to the dragged rectangle, and that rectangle is saved

### Requirement: The outline shows what is saved
The outline SHALL cover only what the user can see of the element: it SHALL stop at the edges of the window and of any panel that scrolls or hides part of the element. An icon drawn in SVG, a frame and a web component SHALL each count as one element. An element with under 4 CSS pixels in view, wide or high, SHALL have no outline.

#### Scenario: Element larger than the window
- **GIVEN** an element taller than the window
- **WHEN** the user clicks it
- **THEN** the PNG shows the part in view

#### Scenario: Content of a scrolling panel
- **GIVEN** a list 900 CSS pixels tall inside a scrolling panel 120 tall
- **WHEN** the user clicks the list
- **THEN** the PNG stops at the edges of the panel

#### Scenario: SVG icon
- **WHEN** the pointer is over one line of an SVG icon
- **THEN** the whole icon is outlined

### Requirement: Cancel captures nothing
Escape, a right-click, a click on the blank page, or a drag under 4 CSS pixels wide or high SHALL remove the overlay and save nothing. The page is blank where nothing is outlined, which includes the page itself and an element that fills the window.

#### Scenario: Escape cancels
- **GIVEN** the selection overlay is shown
- **WHEN** the user presses Escape, during a drag or before one
- **THEN** the overlay is gone and no file is saved

#### Scenario: Right-click cancels
- **GIVEN** the selection overlay is shown
- **WHEN** the user presses the right mouse button
- **THEN** the overlay is gone, no file is saved and no context menu opens

#### Scenario: Click on the blank page
- **GIVEN** the pointer is on the page's background, and nothing is outlined
- **WHEN** the user clicks
- **THEN** the overlay is gone and no file is saved

#### Scenario: Thin drag
- **WHEN** the user drags 300 CSS pixels across and 2 down
- **THEN** the overlay is gone and no file is saved

#### Scenario: One overlay at a time
- **GIVEN** the selection overlay is shown
- **WHEN** the user starts a selection again
- **THEN** the page still shows one overlay

### Requirement: A dragged rectangle shows its size
During a drag, a label next to the rectangle SHALL give the width and height, in pixels, of the PNG that releasing would save, as `640 × 360`. It MAY count one pixel too many for a rectangle that ends at the right or bottom edge of the window.

#### Scenario: Label follows the drag
- **GIVEN** the user is dragging a rectangle
- **WHEN** the pointer moves
- **THEN** the label gives the new size

#### Scenario: Label gives the size of the PNG
- **GIVEN** a screen with a device pixel ratio of 2
- **WHEN** the user drags a rectangle 200 by 100 CSS pixels
- **THEN** the label reads `400 × 200`
- **AND** the saved PNG is 400 by 200 pixels

#### Scenario: Fractional density
- **GIVEN** a device pixel ratio of 1.25, from the screen or from page zoom
- **WHEN** the user drags a rectangle and releases the mouse inside the window
- **THEN** the PNG has exactly the size the label gave

#### Scenario: Outlined element has no label
- **WHEN** the pointer moves over the page without a drag
- **THEN** the element is outlined and no size is shown

#### Scenario: Rectangle too thin to save
- **WHEN** the dragged rectangle is under 4 CSS pixels wide or high
- **THEN** no size is shown

#### Scenario: Label stays in the window
- **WHEN** the rectangle touches the top, the right or the bottom edge of the window, or fills its height
- **THEN** the whole label is still in view

#### Scenario: Right-to-left page
- **GIVEN** a page written right to left
- **WHEN** the user drags a rectangle 640 by 360 pixels
- **THEN** the label reads `640 × 360`, width first

### Requirement: Arrow keys adjust a dragged rectangle
During a drag, each arrow key SHALL move the corner under the pointer by one pixel of the saved PNG in its direction, and by ten with Shift. The shift SHALL stay until the mouse button is released, and releasing SHALL save the adjusted rectangle. While the overlay is shown, the page SHALL NOT receive the arrow keys.

#### Scenario: Arrow key moves the corner one pixel
- **GIVEN** the user is dragging a rectangle whose label reads `400 × 200`
- **WHEN** the user presses the right arrow key, then releases the mouse
- **THEN** the label reads `401 × 200` before the release
- **AND** the saved PNG is 401 by 200 pixels

#### Scenario: Shift moves ten pixels
- **GIVEN** the user is dragging a rectangle whose label reads `400 × 200`
- **WHEN** the user presses Shift and the up arrow key with the corner at the bottom
- **THEN** the label reads `400 × 190`

#### Scenario: Fractional density
- **GIVEN** a device pixel ratio of 1.25 and a rectangle being dragged
- **WHEN** the user presses the right arrow key several times
- **THEN** each press adds exactly one to the width the label gives
- **AND** the PNG has exactly the size the label gave

#### Scenario: Shift survives the mouse
- **GIVEN** the user moved the corner two pixels right with the keys
- **WHEN** the pointer then moves
- **THEN** the corner follows the pointer and stays two pixels right of where the pointer alone would put it

#### Scenario: Corner stops at the edge
- **GIVEN** the dragged corner is on the right edge of the window
- **WHEN** the user presses the right arrow key
- **THEN** the rectangle and the label do not change

#### Scenario: No rectangle yet
- **GIVEN** the user pressed the mouse on an outlined element and has not moved it 4 pixels
- **WHEN** the user presses an arrow key, then releases the mouse
- **THEN** grabd saves the outlined element, as for a click

#### Scenario: Page ignores the arrow keys
- **GIVEN** the selection overlay is shown on a page taller than the window
- **WHEN** the user presses the down arrow key
- **THEN** the page does not scroll and receives no key event
