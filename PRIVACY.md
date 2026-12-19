# Privacy policy

Effective 19 December 2026. Applies to the grabd Chrome extension.

## In short

grabd turns what you see into a PNG in your Downloads folder. It collects nothing, keeps
nothing and sends nothing anywhere. Nobody, including the developer, can see what you
capture.

## What grabd does with a capture

When you pick a mode or press its shortcut, grabd captures the tab you are on, and only
that tab. It joins or crops the image on your device and saves it as a PNG to your
Downloads folder, named after the site's host name and the date and time. Then it lets go
of the image.

grabd does not read the content of a page. For Selection and Entire page it draws the
selection rectangle or scrolls the page, and puts the page back as it was.

## What grabd does not do

- It makes no network request. There is no server.
- It stores nothing: no history of captures, no settings, no list of sites.
- It has no account, no sync, no analytics, no crash reporting and no ads.
- It does not sell, share or transfer anything, and does not use a capture for anything
  other than saving it where you asked.

## Permissions

- `activeTab`: capture the tab you clicked grabd on or pressed a shortcut in, and read its
  address for the file name. Chrome grants it for that tab only, after your click.
- `downloads`: save the PNG to your Downloads folder.
- `scripting`: draw the selection rectangle, or scroll the page for an entire-page
  capture, on the tab you chose, only after you pick a mode or press its shortcut.

grabd asks for no host permissions: it cannot run on a site unless you call it there.

## Deleting your data

grabd keeps no data. Your screenshots are ordinary files in your Downloads folder; delete
them as you would any other file.

## Changes

A change to this policy is made in this file, in the public repository, and its history
is kept by git.

## Questions

Open an issue at <https://github.com/codecicada/grabd/issues>.
