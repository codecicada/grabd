# screenshot-saving Specification

## Purpose

How a capture becomes a file: a PNG saved straight to the user's Downloads folder under a name that says where and when it was taken.

## Requirements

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

### Requirement: File name gives site, date and time
The file name SHALL be `grabd-<site>-<YYYY>-<MM>-<DD>-<HHMMSS>.png`, where `<site>` is the host name of the captured tab and the time is the user's local time at capture. A page with no host name SHALL use `page` as `<site>`. When a capture is saved in parts, each part SHALL add its number, from 1 in page order, before `.png`: `grabd-<site>-<YYYY>-<MM>-<DD>-<HHMMSS>-<n>.png`.

#### Scenario: Named after the site
- **GIVEN** the captured tab shows `https://cloud.espritrebelle.com/index.php/apps/files`
- **AND** the local time is 2026-12-18 18:30:12
- **THEN** the file is named `grabd-cloud.espritrebelle.com-2026-12-18-183012.png`

#### Scenario: Page without a host name
- **GIVEN** the captured tab shows a `file://` page
- **THEN** `<site>` in the file name is `page`

#### Scenario: Two captures in the same second
- **WHEN** two captures of the same site finish in the same second
- **THEN** both files are kept, and the second one gets a distinct name

#### Scenario: Parts numbered in page order
- **GIVEN** an entire-page capture of `https://example.com/` saved in three parts at 2026-12-19 21:40:05
- **THEN** the files are named `grabd-example.com-2026-12-19-214005-1.png`, `-2.png` and `-3.png`, the first holding the top of the page

### Requirement: Screenshots stay on the device
grabd SHALL NOT send a capture, its file name or the page address anywhere. The PNG SHALL exist only in the download folder or, when the user turned copying on, on the clipboard.

#### Scenario: No network request
- **WHEN** the user takes a screenshot, saved or copied
- **THEN** grabd makes no network request
