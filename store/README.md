# Store material

Everything the Chrome Web Store dashboard asks for that does not ship in the extension.
None of these files go into the zip.

| File | Used for |
|---|---|
| [listing.md](listing.md) | Text for every field of the Store listing and Privacy practices tabs |
| [screenshots/menu.png](screenshots/menu.png) | Screenshot 1, 1280×800: the grabd menu open over a page |
| [screenshots/selection.png](screenshots/selection.png) | Screenshot 2, 1280×800: a selection being dragged |
| [promo-small.svg](promo-small.svg) | Source of the small promo tile |
| [promo-small.png](promo-small.png) | Small promo tile, 440×280 |
| [sample/index.html](sample/index.html) | The sample page the screenshots are taken on |

The store icon is [public/icons/128.png](../public/icons/128.png): 96×96 artwork with
16px of transparent padding, as the store asks. The privacy policy is
[PRIVACY.md](../PRIVACY.md).

## How the images were made

**Screenshots.** `npm run screenshots` builds grabd and runs
[scripts/store-screenshots.ts](../scripts/store-screenshots.ts), which needs ImageMagick
and a Chrome or Chromium binary in `$CHROME` (default `google-chrome`), run headless at
1280×800, light color scheme, device scale 1. The page is `sample/index.html`, served from
127.0.0.1, so no real site or browsing data appears. The menu is grabd's own built
`popup.html`, told by a stub that the tab is `https://example.com/`, placed under where the
toolbar button sits. The selection is grabd's own overlay, dragged with the mouse. Retake
them when the menu or the overlay changes visibly.

**Promo tile.** Drawn as SVG from the icon's shapes and colors, then rendered:

```sh
magick -background none store/promo-small.svg -flatten -strip PNG24:store/promo-small.png
```

**Icon padding.** The 128px icon is rendered from `assets/icon.svg` at 96×96 and centered
on a transparent 128×128 canvas:

```sh
magick -background none -density 288 assets/icon.svg -filter Lanczos -resize 96x96 \
  -gravity center -extent 128x128 -strip PNG32:public/icons/128.png
```

## Uploading a release

1. Check that `package.json`, `public/manifest.json` and `CHANGELOG.md` name the new
   version, and that its changelog heading is dated (`npm test` fails otherwise); make the
   date the day the release merges.
2. On the merged release commit, run `npm run package` and upload `grabd-<version>.zip` in
   the dashboard.
3. Paste any text from `listing.md` that changed, in English and in the French listing, and
   replace changed images.
4. Submit for review.
5. Tag the release commit `v<version>`, signed, and push the tag.
6. Publish a GitHub release for the tag, named `grabd <version>`, with that version's
   changelog entry as its text and the same `grabd-<version>.zip` attached.
