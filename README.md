# grabd

Grab what you see.

grabd is a Chrome extension that takes a screenshot of the page you are on and saves it as
a PNG. Nothing more.

## What it does

- **Visible part** — what you see in the window.
- **Selection** — drag a rectangle; grabd keeps only that.
- **Entire page** (coming next) — the whole page, top to bottom, in one image.

Screenshots go straight to your Downloads folder as
`grabd-<site>-<date>-<time>.png`, for example
`grabd-example.com-2026-12-18-183012.png`.

## Use it

Click the grabd button and pick a mode, or press the mode's shortcut:

| Mode | Shortcut |
|---|---|
| Visible part | Alt+Shift+V |
| Selection | Alt+Shift+S |

For a selection, the page dims: drag a rectangle and let go, and grabd saves that area.
Escape, a right-click or a plain click cancels.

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
| `scripting` | Draw the selection rectangle on the tab you chose. It runs only after you pick Selection or press its shortcut. |

No host permissions. grabd never reads a page you did not ask it to capture, and never
makes a network request.

## Status

In development. Entire page comes next. Work is specified first with
[OpenSpec](https://github.com/Fission-AI/OpenSpec) in [openspec/](openspec/).

## Build and load locally

Needs Node 24 (see `.nvmrc`).

```sh
npm ci
npm run build
```

Then open `chrome://extensions`, turn on **Developer mode**, click **Load unpacked** and
pick the `dist/` folder. After a rebuild, click the reload icon on the grabd card.

To check your work: `npm test` and `npm run typecheck`.

## License

[MIT](LICENSE)
