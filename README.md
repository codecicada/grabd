# grabd

Grab what you see.

grabd is a Chrome extension that takes a screenshot of the page you are on and saves it as
a PNG. Nothing more.

## Install

Get grabd from the
[Chrome Web Store](https://chromewebstore.google.com/detail/grabd/enonfdbgcnhdhodgomkpicmgdocnhbah).

## What it does

- **Visible part** — what you see in the window.
- **Selection** — click an element, or drag a rectangle; grabd keeps only that.
- **Entire page** — the whole page, top to bottom, in one image.

Screenshots go straight to your Downloads folder as
`grabd-<site>-<date>-<time>.png`, for example
`grabd-example.com-2026-12-18-183012.png`. Turn on **Copy instead of save** in the menu and
they go to the clipboard instead, ready to paste.

grabd speaks French when Chrome does, and English in any other language. There is no setting:
it follows Chrome's own display language.

## Use it

Click the grabd button and pick a mode, or press the mode's shortcut:

| Mode | Shortcut |
|---|---|
| Visible part | Alt+Shift+V |
| Selection | Alt+Shift+S |
| Entire page | Alt+Shift+F |

For a selection, the page dims and the element under the pointer is outlined: click to save
exactly that, or drag a rectangle and let go to save that area. Text gives its paragraph; for
the whole card around it, point at the card's edge. While you drag, a label gives the size of the
image you will get, in pixels; with the button still down, the arrow keys move the corner you
drag by one pixel, ten with Shift. Only the part in view is saved. Escape, a right-click or a
click on the page's background cancels.

For the entire page, the page scrolls by itself, about two screens a second, and the grabd
button counts the screens. Bars that stay in place, like a fixed header, appear once, at the
top. When it is done the page goes back to where you were. Switching tabs meanwhile stops it
and saves nothing. Some web apps, like mail and file managers, keep the page still and scroll
a panel inside it: grabd then scrolls the largest such panel and saves its whole content,
without the rest of the window. A panel inside a frame is not seen. A page taller than Chrome
lets one image be is saved whole, as several numbered PNGs (`-1.png`, `-2.png`, ...) to read
top to bottom; if Chrome is set to ask where to save each file, it asks once per part.

**Copy instead of save** applies to every mode and shortcut until you turn it off. Chrome asks
for your permission the first time. A green **✓** on the grabd button means the screenshot is on
the clipboard. The clipboard holds one image, so a page saved in several PNGs still goes to
Downloads, and so does a screenshot Chrome refuses to copy.

Change a shortcut at `chrome://extensions/shortcuts`. Chrome does not let any extension
capture its own pages (`chrome://…`) or the Chrome Web Store: there, the menu greys the
modes out, and a shortcut shows a red **!** on the grabd button.

## What it does not do

No editor, no PDF, no upload, no account, no analytics, no ads. Your screenshots stay on
your computer.

## Permissions

| Permission | Why |
|---|---|
| `activeTab` | Capture the tab you clicked grabd on, or pressed a shortcut in, and read its address for the file name. Nothing else. |
| `downloads` | Save the PNG to your Downloads folder. |
| `scripting` | Outline the element under the pointer and draw the selection rectangle, or scroll the page for the entire page, on the tab you chose. It runs only after you pick a mode or press its shortcut. |
| `clipboardWrite` | Optional: Chrome asks only when you turn on **Copy instead of save**, and turning it off gives it back. Put the PNG on the clipboard. grabd cannot read the clipboard. |

No host permissions. grabd never reads a page you did not ask it to capture, and never
makes a network request. The [privacy policy](PRIVACY.md) says the same, in full.

## Build and load locally

Needs Node 24 (see `.nvmrc`). grabd runs on Chrome 157 or later.

```sh
npm ci
npm run build
```

Then open `chrome://extensions`, turn on **Developer mode**, click **Load unpacked** and
pick the `dist/` folder. After a rebuild, click the reload icon on the grabd card.

To check your work: `npm test` and `npm run typecheck`.
`npm run package` builds and writes `grabd-<version>.zip`, the file the Chrome Web Store takes.

## License

[MIT](LICENSE)
