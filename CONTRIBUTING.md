# Contributing to grabd

Thanks for helping. grabd is small on purpose, so the most useful contributions keep it
that way: bug fixes, pages that capture badly, clearer wording, better accessibility,
fewer lines.

## Before you start

- **Bugs:** open an issue with the page (or a page like it), the mode, and what the PNG
  shows.
- **Ideas:** open an issue first. Say which of the three modes the idea serves: visible
  part, selection or entire page. A new screen, setting or permission needs a strong
  answer. No editor, no PDF, no upload.
- **Security problems:** do not open an issue. See [SECURITY.md](SECURITY.md).

## Rules every change follows

- **Local only.** No network requests, no remote code, no telemetry. A screenshot goes
  from the tab to a file in Downloads, or to the clipboard when the user turned copying on,
  and nowhere else.
- **Least permissions.** grabd uses `activeTab`, `downloads` and `scripting`, the optional
  `clipboardWrite` once the user turns copying on, and no host permissions. A change that needs another permission says which and why.
- **Inspired by, never copied.** Taking screenshots is common ground; another extension's
  code, UI, wording and assets are not. Do not copy them in.
- **No secrets.** Never commit a key, a `.pem`, a `.env` file or a store credential.
- **Every text in English and French.** A text the user sees goes in
  `public/_locales/en/messages.json` and `public/_locales/fr/messages.json`, in the same
  change; the tests fail when one language lacks it.

## Spec first

Every change starts as an [OpenSpec](https://github.com/Fission-AI/OpenSpec) change in
`openspec/changes/<name>/`, with a proposal, specs and tasks, before any code. The specs
in `openspec/specs/` describe what grabd does today. Project rules for proposals, designs
and tasks are in [openspec/config.yaml](openspec/config.yaml).

The flow is: explore, propose, implement the tasks, open a pull request, CI green,
archive the change, merge. [AGENTS.md](AGENTS.md) has the details.

## Build and test

Needs Node 24 (see `.nvmrc`).

```sh
npm ci
npm test
npm run typecheck
npm run package
```

`npm run package` builds `dist/` and writes `grabd-<version>.zip`. To try your build,
load `dist/` with **Load unpacked** at `chrome://extensions`, and click the reload icon on
the grabd card after each rebuild.

## Pull requests

- One change per pull request, named after its OpenSpec change.
- Tests for new behavior, next to the code (`*.test.ts`).
- CI runs typecheck, tests and the package step; it must be green.
- A release bump updates `package.json`, `public/manifest.json` and `CHANGELOG.md`
  together.

By contributing, you agree that your work is released under the [MIT License](LICENSE)
and that you follow the [Code of Conduct](CODE_OF_CONDUCT.md).
