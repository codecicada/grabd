# Proposal

- grabd speaks French when Chrome does, and English otherwise.
- It follows Chrome's own language: no setting.
- No new permission.

## Why

French speakers read the menu, the shortcuts and the store page in English.

## What Changes

- Move the eight visible texts to Chrome's `_locales` files, `en` and `fr`: the menu, the message on protected pages, the shortcut names and the description.
- A test fails when one language lacks a text the other has.
- Add a French store listing.
- The operator proofreads the French before merging.

## Non-goals

- A language setting, or languages beyond these two.
- French README, privacy policy or screenshots.

## Capabilities

### New Capabilities
- `interface-language`

### Modified Capabilities

None.

## Impact

`public/_locales/`, `public/manifest.json`, `src/popup/`, store listing, README and changelog.
