# Italian localization and Revision Lens

## Scope and compatibility
Add `it` (including it-IT automatic detection) as a third locale, independent of the writing language selection. Preserve existing English and Brazilian Portuguese behavior, persisted settings, frontmatter keys, offsets, offline operation, and mobile compatibility. No network services or new runtime dependencies. Use existing TypeScript/Vitest/esbuild architecture. Keep main unchanged; no release or merge before manual Obsidian acceptance.

## Work packages
1. Translate all 22 string dictionaries, preserving keys and interpolation placeholders. Localize setup defaults, generated notes, dates/numbers, export labels and user guide; keep machine-readable IDs stable and existing vault defaults intact.
2. Extend language selection, settings validation and shared name matching. Add Italian stopwords, titles and sentence abbreviations. Keep the shared word-count convention for apostrophes initially; normalize elided articles/prepositions for lexical analysis without changing editor offsets.
3. Add Italian stemmer (conservative, separately tested word and name profiles), adverbs in -mente with exceptions, gerunds in -ando/-endo including enclitics, chains of three gerunds; do not apply Brazilian gerundismo to Italian. No assertion that a gerund is a grammatical error. Localize word-list headings, parser aliases and starter list. Maintain configurable exclusions.
4. Calculate approximate Italian syllables including silent i, qu and common hiatus exceptions. Gulpease = 89 + (300 sentences - 10 letters) / words, using Unicode letters in the same selected prose tokens; keep current minimum 100 words/3 sentences, raw score and clamped 0–100 display. Retain words/sentence and syllables/word. Bands at 40, 60 and 80 indicate reading accessibility, not literary quality. Use existing metrics for dialogue, rhythm, long sentences and name variants.
5. Tests: explicit/auto it and it-IT, existing locales unchanged, settings persistence, dictionary completeness and variable parity, stemming positives/negatives, apostrophes and enclitics, false positives (quando, comando, secondo, clemente), abbreviations, syllables, Gulpease whole document and selection, Markdown masks and offsets. Add original Italian narrative fixture. Run typecheck, lint, unit/timing tests and build, then manual acceptance in Obsidian.

## Acceptance gate
Italian UI with no unexpected English fallbacks; Italian Lens rules work on a narrative sample; switching writing language does not overwrite existing vault configuration; existing English and Portuguese tests pass. Provide build/install instructions and note known heuristic limitations. Do not merge or publish before user acceptance.

## Design decisions
Use existing dispatch tables rather than a broad refactor unless necessary. Italian morphological analysis is heuristic, not a grammar checker or full lemmatizer. Treat name matching conservatively. All new code and documentation for developers in English; user-facing texts in Italian.

The second review (2026-12-07) kept precision over recall for the Italian gerund rule: the
first person present of `-ere` verbs (`vendo`, `prendo`), nouns and adjectives in
`-ando`/`-endo` (`blando`, `educando`) and music terms used as nouns (`crescendo`,
`glissando`) are exceptions; `morendo` and `stringendo` stay flagged because their gerund
reading is common. Italian number formatting asks for grouping explicitly, because CLDR
leaves four-digit numbers ungrouped but Italian prose writes `9.000`. The word stemmer is
the published Snowball algorithm (BSD-3-Clause, notice in `THIRD_PARTY_NOTICES.md`); the
name profile remains Escrita's own. The Italian user guide covers getting started and the
revision lens; the extended guide pages remain in English and Brazilian Portuguese.

Linguistic measurements, corpus provenance and limitations are in `docs/ITALIAN-NLP-AUDIT.md`; the metrics are reproducible with `node scripts/evaluate-italian.mjs [corpus-directory]`.
