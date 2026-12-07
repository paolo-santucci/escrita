# Italian localization and Revision Lens: delivery report

Date: 2026-12-07. Branch: `feature/italian-localization`. Base: `main` at
`c6afef4891ae1079c8db5abbc1273de1e3f7b402` (the merge base; the branch is 26 commits
ahead). The reference commit named in the brief, `89e6dd0`, is the last commit of the
previous implementation pass on this branch, not a `main` commit. No merge, no release,
no change to `main`, and no write into the production vault or the author's manuscripts.

The linguistic evidence, corpus provenance and limits are in
[`ITALIAN-NLP-AUDIT.md`](ITALIAN-NLP-AUDIT.md). The by-hand acceptance checklist is
[`TEST-ITALIAN.md`](TEST-ITALIAN.md). This page is the delivery summary: what was
checked, what was corrected, what is still open, and where the installable package is.

## 1. Verification actually run

Both the container's Node 24.18.0 and Node 20.20.2 (the version CI pins) were used.
No check below is simulated or inferred.

| Command | Node 24 | Node 20 |
|---|---|---|
| `npm ci` | passed | n/a (install done once) |
| `npm run lint` | zero warnings | zero warnings |
| `npm run typecheck` | passed | passed |
| `npm test` | 252 files, 5,905 passed, 1 skipped, 0 failed | same |
| timing project | 10 passed, 1 skipped | same |
| `npm run build` | passed | passed |
| `npm run test:bundle` | 4/4 | 4/4 |
| `node scripts/evaluate-italian.mjs /tmp/opencode/escrita-italian-oracle` | 37,426/37,426 exact Snowball agreement; pinned expectations ok | same |

The full suite includes the earlier English and Brazilian Portuguese tests. No test was
removed, disabled or weakened. The Node 20 run used `npx node@20` to execute the project's
own `tsc`, `eslint`, `vitest` and `esbuild` entry points.

Performance: an Italian full lens pass on about 9,400 words took 24–39 ms per pass in the
local container (Node 24). The stemmer is memoized; no quadratic work was introduced.
Dialogue, rhythm and readability keep their existing linear passes.

Offline: no network API was added. `tests/no-network.test.ts` passes against the built
`main.js`, and the built bundle was produced with the existing esbuild pipeline.

## 2. Corrections introduced in this review

The first pass on the branch had the Italian dictionaries and the main locale plumbing.
This review found and fixed the following.

### False positives that are now covered by tests

- **Gerunds.** Italian first-person present forms of `-ere` verbs (`vendo`, `prendo`,
  `scendo`, `attendo`, `difendo`…) and nouns/adjectives in `-ando`/`-endo` (`blando`,
  `brando`, `educando`, `laureando`, `dottorando`, `referendo`) were marked as gerunds.
  They are now exceptions. Music terms used as nouns (`crescendo`, `glissando`,
  `accelerando`…) are exceptions too. `morendo` and `stringendo` stay flagged because
  their gerund reading is common.
- **Adverbs and named exceptions.** `quando`, `comando`, `secondo`, `stupendo` and
  `clemente` are explicitly tested as neither gerunds nor adverbs. The `-mente` rule keeps
  its non-adverb exceptions.
- **Names.** Sentence-initial `Mario`/`Maria` no longer echo each other when no names list
  exists: capitalised Italian pairs that differ only in the final vowel are kept apart.
  The earlier occurrence stays in the window, so a later `Mario` is still found; a
  `Maria` immediately after `Mario` is conservatively skipped, including a following
  `Maria`, which is the accepted price of not conflating the two names. `d'Andrea`/`L'Andrea`/`un'Elena` are read through their tails; `D'Angelo` and
  registered `L'Aquila`, `Dell'Olio`, `Gabriele d'Annunzio` stay whole. `Gabriele
  d'Annunzio` remains one name run. The independent review also found that capital
  `D'Andrea`, `D'Angelo` and `D'Elia` were flagged as variants of the listed first names
  `Andrea`, `Angelo` and `Delia`; an elided-surname guard now keeps them apart.
- **Syllables.** `regia`/`regie` were wrongly listed as three syllables; standard Italian is
  *rè-gia* (two). The exact exception was removed and pinned by a test. A second review
  found the mirror-image gap: the glide rule undercounts `due`, `bue`, `mie`, `zie`,
  `sue`, `tue`, `poesie`, the tonic `-ia` nouns (`compagnia`, `cortesia`, `fantasia`,
  `polizia`, `armonia`, `ironia`, `teoria`, `batteria`, `gelosia`, `follia`, `pazzia`,
  `malinconia`) and `biologia`/`filosofia`/`economia`/`democrazia`/`psicologia`/`geografia`,
  plus `diario`/`cliente`. Those exact entries are now pinned. Gulpease is unaffected:
  it uses letters, words and sentences, not syllables.

### Localization and text correctness

- **Threads sample.** The empty threads panel showed the English sample in an Italian
  vault. It now uses `la domanda`, with English only as the fallback for unsupported
  locales.
- **Plural agreement.** `Manca 1 giorno` / `mancano N parole` are now correct in the
  pacing messages; the setup summary no longer says `Creati … e modificate …` when the
  count is one.
- **Persistence.** A partial `data.json` with `defaultsLanguage: "it"` or `"pt-BR"` but
  no `stages` was migrated from the English stage words, which then overrode the
  language set. Migration now uses the install's stage set; English and legacy installs
  keep the old behavior. This was found by the independent test suite.
- **Number formatting.** `fmt`, the explorer and the export count ask for grouping
  explicitly. Italian CLDR leaves four-digit numbers ungrouped (`9000`); Italian prose and
  the guides write `9.000`. English and Portuguese output is unchanged.
- **Italian description text.** The generic Italian gerund description no longer mentions
  the Portuguese `vou estar ligando`; the dialogue-dash description includes Italian;
  `lens.notice.notName` no longer forces a masculine participle on a word.
- **Abbreviations.** Italian sentence segmentation now covers `cfr.`, `p.es.`, `tab.`,
  `lett.`, `cit.`, `ibid.`, `sez.`/`sezz.`, `sec.`/`secc.`, `min.`, `max.`, `cell.`,
  `fax.`, editorial and military titles, and `gen.`…`dic.`. The test that matters is
  `dott. Rossi` / `sig.ra Bianchi` (a title followed by a capital); the numeric
  continuations (`12 gen. 2026`, `pag. 12`, `fig. 3`) are checked not to split, but they
  would also be safe without the abbreviation list because the next character is a digit.
- **Dialogue.** The Italian fixture is now analysed with the guillemets style it uses;
  the dialogue share is 8 words, not zero. The Italian guide explains the quote-style
  setting.
- **Stop words.** Common function words (`secondo`, `perciò`, `tuttavia`, `eppure`,
  `pertanto`, `comunque`, `sebbene`, `qualora`, `allorché`, `laddove`, `finché`,
  `mediante`, `tramite`, `attraverso`, `entro`, `oltre`, `presso`, `ove`, `onde`, `ecco`,
  `po`, `ciò`, `codesto`/`costui`/`colui`/`esso`, `qualche`, `alcuno`/`ognuno`, weak
  pronouns) no longer count as echoes. The independent review found surface-only gaps:
  `dove`, `tanto`/`quanto` and their inflections, `meno`, `fino`/`sino`, `sola`/`soli`,
  `propria`/`propri`/`proprie`, `stessi`/`stesse`, `ciascuna`, `nessuna`, the `dare`
  forms, `ovvero`, `ossia`, `bensì`, `anziché` and `costoro` are now listed. `sole`
  stays content, so a repeated `sole` is still an echo.

### Export and packaging

- The Italian A4 manuscript preset was exercised in Markdown, DOCX and EPUB tests:
  `Capitolo n: title`, `di {name}`, `FINE`, `Indice`, `Inizio del contenuto`,
  `dc:language`/`w:lang` `it`, `(IT)` in the file name and `9.000` grouping.
- The Snowball Italian algorithm is BSD-3-Clause. Its copyright notice now ships in
  `THIRD_PARTY_NOTICES.md` and in the banner of the built `main.js`.

### Tests and documentation added

- `tests/lens-italian.test.ts`: full fixture counts, exact offsets, Gulpease raw score,
  dialogue share, gerund/adverb/name/syllable regressions, function-word echoes.
- `tests/lens-italian-audit.test.ts`: hand-labelled stem families, measured under/over
  stemming, curated echo precision/recall, abbreviation segmentation, documented
  ordinary-prose homographs (`casa`/`caso`, `volto`/`volta`, …).
- `tests/lens-italian-review.test.ts` (36 tests) and `tests/export-italian-review.test.ts`
  (13 tests): independent review suites for locale/persistence, dictionaries,
  tokenization, names, syllables, Gulpease, Markdown masks and Italian export metadata.
- `tests/i18n-italian.test.ts`: direct Italian `fmt`/`plural` behavior (`9.000`,
  `1 parola`/`2 parole`).
- `tests/export-*`: Italian preset coverage in Markdown, DOCX, EPUB and file names.
- `tests/fixtures/lens/italian-pairs.json` and `scripts/evaluate-italian.mjs`: reproducible
  offline evaluation with pinned corpus hashes.
- `docs/ITALIAN-NLP-AUDIT.md`, `docs/TEST-ITALIAN.md`, `docs/PLAN-ITALIAN.md`,
  `docs/ARCHITECTURE.md`, `CONTEXT.md`, `README.md` and the eight Italian guide pages.

## 3. Installable package

- Path: `dist/escrita-1.3.1-italian.zip` (not committed; `dist/` is ignored).
- Contents: `main.js`, `manifest.json`, `styles.css`; no `data.json`. Verified with
  `unzip -l` and by comparing the archived `main.js` SHA-256 with the built one.
- Size: 1,843,779 bytes (the three files, STORE method, deterministic timestamps).
- SHA-256 of the ZIP: `a5931ff68886b1eb38368ae3fca5e93a7a2dba796ca3e1354be4d6f1df0c3f40`.
- Built from `manifest.json` version `1.3.1`, `minAppVersion` `1.13.0`.
- Reproducible: `npm run build && npm run package -- italian`. `scripts/package.mjs`
  refuses missing inputs, a manifest/package/versions mismatch, or a `main.js` older
  than `src/`; it writes exactly the three files with fixed entry order and timestamps
  and prints the SHA-256. Run `npm run package` without the label for a generic name.

The manifest version is still **1.3.1**, the same as the shipped release. This branch was
deliberately not versioned or released: a version bump (`npm version …`) and the ROADMAP
and changelog entry are release-time work, not part of the manual acceptance package.

Manual install: copy the three files into `<test vault>/.obsidian/plugins/escrita/`,
reload Obsidian, enable Escrita, and keep the vault's existing `data.json`. Do not copy
the package over the production vault.

## 4. Known limits and open problems

1. **Stemming is not lemmatization.** Snowball keeps homographs together
   (`porta`/`porto`, and in ordinary prose `casa`/`caso`, `volto`/`volta`,
   `colpo`/`colpa`, `parte`/`parto`, `modo`/`moda`, `torto`/`torta`, `corso`/`corsa`)
   and misses irregular families (`uomo`/`uomini`, `andare`/`andando`). The echo rule
   can still flag the former and miss the latter; these pairs are pinned as documented
   false positives.
2. **Pair-level evaluation.** The 40 + 40 challenge set is type-unweighted and
   adversarial; 81.8% precision and 90.0% recall are not claims about a full novel.
3. **Precision-first gerund rule.** `vendo`, `prendo`, `crescendo`, `glissando` and the
   other listed forms are never marked; a genuine gerund with one of those exact surface
   forms is missed. This is deliberate.
4. **Name handling is conservative.** A sentence-initial capital bare `D'Angelo` is
   skipped by the name-run rule; an explicitly registered spelling still matches. The
   fuzzy name rule and the echo guard are Italian-only; elided surnames (`D'Andrea` vs
   `Andrea`, `D'Elia` vs `Delia`) are no longer flagged.
5. **Gulpease and ASW are different measures.** Gulpease uses the published formula and
   letters/words/sentences; syllable errors do not affect it. The syllables-per-word
   figure is heuristic and still undercounts the tonic `-ia` class beyond the exact table
   and word-initial `i`+vowel hiatus (`triangolo`, `priorità`, `eroina`). It is a
   reading-accessibility estimate, not literary quality.
6. **Grouped numbers are two tokens.** `9.000` counts as `9` + `000` for words and for
   Gulpease's denominator; letters are unaffected. Changing the shared word rule would
   change English and Portuguese counts, so it is documented.
7. **Italian guide scope.** The Italian user guide now covers every page: getting started,
   features and settings, writing, tracking, revision, publishing, screenplays and the
   world. The English and Brazilian Portuguese guides remain available. All in-app
   strings, the setup, the defaults and the export preset are Italian.
8. **Manual Obsidian pass still required.** UI in a real vault, Markdown masks, navigation
   to marks, export files opened in Word/EPUB readers, persistence across restart and the
   mobile-safe checks need a human. The phone gate remains waived, as before.

## 5. Manual acceptance

Use `docs/TEST-ITALIAN.md`. It has the build commands, the install note for the ZIP, the
checklist (including the new false-positive cases, guillemets dialogue, number grouping
and export metadata) and the limits to confirm by hand. Stop here until that pass is done:
no merge and no release were performed.
