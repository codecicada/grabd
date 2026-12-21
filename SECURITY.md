# Security policy

## Supported versions

Only the latest version published on the Chrome Web Store gets fixes.

## Reporting a vulnerability

Please report privately, not in a public issue:

1. Go to <https://github.com/codecicada/grabd/security/advisories/new>.
2. Describe the problem, the steps to reproduce it, and what an attacker could do.

The maintainer aims to answer within a week. Once a fix ships, the advisory is published and
credits you unless you ask otherwise.

## Scope

grabd captures the tab the user calls it on, saves a PNG to Downloads, or copies it to the
clipboard when the user turned copying on, stores nothing and makes no network request. Reports that matter most: a way for a web page or another
extension to trigger a capture, read a capture, or run code in grabd's worker; a capture
of a tab the user did not call grabd on; a page left changed after a capture; or any
request grabd sends off the device.
