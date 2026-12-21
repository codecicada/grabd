# Chrome Web Store listing

Text for each field of the store dashboard. Keep it in step with the README and
`public/manifest.json`; change it here first, then paste. The text about copying,
clicking an element, the size of the image and the arrow keys is for 0.2.0, and so is the
French listing, and so are the screenshots: they go up with that version, not before.

## Store listing tab

**Name**

grabd

**Short description** (from `_locales/en/messages.json`, at most 132 characters)

Grab what you see.

**Detailed description**

```text
grabd takes a screenshot of the tab you are on and saves it as a PNG in your Downloads folder. Nothing more.

Click the grabd button and pick a mode, or press its shortcut:
• Visible part (Alt+Shift+V): what the window shows.
• Selection (Alt+Shift+S): click an element to capture exactly that, or drag a rectangle over the page and see the size of the image as you drag. With the button still down, the arrow keys move the corner by one pixel, ten with Shift. Escape, right-click or a click on the page's background cancels.
• Entire page (Alt+Shift+F): the page scrolls by itself and is saved whole. Bars that stay in place appear once, and the page goes back to where you were.

Entire page also handles web apps that scroll a panel inside the page, like mail and file managers, and pages taller than one image may be, which it saves as numbered parts.

Files are named after the site and the time, like grabd-example.com-2026-12-19-214005.png. No dialog, no editor.

Want to paste instead? Turn on "Copy instead of save" in the menu, and screenshots go to the clipboard. Chrome asks for your permission first. Pages that need several images are still saved as files.

grabd stays small on purpose:
• No account, no sync, no analytics, no ads.
• No network requests. Your screenshots never leave your computer.
• No access to any site until you click grabd there.

grabd is open source under the MIT license: https://github.com/codecicada/grabd
```

**Category**

Productivity → Tools

**Language**

English

**Graphics**

- Store icon: `public/icons/128.png`
- Screenshots (1280×800): `store/screenshots/menu.png`, `store/screenshots/selection.png`
- Small promo tile (440×280): `store/promo-small.png`

**Homepage URL**

https://github.com/codecicada/grabd

**Support URL**

https://github.com/codecicada/grabd/issues

## Store listing tab, in French

The dashboard's French listing, for Chrome set to French. The name, the category, the graphics
and the addresses are the same as in English; if the dashboard asks for French screenshots,
upload the same pictures. The short description comes from `_locales/fr/messages.json`.

**Short description**

Capturez ce que vous voyez.

**Detailed description**

```text
grabd fait une capture d'écran de l'onglet ouvert et l'enregistre en PNG dans votre dossier Téléchargements. Rien de plus.

Cliquez sur le bouton grabd et choisissez un mode, ou utilisez son raccourci :
• Partie visible (Alt+Maj+V) : ce que la fenêtre affiche.
• Sélection (Alt+Maj+S) : cliquez sur un élément pour capturer exactement celui-ci, ou tracez un rectangle sur la page en voyant la taille de l'image pendant le tracé. Bouton toujours enfoncé, les flèches du clavier déplacent le coin d'un pixel, de dix avec Maj. Échap, un clic droit ou un clic sur le fond de la page annule.
• Page entière (Alt+Maj+F) : la page défile toute seule et est enregistrée en entier. Les barres qui restent en place n'apparaissent qu'une fois, et la page revient là où vous étiez.

Page entière gère aussi les applications web qui font défiler un panneau à l'intérieur de la page, comme les messageries et les gestionnaires de fichiers, ainsi que les pages trop hautes pour une seule image, enregistrées en plusieurs parties numérotées.

Les fichiers portent le nom du site et l'heure, par exemple grabd-example.com-2026-12-19-214005.png. Pas de boîte de dialogue, pas d'éditeur.

Vous préférez coller ? Activez « Copier au lieu d'enregistrer » dans le menu : les captures vont dans le presse-papiers. Chrome vous demande d'abord votre autorisation. Les pages qui demandent plusieurs images sont toujours enregistrées en fichiers.

grabd reste petit, exprès :
• Pas de compte, pas de synchronisation, pas de statistiques, pas de publicité.
• Aucune requête réseau. Vos captures ne quittent jamais votre ordinateur.
• Aucun accès à un site tant que vous n'avez pas cliqué sur grabd sur ce site.

grabd est open source, sous licence MIT : https://github.com/codecicada/grabd
```

## Privacy practices tab

**Single purpose**

grabd saves a screenshot of the current tab, its visible part, a selected area or the entire page, as a PNG in the user's Downloads folder, or copies it to the clipboard when the user turns that on.

**Permission justification**

| Permission | Justification |
|---|---|
| `activeTab` | Captures the tab the user clicked grabd on or pressed a shortcut in, and reads its address for the file name. Granted for that tab only, after the user's action. |
| `downloads` | Saves the PNG to the user's Downloads folder, under a name made of the site and the time. |
| `clipboardWrite` | Optional, requested only when the user turns on "Copy instead of save" in the menu. Writes the PNG of the capture the user asked for to the clipboard. grabd never reads the clipboard, and turning the switch off removes the permission. |
| `scripting` | After the user picks Selection or Entire page, injects grabd's own script into that tab to outline the element under the pointer and draw the selection rectangle, or to scroll the page screen by screen and put it back. No host permissions: it runs only on the tab `activeTab` grants. |

**Remote code**

No, I am not using remote code. All JavaScript ships in the package.

**Data usage**

grabd handles the image of the page the user captures and that page's address, on the
device only: the image goes to a file in Downloads and the address into its name, or the image
alone goes to the clipboard when the user turned copying on. Nothing
is stored by the extension and nothing is sent off the device. The form asks which data
types are collected; declaring **Website content** is the cautious answer, since grabd
makes an image of the page, even though nothing leaves the browser. Leave every other
type unchecked.

Certify all three statements:

- I do not sell or transfer user data to third parties, outside of the approved use cases.
- I do not use or transfer user data for purposes that are unrelated to my item's single purpose.
- I do not use or transfer user data to determine creditworthiness or for lending purposes.

**Privacy policy URL**

https://github.com/codecicada/grabd/blob/main/PRIVACY.md
