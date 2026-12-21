# Tasks

## 1. Texts

- [x] 1.1 Add `test/locales.test.ts`: both `public/_locales/*/messages.json` files exist, have the same keys, and no empty text; every `__MSG_…__` in `public/manifest.json` is a key of the English file.
  - tdd: yes — new behaviour
  - Acceptance: "Text missing in one language" and "Unknown text in the manifest" pass; the test names the key at fault.
  - red: `npm test` → `× come in English and French`: `expected [] to deeply equal [ 'en', 'fr' ]`, and `× cover every text the manifest names`: `expected 0 to be greater than 0`. Also checked after 1.2: with `commandEntire` taken out of the French file the test fails with `fr lacks commandEntire`, and with `__MSG_commandWhole__` in the manifest it names `commandWhole`.
- [x] 1.2 Write `public/_locales/en/messages.json` and `public/_locales/fr/messages.json`: `lang`, the three modes, the copy switch, the protected-page message, the three shortcut names and the description. In `public/manifest.json`, set `default_locale` to `en` and use `__MSG_…__` for the description and the shortcuts.
  - tdd: no — data, held by the test of 1.1, which goes green here
  - Acceptance: 1.1 passes; the English texts are the ones the specs quote today.
  - Result: 1.1 passes; the English texts are unchanged.
- [x] 1.3 Add `src/popup/text.ts`, `text(key)` over `chrome.i18n.getMessage` with the keys of the English file as its type, and use it for every text in `src/popup/render.ts`. Tests in `src/popup/render.test.ts` stub `chrome.i18n` with either file.
  - tdd: yes — new behaviour
  - Acceptance: "French Chrome" and "Protected page in French" pass against the French file, and the English tests pass unchanged against the English one; an unknown key fails `npm run typecheck`.
  - red: `npm test` → `× names the modes and the copy switch in French`: `expected [ 'Visible part', 'Selection', …(1) ] to deeply equal [ 'Partie visible', 'Sélection', …(1) ]`, and `× says in French why a protected page cannot be captured`. Also checked: `text("blockd")` fails `npm run typecheck` with `TS2345`.
- [x] 1.4 In `src/popup/popup.ts`, set the page's `lang` from the `lang` text.
  - tdd: yes — new behaviour
  - Acceptance: `lang` is `fr` with the French file and `en` with the English one.
  - red: `npm test` → `× is marked English in an English Chrome, and French in a French one`: `expected '' to be 'en'`

## 2. Text outside the extension

- [x] 2.1 In `store/listing.md`, add the French short and detailed descriptions for the dashboard's French tab, and say which screenshots it uses.
  - tdd: no — store text
  - Acceptance: the French says what the English says, with the same shortcuts, and fits the store's limits.
- [x] 2.2 `README.md` and `CHANGELOG.md` under Unreleased mention French; `CONTRIBUTING.md` says a new text goes in both files.
  - tdd: no — documentation
  - Acceptance: each file says it.

## 3. Verify

- [x] 3.1 `npm run typecheck`, `npm test` and `npm run package` pass, and the zip holds both `messages.json` files.
  - tdd: no — the checks themselves
  - Acceptance: all three exit 0; `unzip -l` lists `_locales/en/messages.json` and `_locales/fr/messages.json`.
  - Result: all three exit 0, 183 tests; the zip holds 11 files, both `messages.json` among them, and the built menu code holds none of the texts. `scripts/store-screenshots.ts` stubs `chrome` for the menu, so its stub now gives the English texts; `npm run screenshots` then wrote both store pictures with 0 pixels different from before.
- [x] 3.2 Run the build in headless Chrome with `--lang=fr`, `--lang=fr-CA` and `--lang=de`: read the menu's texts and `lang`, the protected-page message, the shortcut names from `chrome.commands.getAll` and the description from `chrome.management.getSelf`.
  - tdd: no — a check of the built extension
  - Acceptance: French for both French runs, English for German.
  - Result (2026-12-21): headless Chrome 159 with the build loaded unpacked. With `--lang=fr`, the menu read "Partie visible", "Sélection", "Page entière", "Copier au lieu d'enregistrer" and "Chrome n'autorise pas les captures d'écran de cette page.", with `lang="fr"`; `chrome.commands.getAll` gave "Capturer la partie visible", "Capturer une sélection" and "Capturer la page entière"; `chrome.management.getSelf` gave "Capturez ce que vous voyez." and the name "grabd". With `--lang=de`, all of it was English and `lang="en"`. With `--lang=fr-CA` everything was French too, but Chrome reported its language as `fr`, so the fall-back from a regional French to `fr` was not itself exercised.
- [x] 3.3 By hand, the operator starts Chrome in French on Linux (`google-chrome --lang=fr`) with `dist/` loaded unpacked, reads every French text, menu, shortcuts and store listing, and corrects what reads wrong.
  - tdd: no — a proofreading
  - Acceptance: the operator approves the French as it stands in the branch.
  - Result (2026-12-21): the operator read the French, the nine texts of the extension and the
    French store listing, and answered "French reads right". Nothing was changed, so the spec's
    quoted French stands, with the shortcuts written "Alt+Maj+V" and ordinary spaces before
    colons and inside « ».
- [x] 3.4 Every CI check is green on the pull request.
  - tdd: no — the CI run is the check
  - Acceptance: each check by name passes on the head commit.
  - Result (2026-12-21): on pull request #14, head `3a09464`, the one required check `ci` reads
    success and the merge state is CLEAN.
