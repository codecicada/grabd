# full-page-capture Specification

## Purpose

How grabd captures a page taller than the window, or the panel a web app scrolls inside it: scroll it screen by screen at the pace Chrome allows, join the screens into one PNG without repeating what stays in place, and leave the page as it was.

## Requirements

### Requirement: Capture the whole page as one PNG
An entire-page capture SHALL scroll the page from the top, capture each screen and save them joined as one PNG, as wide as the window and as tall as the page's scroll height. The page SHALL return to the scroll position it had before.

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

### Requirement: Fixed and sticky elements appear once
Elements the page keeps in place while it scrolls (`position: fixed` or `sticky`) SHALL appear in the first screen only, not repeated in every screen.

#### Scenario: Fixed header
- **GIVEN** a page with a header fixed to the top of the window
- **WHEN** the user captures the entire page
- **THEN** the header appears once, at the top of the PNG

### Requirement: Captures paced within Chrome's limit
grabd SHALL leave at least 500 ms between two screen captures, the pace Chrome allows, and SHALL show on its toolbar button how many screens it has captured, clearing the count when it ends.

#### Scenario: Long page
- **GIVEN** a page ten windows tall
- **WHEN** the user captures the entire page
- **THEN** the PNG is saved after about five seconds, with every screen in it

#### Scenario: Progress on the button
- **GIVEN** an entire-page capture runs
- **WHEN** grabd captures a screen
- **THEN** the grabd button shows the number of screens captured so far
- **AND** the number clears when the PNG is saved

### Requirement: Capture stops safely
An entire-page capture SHALL stop, save nothing, restore the page and show the "!" badge if the user switches to another tab or if Chrome refuses a screen. A page taller than a canvas allows SHALL be saved from the top down to that limit, with the "!" badge. Only one entire-page capture SHALL run at a time.

#### Scenario: User switches tabs
- **GIVEN** an entire-page capture runs
- **WHEN** the user switches to another tab
- **THEN** no file is saved and nothing of the other tab is captured
- **AND** the grabd button shows a "!" badge, which clears by itself

#### Scenario: Page taller than the canvas limit
- **GIVEN** a page taller than Chrome lets a canvas be
- **WHEN** the user captures the entire page
- **THEN** a PNG of the page from the top down to the limit is saved
- **AND** the grabd button shows a "!" badge, which clears by itself

#### Scenario: Second request while one runs
- **GIVEN** an entire-page capture runs
- **WHEN** the user asks for another entire-page capture
- **THEN** the running capture goes on and the second request is ignored

### Requirement: Pages that scroll an inner panel
When the page fits in the window but a panel inside it scrolls, an entire-page capture SHALL scroll the largest such panel from its top and save its whole content as one PNG, as wide as the panel, without the rest of the window. The panel SHALL return to the scroll position it had before. A page that scrolls itself SHALL be captured as a page, whatever panels it holds.

#### Scenario: Web app with a scrolling list
- **GIVEN** a page that fits in the window and shows a list in a panel three panels tall
- **WHEN** the user captures the entire page
- **THEN** one PNG is saved, showing the whole list from top to bottom without a gap or a repeated strip
- **AND** the PNG shows neither the app's header nor its sidebar

#### Scenario: Largest panel is captured
- **GIVEN** a page whose sidebar and main list both scroll, the list taking more of the window
- **WHEN** the user captures the entire page
- **THEN** the PNG shows the main list

#### Scenario: Panel at full pixel density
- **GIVEN** a screen with a device pixel ratio of 2 and a panel 600 CSS pixels wide whose content is 2000 tall
- **WHEN** the user captures the entire page
- **THEN** the PNG is 1200 by 4000 pixels

#### Scenario: Panel left as it was
- **GIVEN** the user had scrolled the panel halfway down
- **WHEN** an entire-page capture of it ends, saved or stopped
- **THEN** the panel is back at the same scroll position, and its scrollbar shows again

#### Scenario: Page that scrolls wins
- **GIVEN** a page taller than the window that also holds a panel that scrolls
- **WHEN** the user captures the entire page
- **THEN** the PNG shows the whole page, as for any page taller than the window
