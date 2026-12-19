# Proposal

- Entire page now captures web apps that scroll an inner panel, like Nextcloud and Gmail.
- grabd scrolls the largest such panel and saves its whole content as one PNG.
- No new permission.

## Why

On those apps the page itself never scrolls, so Entire page saves one screen today.

## What Changes

- When the page fits in the window, grabd looks for the largest panel that scrolls and captures it instead.
- The PNG holds only the panel's content; the panel goes back to where it was.
- A page that scrolls is captured as before.

## Non-goals

- Panels inside frames; picking the panel by hand; panels that scroll sideways.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `full-page-capture`: inner scroll panels.

## Impact

No new permission and no host permissions: the existing page script finds and scrolls the panel.
