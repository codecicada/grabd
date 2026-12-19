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

#### Scenario: Menu lists only the modes that exist
- **WHEN** the user opens the menu
- **THEN** it lists "Visible part" and no other mode

### Requirement: Keyboard shortcut per mode
Each capture mode SHALL have its own keyboard command that captures the active tab without opening the menu. grabd SHALL suggest Alt+Shift+V for the visible part.

#### Scenario: Capture the visible part with the shortcut
- **GIVEN** an ordinary web page is the active tab
- **WHEN** the user presses Alt+Shift+V
- **THEN** grabd captures what the window shows of that page
- **AND** no menu opens

#### Scenario: User changes the shortcut
- **WHEN** the user assigns another key to the visible-part command at `chrome://extensions/shortcuts`
- **THEN** that key captures the visible part

### Requirement: Blocked pages are refused visibly
When Chrome does not allow the active tab to be captured, grabd SHALL take no screenshot and SHALL say so. In the menu, the mode is shown disabled with the reason. From a shortcut, the grabd button shows a "!" badge for a few seconds.

#### Scenario: Menu on a Chrome page
- **GIVEN** the active tab is a `chrome://` page
- **WHEN** the user opens the menu
- **THEN** "Visible part" is disabled
- **AND** the menu says Chrome does not allow screenshots of this page

#### Scenario: Shortcut on a blocked page
- **GIVEN** the active tab is a page Chrome does not allow grabd to capture
- **WHEN** the user presses Alt+Shift+V
- **THEN** no file is saved
- **AND** the grabd button shows a "!" badge, which clears by itself

### Requirement: Capture only on the user's request
grabd SHALL capture a tab only after the user chooses a mode in the menu or presses a mode's shortcut, and SHALL make no network request.

#### Scenario: No background capture
- **WHEN** the user browses without clicking grabd or pressing a shortcut
- **THEN** grabd captures nothing and saves nothing
