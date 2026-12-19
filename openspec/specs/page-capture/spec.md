# page-capture Specification

## Purpose

How a user starts a screenshot: a toolbar menu that lists the capture modes, and one keyboard shortcut per mode.

## Requirements

### Requirement: Toolbar menu lists the capture modes
Clicking the grabd toolbar button SHALL open a menu that lists each capture mode. Choosing a mode SHALL capture the current tab in that mode and close the menu.

#### Scenario: Capture the visible part from the menu
- **GIVEN** an ordinary web page is the active tab
- **WHEN** the user clicks the grabd button and chooses "Visible part"
- **THEN** grabd captures what the window shows of that page
- **AND** the menu closes

#### Scenario: Start a selection from the menu
- **GIVEN** an ordinary web page is the active tab
- **WHEN** the user clicks the grabd button and chooses "Selection"
- **THEN** the menu closes
- **AND** the page shows the selection overlay

#### Scenario: Capture the entire page from the menu
- **GIVEN** an ordinary web page is the active tab
- **WHEN** the user clicks the grabd button and chooses "Entire page"
- **THEN** the menu closes
- **AND** grabd captures the entire page

#### Scenario: Menu lists only the modes that exist
- **WHEN** the user opens the menu
- **THEN** it lists "Visible part", "Selection" and "Entire page", in that order, and no other mode

### Requirement: Keyboard shortcut per mode
Each capture mode SHALL have its own keyboard command that captures the active tab without opening the menu. grabd SHALL suggest Alt+Shift+V for the visible part, Alt+Shift+S for the selection and Alt+Shift+F for the entire page.

#### Scenario: Capture the visible part with the shortcut
- **GIVEN** an ordinary web page is the active tab
- **WHEN** the user presses Alt+Shift+V
- **THEN** grabd captures what the window shows of that page
- **AND** no menu opens

#### Scenario: Start a selection with the shortcut
- **GIVEN** an ordinary web page is the active tab
- **WHEN** the user presses Alt+Shift+S
- **THEN** the page shows the selection overlay
- **AND** no menu opens

#### Scenario: Capture the entire page with the shortcut
- **GIVEN** an ordinary web page is the active tab
- **WHEN** the user presses Alt+Shift+F
- **THEN** grabd captures the entire page
- **AND** no menu opens

#### Scenario: User changes the shortcut
- **WHEN** the user assigns another key to the visible-part command at `chrome://extensions/shortcuts`
- **THEN** that key captures the visible part

### Requirement: Blocked pages are refused visibly
When Chrome does not allow the active tab to be captured, grabd SHALL take no screenshot and SHALL say so. In the menu, every mode is shown disabled with the reason. From a shortcut, the grabd button shows a "!" badge for a few seconds.

#### Scenario: Menu on a Chrome page
- **GIVEN** the active tab is a `chrome://` page
- **WHEN** the user opens the menu
- **THEN** "Visible part", "Selection" and "Entire page" are disabled
- **AND** the menu says Chrome does not allow screenshots of this page

#### Scenario: Shortcut on a blocked page
- **GIVEN** the active tab is a page Chrome does not allow grabd to capture
- **WHEN** the user presses Alt+Shift+V, Alt+Shift+S or Alt+Shift+F
- **THEN** no file is saved
- **AND** the grabd button shows a "!" badge, which clears by itself

#### Scenario: Chrome refuses the selection overlay
- **GIVEN** Chrome does not let grabd draw on the active tab, as in its PDF viewer
- **WHEN** the user starts a selection from the menu or the shortcut
- **THEN** no overlay appears and no file is saved
- **AND** the grabd button shows a "!" badge, which clears by itself

#### Scenario: Chrome refuses the entire-page script
- **GIVEN** Chrome does not let grabd run a script in the active tab, as in its PDF viewer
- **WHEN** the user captures the entire page from the menu or the shortcut
- **THEN** the page does not scroll and no file is saved
- **AND** the grabd button shows a "!" badge, which clears by itself

### Requirement: Capture only on the user's request
grabd SHALL capture a tab only after the user chooses a mode in the menu or presses a mode's shortcut, and SHALL make no network request.

#### Scenario: No background capture
- **WHEN** the user browses without clicking grabd or pressing a shortcut
- **THEN** grabd captures nothing and saves nothing
