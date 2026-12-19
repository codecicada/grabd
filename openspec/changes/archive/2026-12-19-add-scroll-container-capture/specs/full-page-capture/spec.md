## MODIFIED Requirements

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

## ADDED Requirements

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
