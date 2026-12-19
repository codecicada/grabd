## MODIFIED Requirements

### Requirement: Capture the whole page as one PNG
An entire-page capture SHALL scroll the page from the top, capture each screen and save them joined as one PNG, as wide as the window and as tall as the page's scroll height, or in parts when the page is taller than one image may be. The page SHALL return to the scroll position it had before.

#### Scenario: Page taller than the window
- **GIVEN** a page three windows tall
- **WHEN** the user captures the entire page
- **THEN** one PNG is saved, showing the page from top to bottom without a gap or a repeated strip

#### Scenario: Page that fits in the window
- **GIVEN** a page no taller than the window, with no panel that scrolls
- **WHEN** the user captures the entire page
- **THEN** one PNG is saved, the size of the visible part

#### Scenario: Entire page at full pixel density
- **GIVEN** a screen with a device pixel ratio of 2 and a page 1000 CSS pixels wide and 3000 tall
- **WHEN** the user captures the entire page
- **THEN** the PNG is 2000 by 6000 pixels

#### Scenario: Page left as it was
- **GIVEN** the user had scrolled halfway down the page
- **WHEN** an entire-page capture ends, saved or stopped
- **THEN** the page is back at the same scroll position, with every element it hid shown again

#### Scenario: No scrollbar in the image
- **WHEN** an entire-page capture is saved
- **THEN** the PNG shows no scrollbar

### Requirement: Capture stops safely
An entire-page capture SHALL stop, save nothing, restore the page and show the "!" badge if the user switches to another tab or if Chrome refuses a screen. Only one entire-page capture SHALL run at a time.

#### Scenario: User switches tabs
- **GIVEN** an entire-page capture runs
- **WHEN** the user switches to another tab
- **THEN** no file is saved, not even a part already joined, and nothing of the other tab is captured
- **AND** the grabd button shows a "!" badge, which clears by itself

#### Scenario: Page taller than the canvas limit
- **GIVEN** a page taller than Chrome lets one image be
- **WHEN** the user captures the entire page
- **THEN** the capture does not stop at the limit: the whole page is saved, in parts
- **AND** the grabd button shows no "!" badge

#### Scenario: Second request while one runs
- **GIVEN** an entire-page capture runs
- **WHEN** the user asks for another entire-page capture
- **THEN** the running capture goes on and the second request is ignored

## ADDED Requirements

### Requirement: Pages past the image limit saved in parts
A page taller than Chrome lets one image be SHALL be saved whole, as several PNGs, each as tall as that limit allows except the last. Read in order, the parts SHALL show the page from top to bottom without a gap or a repeated row. The parts SHALL be saved together when the capture ends, and the grabd button SHALL show no "!".

#### Scenario: Page past the limit
- **GIVEN** a page 1000 CSS pixels wide and 40,000 tall, on a screen with a device pixel ratio of 1
- **WHEN** the user captures the entire page
- **THEN** two PNGs are saved, 1000 by 32,767 and 1000 by 7,233 pixels
- **AND** the first ends on the row just above the one the second starts with

#### Scenario: Width lowers the limit
- **GIVEN** a page 10,000 device pixels wide
- **WHEN** the user captures the entire page
- **THEN** no part is taller than 26,843 pixels, so that none exceeds 268,435,456 pixels in area

#### Scenario: Page under the limit
- **GIVEN** a page that fits in one image
- **WHEN** the user captures the entire page
- **THEN** one PNG is saved, named without a part number
