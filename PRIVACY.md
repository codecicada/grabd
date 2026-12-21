# Privacy policy

Effective 21 December 2026. Applies to the grabd Chrome extension. What it says about copying
and about clicking an element applies from version 0.2.0; earlier versions do neither.

## In short

grabd turns what you see into a PNG in your Downloads folder, or on your clipboard if you
turn that on. It collects nothing, keeps nothing and sends nothing anywhere. Nobody, including the developer, can see what you
capture.

## What grabd does with a capture

When you pick a mode or press its shortcut, grabd captures the tab you are on, and only
that tab. It joins or crops the image on your device and saves it as a PNG to your
Downloads folder, named after the site's host name and the date and time. Then it lets go
of the image.

If you turn on "Copy instead of save", grabd puts the PNG on your clipboard instead, and saves
no file. A page that needs several PNGs, or a copy Chrome refuses, still goes to your Downloads
folder. What is on your clipboard can be read by the apps you paste into, and your system may
keep a clipboard history or sync it: grabd has no part in that.

grabd does not read the content of a page. For Selection it looks up where the element under
your pointer is and how large it is, to outline it, and draws the selection rectangle. For
Entire page it scrolls the page. It then puts the page back as it was.

## What grabd does not do

- It makes no network request. There is no server.
- It stores nothing: no history of captures, no settings, no list of sites. The copy switch is
  only whether Chrome says you granted the `clipboardWrite` permission.
- It never reads your clipboard.
- It has no account, no sync, no analytics, no crash reporting and no ads.
- It does not sell, share or transfer anything, and does not use a capture for anything
  other than saving or copying it as you asked.

## Permissions

- `activeTab`: capture the tab you clicked grabd on or pressed a shortcut in, and read its
  address for the file name. Chrome grants it for that tab only, after your click.
- `downloads`: save the PNG to your Downloads folder.
- `clipboardWrite`: put the PNG on your clipboard. Optional: Chrome asks you for it when you turn
  on "Copy instead of save", and turning that off gives it back.
- `scripting`: outline the element under your pointer and draw the selection rectangle,
  or scroll the page for an entire-page capture, on the tab you chose, only after you
  pick a mode or press its shortcut.

grabd asks for no host permissions: it cannot run on a site unless you call it there.

## Deleting your data

grabd keeps no data. Your screenshots are ordinary files in your Downloads folder; delete
them as you would any other file. A copied screenshot stays on your clipboard until you copy
something else.

## Changes

A change to this policy is made in this file, in the public repository, and its history
is kept by git.

## Questions

Open an issue at <https://github.com/codecicada/grabd/issues>.
