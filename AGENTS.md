# Working in grabd

grabd is a Chrome extension (Manifest V3) that takes a screenshot of the current tab — the
visible part, a selection or the entire page — and saves it as a PNG. Read
[README.md](README.md) for the product in one page.

## Rules

- **Spec first.** Every change starts as an OpenSpec change in `openspec/changes/`.
  No code lands without a proposal, specs and tasks. Project constraints live in
  [openspec/config.yaml](openspec/config.yaml).
- **Simplicity is the feature.** A change that adds a screen, a setting or a permission
  must say in its proposal why the three capture modes need it. No editor, no PDF, no
  upload.
- **Local only.** No network calls, no remote code, no telemetry. Screenshots go from the
  tab to a file on the user's computer, or to the clipboard when the user turned copying
  on, and nowhere else.
- **Least permissions.** Request only the Chrome permissions a change needs, and name
  them in the proposal. No host permissions, no `debugger`.
- **Inspired by, never copied.** Taking screenshots is common ground. Code, UI,
  wording and assets of other extensions are not. Do not paste them in.
- **Public repository.** Never commit a secret, a store signing key or a `.env` file.

## Layout

| Path | Holds |
|---|---|
| [openspec/specs/](openspec/specs/) | What grabd does today, as requirements |
| [openspec/changes/](openspec/changes/) | Proposed and in-flight changes |
| `.claude/` | OpenSpec commands and skills for Claude Code |

<!-- openspec-steward:begin -->

## [OpenSpec change flow](https://github.com/codecicada/openspec-steward/blob/master/docs/change-flow.md)

From `/start-change` to `/stop-change`: explore -> propose -> apply -> open PR -> verified green -> archive -> verify the apply -> merge when a human asks.
Artifacts follow `openspec/config.yaml`. This repository's own approval rules also bind;
the confirmations of generic OpenSpec skills do not.

<!-- openspec-steward:end -->
