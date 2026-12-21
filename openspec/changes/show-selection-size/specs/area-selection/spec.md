## MODIFIED Requirements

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

## ADDED Requirements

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
