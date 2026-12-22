## ADDED Requirements

### Requirement: Every release is dated
The test suite SHALL fail when a versioned heading of `CHANGELOG.md`, `## [x.y.z]`, has no date as ` - YYYY-MM-DD`, and SHALL name that version. A `## Unreleased` section without a version SHALL be allowed.

#### Scenario: Dated releases
- **WHEN** every `## [x.y.z]` heading ends with a date
- **THEN** `npm test` passes

#### Scenario: Undated release
- **WHEN** the changelog has `## [0.1.0] - Unreleased`
- **THEN** `npm test` fails and names 0.1.0

#### Scenario: Work not yet released
- **WHEN** the newest section is `## Unreleased`, above dated versions
- **THEN** `npm test` passes
