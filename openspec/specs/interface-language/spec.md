# interface-language Specification

## Purpose

Which language grabd speaks: French when Chrome's display language is French, English otherwise, with no setting, and how both languages are kept complete.

## Requirements

### Requirement: The interface follows Chrome's language
grabd SHALL show its menu, its message on pages Chrome protects, its shortcut names and its description in French when Chrome's display language is French, of any region, and in English for any other language. The name "grabd" SHALL stay the same in both.

#### Scenario: French Chrome
- **GIVEN** Chrome's display language is French
- **WHEN** the user clicks the grabd button
- **THEN** the menu lists "Partie visible", "Sélection" and "Page entière", in that order
- **AND** the switch reads "Copier au lieu d'enregistrer"
- **AND** the menu says it is in French

#### Scenario: French of another region
- **GIVEN** Chrome's display language is Canadian French
- **WHEN** the user clicks the grabd button
- **THEN** the menu is in French

#### Scenario: Protected page in French
- **GIVEN** Chrome's display language is French
- **WHEN** the user clicks the grabd button on a page Chrome does not allow grabd to capture
- **THEN** the menu says "Chrome n'autorise pas les captures d'écran de cette page."

#### Scenario: Shortcuts and description in French
- **GIVEN** Chrome's display language is French
- **WHEN** the user opens Chrome's page of extension shortcuts, or grabd's details
- **THEN** the shortcuts read "Capturer la partie visible", "Capturer une sélection" and "Capturer la page entière"
- **AND** the description reads "Capturez ce que vous voyez."

#### Scenario: Any other language
- **GIVEN** Chrome's display language is German
- **WHEN** the user clicks the grabd button
- **THEN** the menu is in English, and says so

### Requirement: Every text in both languages
Each text grabd shows SHALL exist, not empty, in both English and French.

#### Scenario: Text missing in one language
- **GIVEN** a text exists in English and not in French, or the other way round
- **WHEN** the tests run
- **THEN** they fail and name the text

#### Scenario: Unknown text in the manifest
- **GIVEN** the manifest names a text that the English file does not have
- **WHEN** the tests run
- **THEN** they fail and name the text
