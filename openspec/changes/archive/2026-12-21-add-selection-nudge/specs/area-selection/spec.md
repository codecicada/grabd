## ADDED Requirements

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
