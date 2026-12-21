## MODIFIED Requirements

### Requirement: Save as PNG in Downloads
Unless the capture is copied to the clipboard (see `clipboard-copy`), grabd SHALL save it as a PNG file in the user's Chrome download folder, without a dialog and without opening a page. The image SHALL keep the screen's full pixel density.

#### Scenario: Visible part saved
- **GIVEN** the "Copy instead of save" switch is off
- **AND** the user captured the visible part of a page
- **THEN** a PNG file appears in the download folder
- **AND** no save dialog and no new tab opens

#### Scenario: High-density screen
- **GIVEN** a screen with a device pixel ratio of 2 and a window 1200 CSS pixels wide
- **WHEN** the user captures the visible part
- **THEN** the PNG is 2400 pixels wide

### Requirement: Screenshots stay on the device
grabd SHALL NOT send a capture, its file name or the page address anywhere. The PNG SHALL exist only in the download folder or, when the user turned copying on, on the clipboard.

#### Scenario: No network request
- **WHEN** the user takes a screenshot, saved or copied
- **THEN** grabd makes no network request
