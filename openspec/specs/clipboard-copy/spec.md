# clipboard-copy Specification

## Purpose

How a capture goes to the clipboard instead of a file: a switch in the menu, off until the user turns it on, that applies to every capture mode.

## Requirements

### Requirement: Copy switch in the menu
The menu SHALL show a "Copy instead of save" switch under the capture modes, off until the user turns it on. Turning it on SHALL ask Chrome for the optional `clipboardWrite` permission, and turning it off SHALL give the permission back. The switch SHALL be on exactly when grabd holds that permission, and grabd SHALL store nothing to remember it.

#### Scenario: Off by default
- **GIVEN** a new install, or an update from a version without the switch
- **WHEN** the user opens the menu
- **THEN** the switch is off
- **AND** Chrome has asked for no new permission

#### Scenario: Turn copying on
- **WHEN** the user turns the switch on and accepts Chrome's question
- **THEN** the switch is on, and still on the next time the menu opens

#### Scenario: Permission declined
- **WHEN** the user turns the switch on and declines Chrome's question
- **THEN** the switch is off

#### Scenario: Turn copying off
- **GIVEN** the switch is on
- **WHEN** the user turns it off
- **THEN** grabd no longer holds the `clipboardWrite` permission
- **AND** the next capture is saved to Downloads

### Requirement: Copy replaces saving
While the switch is on, a capture that would be saved as one PNG SHALL be copied to the clipboard as a PNG at the same pixel size, and SHALL NOT be saved. This holds for every mode, from the menu and from a shortcut.

#### Scenario: Copy the visible part
- **GIVEN** the switch is on
- **WHEN** the user captures the visible part
- **THEN** the clipboard holds that PNG
- **AND** no file is saved

#### Scenario: Copy a selection
- **GIVEN** the switch is on
- **WHEN** the user drags a selection and lets go
- **THEN** the clipboard holds a PNG of the selected area
- **AND** no file is saved

#### Scenario: Copy the entire page with the shortcut
- **GIVEN** the switch is on
- **WHEN** the user captures a page that fits in one image with the entire-page shortcut
- **THEN** the clipboard holds a PNG of the whole page
- **AND** no file is saved

### Requirement: What cannot be copied is saved
While the switch is on, a capture SHALL be saved to Downloads as if the switch were off when it has several parts or when Chrome refuses the copy. The clipboard SHALL keep what it held.

#### Scenario: Page in parts
- **GIVEN** the switch is on
- **WHEN** the user captures a page too tall for one image
- **THEN** every part is saved to Downloads
- **AND** the clipboard is unchanged

#### Scenario: Copy refused
- **GIVEN** the switch is on
- **WHEN** Chrome refuses to write to the clipboard
- **THEN** the PNG is saved to Downloads

### Requirement: A copy is confirmed
After a copy, the grabd button SHALL show a green "✓" badge for a few seconds. A saved capture SHALL NOT show it.

#### Scenario: Badge after a copy
- **WHEN** a capture has been copied
- **THEN** the grabd button shows a green "✓", then nothing

#### Scenario: No badge after a save
- **WHEN** a capture has been saved to Downloads
- **THEN** the grabd button shows no "✓"

### Requirement: Chrome 157 or later
grabd SHALL declare Chrome 157 as its minimum version, the first in which an extension's worker can write to the clipboard.

#### Scenario: Older Chrome
- **GIVEN** a Chrome older than 157
- **WHEN** the user tries to install this version
- **THEN** Chrome refuses it
