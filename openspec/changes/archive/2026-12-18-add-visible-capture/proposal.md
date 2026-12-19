# Proposal

- Capture the visible part of a tab from the toolbar menu or Alt+Shift+V.
- Save it to Downloads as `grabd-<site>-<date>-<time>.png`.
- Ship as a TypeScript + Vite MV3 extension with tests and CI.

## Why

grabd has no code yet. The visible part is its simplest mode; the other two build on it.

## What Changes

- Toolbar menu with one mode, "Visible part", greyed out on blocked pages.
- Alt+Shift+V captures without the menu; a blocked page shows a "!" badge.
- Scaffold: TypeScript, Vite, Vitest, GitHub Actions CI.

## Non-goals

- Selection and entire page (next changes).
- Editor, PDF, upload, settings, store packaging.

## Capabilities

### New Capabilities

- `page-capture`: starting a capture from the menu or a shortcut.
- `screenshot-saving`: turning a capture into a named PNG in Downloads.

### Modified Capabilities

- None.

## Impact

New source, build and CI. Permissions: `activeTab` (capture the tab and read its address), `downloads` (write the PNG). No host permissions.
