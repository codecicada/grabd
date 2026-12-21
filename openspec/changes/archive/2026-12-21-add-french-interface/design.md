# Design

Motivation: see proposal.md. Behaviour: see specs/interface-language/spec.md. Each decision below is a short ADR.

Seam: `src/popup/render.ts` — every menu text is already set there, in one function; `public/manifest.json` holds the shortcut names and the description.

## 1. Chrome's own `_locales` files

**Context.** Chrome picks an extension's texts from `_locales/<locale>/messages.json` by its own display language, falling back from `fr_CA` to `fr` and then to `default_locale`. The manifest takes them as `__MSG_name__`; pages and the worker call `chrome.i18n.getMessage`. Vite copies `public/` into `dist/` as it is.

**Decision.** `public/_locales/en/messages.json` and `public/_locales/fr/messages.json`, with `default_locale: "en"`. The manifest's description and the three shortcut names become `__MSG_…__`; the name stays "grabd". Needed by "French Chrome" and "Any other language".

**Consequences.** The Chrome Web Store reads the French description from the package. A third language is one more folder.

**Alternatives.** A language setting in the menu: a setting the three modes do not need. Rejected. `navigator.language` in the popup: the manifest's texts could not follow it. Rejected.

## 2. Texts are named by a typed key

**Context.** `getMessage` returns an empty string for a key no file has, and nothing fails.

**Decision.** One function, `text(key)` in `src/popup/text.ts`, whose key type is the keys of the English file. The type check then refuses an unknown key. Needed by "Every text in both languages".

**Consequences.** The English file is the list of texts; the French file must match it, which a test checks.

**Alternatives.** Plain strings to `getMessage`: a typo shows an empty button. Rejected.

## 3. A test holds the two files together

**Context.** A text added in English only would show in English to French users, silently.

**Decision.** A test reads both files and fails on a key that one has and the other lacks, on an empty text, and on a `__MSG_…__` in the manifest that the English file lacks. Needed by "Every text in both languages".

**Consequences.** Adding a text means writing it in both languages in the same change.

**Alternatives.** Check by hand at release: the gap is found by a user. Rejected.

## 4. The menu says which language it is in

**Context.** `popup.html` says `lang="en"`. In French, screen readers would read the French with English sounds. Chrome's `@@ui_locale` gives the display language, which may be one grabd does not have.

**Decision.** Each file has a `lang` text, `en` or `fr`, and the popup sets the page's `lang` from it. Needed by "French Chrome".

**Consequences.** The `lang` always matches the texts shown.

**Alternatives.** `@@ui_locale`: a German Chrome would mark English text as German. Rejected.

## 5. The French follows Chrome's own

**Context.** Chrome's French interface says "vous" and names actions with an infinitive.

**Decision.** "vous" in the description and the store text; an infinitive for each shortcut, "Capturer la partie visible"; nouns for the modes, "Partie visible". Claude writes the French; the operator proofreads it before the merge. Needed by "French Chrome".

**Consequences.** The French reads like the browser around it.

**Alternatives.** "tu": unlike Chrome. Rejected.
