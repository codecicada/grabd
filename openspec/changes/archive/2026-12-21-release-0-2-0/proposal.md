# Proposal

- grabd 0.2.0: copying, clicking an element, the selection's size, the arrow keys and French.
- The changelog dates every release; a test now fails when one is left undated, as 0.1.0 was.
- No new permission, no behaviour change.

## Why

Five merged changes reach no user until the store serves a new version.

## What Changes

- Version 0.2.0 in `package.json`, its lock file and the manifest.
- `CHANGELOG.md`: date 0.1.0 and 0.2.0.
- `store/README.md`: the upload steps add the signed tag and the GitHub release.
- Check that an update from 0.1.0 brings no new permission warning.

## Non-goals

- Uploading, tagging or publishing: after the merge, each on the operator's word.
- The `/grabd` page: its own change, once the store approves.

## Capabilities

### New Capabilities

None.

### Modified Capabilities
- `release-packaging`

## Impact

Version files, changelog, `store/README.md` and a test.
