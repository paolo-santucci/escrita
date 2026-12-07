# Italian NLP and Revision Lens audit

Date: 2026-12-07. Scope: tokenization, normalization, stemming, stop words, elisions,
enclitics, adverbs, gerunds, repetition, names, segmentation, syllables, Gulpease and
dialogue conventions for the Italian locale. This audit is about linguistic behaviour;
it is not a manual Obsidian acceptance test.

## What was measured

The measurements below separate algorithm agreement from linguistic quality. Agreement
with Snowball is not evidence that a stem is the right linguistic lemma.

| Evaluation | Result | What it proves |
|---|---|---|
| Official Snowball Italian `voc.txt` (37,426 words) against `output.txt` | **37,426 / 37,426 exact (100%)** | The working-tree word stemmer reproduces the published Snowball Italian algorithm on the official vocabulary. It does not prove lemmatization quality. |
| Heuristic at `89e6dd0d9eedb05d36271d2fb69b0995a5690e91`, same corpus | **27,338 / 37,426 (73.0454764%)** | The old hand-written heuristic was the baseline, not the current implementation. |
| Independent 40-pair positive + 40-pair negative challenge set (`tests/fixtures/lens/italian-pairs.json`, SHA-256 `312b3c30113aa796d227a1c994286449da6c7dc4252cd8fa8f0caa12b5178048`) | Word stems: 36/40 positive pairs, 31/40 negative pairs; echo rule: 36 TP, 4 FN, 8 FP, 32 TN (precision 81.8%, recall 90.0%, F1 85.7%) | Homograph and irregular-verb limitations remain. These are pair-level, type-unweighted results, not accuracy on running prose. |
| Hand-labelled narrative for echo precision/recall | 3 expected echoes, 3 found, 0 false positives, 0 misses (precision 1.0, recall 1.0) | Small, deterministic regression set only; not a broad claim. The same set contains `c'era`, `d'Andrea`, `Mario`/`Maria`, `casa`/`case` and `l'amore`/`amori`. |
| `tests/fixtures/lens/racconto.it.md` | 149 words, 15 sentences, 3 echo, 2 adverb, 8 gerund (6 bases + 2 chains), 2 crutch, 0 long; 315 syllables, Gulpease raw 70.74496644295303, band "easy" | The Italian rule set runs on the committed narrative fixture with exact offsets. |
| Italian full lens pass, ~9,400 words (the fixture repeated) | 24–39 ms per pass in the local container (Node 24) | No quadratic work; the Snowball stemmer is memoized like the other profiles. This is a development measurement, not a CI budget. |
| Syllable spot checks | `paio` 2, `noia` 2, `operaio` 4, `maiale` 3, `aiuto` 3 | Strong-vowel + glide + vowel sequences are no longer undercounted. |

The 40+40 challenge set is deliberately small and contains ambiguous noun senses. It is
an adversarial challenge corpus, not a truth corpus and not representative of prose
prevalence. Examples of retained overstemming: `porta`/`porto`, `collo`/`colla`, `pala`/`palo`, `botte`/`botto`,
`amare`/`amaro`, `mente`/`mentire`, `sole`/`solo`, `sale`/`salire`, `fondo`/`fondere`.
Examples of retained understemming: `uomo`/`uomini`, `andare`/`andando`,
`fare`/`facendo`, `dire`/`dicendo`. `sole`/`solo` is suppressed by the stop-word list in
the echo rule, but the underlying stems still collide.

## Official corpus provenance

- Source: [vocabulary](https://raw.githubusercontent.com/snowballstem/snowball-data/3f678e800345cc419d26faeff94eb7e7bab668f2/italian/voc.txt)
  and [expected stems](https://raw.githubusercontent.com/snowballstem/snowball-data/3f678e800345cc419d26faeff94eb7e7bab668f2/italian/output.txt).
- `snowball-data` Italian data commit:
  `3f678e800345cc419d26faeff94eb7e7bab668f2`.
- SHA-256 `voc.txt`:
  `8081c7fd8cc1bb0608b504c3a9fb2e7697c4e00457be2db693bd5ca3fad641da`.
- SHA-256 `output.txt`:
  `88ed5959a10f38231f5872d0a9712283f3dbf6ca123282976dacdaf6ed8426b6`.
- Files: 37,426 lines each. The corpus is not added to the repository; it was read from
  `/tmp/opencode/escrita-italian-oracle/` for this audit.
- Licence: the corpus uses BSD-3-Clause (Dr Martin Porter, Richard Boulton), as
  specified in its [COPYING file](https://raw.githubusercontent.com/snowballstem/snowball-data/3f678e800345cc419d26faeff94eb7e7bab668f2/COPYING),
  accessed 2026-12-07.

The official algorithm reference is
<https://snowballstem.org/algorithms/italian/stemmer.html> (accessed 2026-12-07). The current spec includes
the Snowball 3.0 `divan` RV exception and the Snowball 3.1 elision step.

## Reproducing the measurements

The developer-only harness is committed; it has no runtime role and no new dependency.

```sh
# Challenge set only: stem quality, echo confusion matrix, pinned expectations
node scripts/evaluate-italian.mjs

# Also check the official corpus in a local directory holding voc.txt and output.txt
node scripts/evaluate-italian.mjs /path/to/italian-corpus
```

`scripts/evaluate-italian.mjs` bundles the pure TypeScript sources in memory with the
existing `esbuild` dev dependency, imports the bundle from a data URL, and never uses the
network, git, or Obsidian. With a corpus directory it verifies both pinned SHA-256 hashes
and every line before reporting agreement, so a different corpus fails loudly.
`tests/fixtures/lens/italian-pairs.json` records the challenge pairs with their scope
statement: type-unweighted, adversarial, and not representative of prose prevalence.

## Changes made

### Stemming and lexical forms

- `src/core/stem/it.ts`: kept the inherited Snowball word algorithm. Split the elision
  sets: `stemIt` uses the published Snowball set, while `italianLexicalWord` keeps the
  lens-only `coll'` convenience. Re-measured parity after the split: **37,426 / 37,426**.
- Added `italianNameElisionTail` for `d'Andrea`, `L'Andrea`, `un'Elena`, `all'Andrea`.
  It accepts lowercase bare `d/m/s/t/v` and case-insensitive unambiguous articles and
  prepositions. A capital bare `D'` is left whole, preserving `D'Angelo` and `D'Andrea`
  as surnames.
- `italianGerundBase` remains the shared enclitic reducer for `leggendolo`,
  `chiedendosi`, `stringendo`, `facendolo`.

### Stop words and repetition

- `src/core/stem/stopwords.ts`: added `ed`/`od`, `affinché`/`benché`/`purché`/`giacché`/
  `siccome`, frequent adverbs (`quasi`, `appena`, `insieme`, `forse`, `invece`,
  `proprio`, ...), and elided `c'è`, `c'era`, `c'erano`, `c'ero`, `c'eri`,
  `c'eravamo`, `c'eravate`. This removes the `C'era ... C'era` false echo without
  touching the Snowball core.
- `src/lens/rules-stem.ts`: echo and fuzzy-name rules now use an Italian lexical view.
  `d'Andrea`/`L'Andrea` are suppressed when Andrea is known or inferred; `l'amore` and
  `amori` still share an echo key. A final-vowel-only guard keeps `Mario`/`Maria` and
  similar Italian name pairs apart in the fuzzy name rule. The independent review found
  a second case: capital `D'Andrea`, `D'Angelo` and `D'Elia` were flagged as variants of
  the listed first names `Andrea`, `Angelo` and `Delia`, because inserting `d'` is within
  the fuzzy distance. An elided-surname guard now keeps them apart. These guards are
  Italian-only; English and Portuguese contracts are unchanged.
- `src/lens/rules-words.ts` and `src/lens/analyze.ts`: automatic name inference
  (`inferredNames`) also reads the capitalized tail of an Italian elided token, so a
  repeated `d'Andrea` is protected with no names list at all. The extra language
  parameter defaults to null, which keeps the English and Portuguese path unchanged.

### Names and segmentation

- `src/core/name-runs.ts`: an elided token such as `d'Andrea` or `L'Andrea` that starts a
  run produces a run for the tail with the tail's exact offsets. An elided article
  already counts as the leading stop word, so a sentence-initial `L'Andrea` is not
  silently skipped. Inside a run the written token is kept, so `Gabriele d'Annunzio`
  stays one run instead of splitting at the apostrophe. `D'Angelo` stays a whole
  literal run. The later review found two more cases: capital `Dell'Olio`/`Dall'Acqua`
  are surnames too, so only lowercase `dell'`/`dall'` yield a lexical tail; and `dello`
  is a name joiner (`Palazzo dello Sport`). `NameRun.written` now carries the written
  slice, so the new-name rule can check a registered `L'Aquila`/`Dell'Olio` against
  `Aquila`/`Olio`.
- `src/core/names.ts`: the shared matcher keeps the written token as the primary unit and
  adds the elided tail as a lexical alternate. An exact registered `L'Aquila`,
  `Dell'Olio` or `Gabriele d'Annunzio` still matches exactly and wins over the
  alternate; `d'Elena` can still resolve to the registered Elena. The occurrence keeps
  the document's own offsets. Capital bare `D'Angelo` is never split. Other languages
  take the old path.
- Dialogue and abbreviation handling needed no code change: the fixture exercises
  `«...»`, the em dash, `dott.` and `A un tratto`; all offsets remain UTF-16 offsets
  into the document mask.

### Syllables, Gulpease and lexicon

- `src/lens/italian-syllables.ts`: strong vowel + `i`/`u` + vowel now splits before the
  glide (`pa-io`, `no-ia`, `o-pe-ra-io`). A small exact table covers unmarked stressed
  `ì` before a final vowel (`Ma-rì-a`, `Lu-cì-a`, `far-ma-cì-a`, `nos-tal-gì-a`);
  `storia`, `spiaggia` and `camicia` stay two, two and three. Unmarked stress outside
  that table remains heuristic. The independent review found a second class the glide
  rule undercounts: `due`, `bue`, `mie`, `zie`, `sue`, `tue`, `rio`, `pio`, `poesie`,
  the tonic `-ia` nouns (`compagnia`, `cortesia`, `fantasia`, `polizia`, `armonia`,
  `ironia`, `teoria`, `batteria`, `gelosia`, `follia`, `pazzia`, `malinconia`) and the
  `-logia`/`-grafia`/`-crazia` words (`biologia`, `filosofia`, `economia`, `democrazia`,
  `psicologia`, `geografia`), plus `diario`/`cliente`. They are now exact entries; the
  table is data, not a new suffix rule that would also break `Germania` or `Antonia`.
- `src/lens/readability.ts` was not changed: Gulpease keeps its published formula,
  `MIN_WORDS = 100`, `MIN_SENTENCES = 3`, raw score and clamped display. Counted letters
  come from the same selected prose tokens (`\p{L}`), so Markdown masks and selections
  keep their offsets.
- `src/lens/lexicon.ts`: added `dividendo`, `reverendo` and `rimando` to the Italian
  gerund exceptions. `rimando` is genuinely ambiguous (gerund of `rimare` and noun); it
  is suppressed deliberately in favour of fewer false positives. The second review pass
  (2026-12-07) found that ordinary narration produced false gerund marks: the first person
  present of `-ere` verbs whose stem ends in `-nd-` (`vendo`, `prendo`, `scendo`, `attendo`,
  `difendo`…) and nouns/adjectives in `-ando`/`-endo` (`blando`, `brando`, `educando`,
  `laureando`, `dottorando`, `referendo`, maths terms) all end like a gerund. Those forms
  and the music terms that are nouns in prose (`crescendo`, `glissando`, `accelerando`…)
  are now exceptions. `morendo` and `stringendo` stay flagged: they are common gerunds too.
- `src/core/stem/stopwords.ts`: the second pass also added `secondo`, `perciò`, `tuttavia`,
  `eppure`, `pertanto`, `comunque`, `sebbene`, `qualora`, `allorché`, `laddove`, `finché`,
  `dacché`, `mediante`, `tramite`, `attraverso`, `entro`, `oltre`, `presso`, `ove`, `onde`,
  `ecco`, `po`, `ciò`, `codesto`/`costui`/`colui`/`esso`, `qualche`, `alcuno`/`ognuno` and
  the remaining weak pronouns. These are ordinary function words; echoing them is noise.
- The independent NLP review found surface-only gaps in the same list: `dove`, `tanto`/
  `tanta`/`tanti`/`tante`, `quanto`/`quanta`/`quanti`/`quante`, `meno`, `fino`/`sino`,
  `sola`/`soli`, `propria`/`propri`/`proprie`, `stessi`/`stesse`, `ciascuna`, `nessuna`,
  the `dare` forms, `ovvero`, `ossia`, `bensì`, `anziché` and `costoro` were still
  echoed. They are now stop words. `sole` stays content (the noun), so a repeated `sole`
  is still an echo; `soli` is the adjective/pronoun and is suppressed. The last pass
  also added `è`, `fa`, `sa`, `so`, `dà`, `do` and `ce`, because a sentence-initial
  `È Maria a parlare.` lost the name run: the run rule only drops a leading stop word.
- `src/core/name-titles.ts`: dotted Italian titles tokenize as `Dott` + `ssa` and
  `Sig` + `ra`/`na`; the fragments `ssa`, `ra`, `na` are now title words, so a
  `Dott.ssa Maria` entry derives `Maria`, not `ssa`.
- `src/core/sentences.ts`: the Italian abbreviation list now covers `cfr.`, `p.es.`,
  `tab.`, `lett.`, `cit.`, `ibid.`, `sez.`/`sezz.`, `sec.`/`secc.`, `min.`, `max.`,
  `cell.`, `fax.`, military and editorial titles, and the month abbreviations
  (`gen.`…`dic.`). A test keeps "il 12 gen. 2026" and "pag. 12 e fig. 3" inside one
  sentence.
- `src/lens/italian-syllables.ts`: removed `regia`/`regie` from the stressed-`ì` table.
  Standard Italian is *rè-gia* (2 syllables), not *re-gì-a*; the exact exception made the
  counter wrong. The unmarked-stress table now only holds words where the split is real
  (*Ma-rì-a*, *Lu-cì-a*, *bu-gì-a*, *far-ma-cì-a*, *e-ner-gì-a*, *nos-tal-gì-a*).
- `src/i18n.ts`, `src/explorer/index.ts` and `src/core/export-pipeline.ts`: number
  formatting asks for grouping explicitly. Italian's CLDR data leaves four-digit numbers
  ungrouped (`9000`); Italian prose writes `9.000`, and the guides and fixtures already
  did. English and Portuguese output is unchanged.
- `src/goals/strings.ts`: three plural agreements were wrong in Italian: `Manca {days}`
  for one day, `mancano {left}` when the remaining amount is plural, and the same in the
  writing-day variant.
- `THIRD_PARTY_NOTICES.md` and the esbuild banner: the Snowball Italian algorithm is
  BSD-3-Clause; its copyright notice now ships with the bundle. The implementation was
  measured, not copied from a generated file, but the attribution is required and
  honest.

## Tests added or changed

- `tests/lens-italian.test.ts`: elided `c'era` and elided known/inferred names; Italian
  final-vowel name pairs and `L'Andrea`; `nameRuns` for `d'Andrea`/`L'Andrea`/`D'Angelo`,
  the multiword `Gabriele d'Annunzio`, `un'Elena` and `all'Andrea`; `findNames` for
  `d'Elena`, `D'Angelo` and the exact registered `L'Aquila`/`Dell'Olio`/`Gabriele
  d'Annunzio`; gerund exceptions, present-tense `-ere` verbs, nouns/adjectives and music
  terms; real gerunds and chains; `-mente` non-adverbs; function-word echoes; syllables
  (including `regia` = 2); the Gulpease formula, clamping and minimum conditions; the
  Italian dialogue share with guillemets; abbreviations; and the full `racconto.it.md`
  fixture with required/forbidden findings and exact offsets.
- `tests/lens-italian-audit.test.ts`: hand-labelled stem families, the measured 4
  understemming / 9 overstemming pairs, name-profile separation, curated repetition
  precision/recall, a documented `porta`/`porto` false positive, and Italian dialogue /
  abbreviation segmentation.
- `tests/lens-lists-edit.test.ts`: Italian elided names in the selection menu
  (`d'Annunzio`, `L'Aquila`, `un'Elena`).
- `tests/export-markdown.test.ts`, `tests/export-docx.test.ts`, `tests/export-epub.test.ts`:
  Italian preset labels, chapter heading, byline, end mark, EPUB language, DOCX `w:lang`
  and four-digit number grouping.
- `tests/export-logic.test.ts`: Italian export file names.
- `tests/fixtures/lens/italian-pairs.json`: committed challenge pairs with an explicit
  scope statement, read by the evaluation harness.

Commands run:

```sh
npm ci
npm run lint
npm run typecheck
npm test
node scripts/evaluate-italian.mjs /tmp/opencode/escrita-italian-oracle
npm run build
npm run test:bundle
```

Final results on this branch:

- `npm run lint`: zero warnings.
- `npm run typecheck`: passed.
- Full Vitest `node` + `dom`: **252 files, 5,905 passed, 1 skipped, 0 failed**.
- Timing project: **10 passed, 1 skipped**.
- `npm run build`: passed.
- `npm run test:bundle`: 4/4 passed against the built `main.js`.
- Evaluation harness: 37,426/37,426 exact Snowball agreement; all pinned stem and echo
  expectations matched.

The commands above were run with the Node.js available in the container (24.18.0).
Node 20, which CI pins, was checked separately with `npx node@20` for lint, typecheck,
the full test suite, the build and `test:bundle`; the same results are reported in
`docs/TEST-ITALIAN.md`. No Node-24-only API is used.

The manual Obsidian checklist in `docs/TEST-ITALIAN.md` remains open and is the only
outstanding gate.

## Limitations and risks

1. **Stemming is not lemmatization.** Snowball conflates homographs and splits irregular
   families. The echo rule can flag `porta`/`porto` as repetition; it can miss
   `uomo`/`uomini`, `andare`/`andando`, `fare`/`facendo`, `dire`/`dicendo`. Ordinary
   prose adds more overstemming than the adversarial 40+40 set names: `casa`/`caso`,
   `volto`/`volta`, `colpo`/`colpa`, `parte`/`parto`, `modo`/`moda`, `torto`/`torta`,
   `pianto`/`pianta`, `corso`/`corsa` share a key. They are pinned as documented false
   positives, not hidden. A dictionary or contextual lemmatizer would be needed for a
   real fix, which is out of scope for an offline, dependency-free lens.
2. **Evaluation is pair-level.** The 40+40 set is type-unweighted and intentionally
   contains ambiguous noun senses. No claim is made about precision/recall on a full
   novel or on the author's prose. The fixture is one short narrative.
3. **Name handling is conservative.** A capital bare `D'Angelo`/`D'Andrea` at a sentence
   start is still skipped by the name-run rule; that is the price of not splitting
   surnames. An explicitly registered spelling (including `L'Aquila`, `Dell'Olio`,
   `Gabriele d'Annunzio`) still matches exactly in the shared matcher. Lowercase
   `d'Andrea` and `L'Andrea` are handled. The fuzzy name rule keeps `Mario`/`Maria`
   and elided surnames (`D'Andrea` vs `Andrea`, `D'Elia` vs `Delia`) apart for Italian only.
4. **`rimando` is suppressed** even when it is a true gerund, to avoid a noun false
   positive. The same precision-first choice suppresses `crescendo`, `glissando`,
   `accelerando` and the other music terms, and the first person present of common
   `-ere` verbs (`vendo`, `prendo`). `morendo` and `stringendo` are left flagged because
   the gerund reading is at least as common. This is a deliberate precision/recall
   trade-off, not a grammatical claim.
5. **Gulpease and ASW are different measures.** Gulpease uses the published formula
   `89 + (300·sentences − 10·letters) / words`; its inputs are prose tokens, so Markdown,
   selections and dialogue conventions matter, but syllable counting does not. The
   syllable counter is separately heuristic and still undercounts the tonic `-ia` class
   beyond the exact table and word-initial `i`+vowel hiatus (`diario`, `cliente`,
   `triangolo`, `priorità`, `eroina`). The panel's syllables-per-word figure can be off
   by one; the Gulpease score is not affected by that count. Gulpease is a
   reading-accessibility estimate, not literary quality, and appears only with at least
   100 words and 3 sentences.
6. **No manual Obsidian check here.** The manual gate in `docs/TEST-ITALIAN.md` remains
   open: UI in Italian, real vault, Markdown masks, navigation to marks, export and
   persistence still need a human pass.
7. **Grouped numbers are two tokens.** The shared word rule has no `.`, so `9.000` is
   `9` + `000` for word counts and for Gulpease's denominator; letters are unaffected.
   Changing the shared rule would change English and Portuguese counts, so it is
   documented rather than changed.
8. **Italian guide scope.** The Italian user guide covers getting started and revision;
   the extended pages (writing, tracking, publishing, screenplays, the world, features
   and settings) remain in English and Brazilian Portuguese. The language selector, the
   setup and all in-app strings are Italian. Translating the extended pages is the next
   documentation step, not a code blocker.

## Decisions

- Keep the inherited Snowball core and measure it instead of replacing it with a broad
  dictionary. The inherited core already had 100% official-corpus parity; the audit's
  contribution is verification, lexical elision handling, stop-word/repetition
  precision, name protection, syllables and tests.
- Prefer conservative false-positive avoidance in the lens over aggressive recall:
  `c'era`, elided names, final-vowel name pairs, `rimando`, present-tense `-ere` verbs and
  music terms used as nouns are suppressed.
- Do not add runtime dependencies, network calls or a large bundled dictionary. The
  solution remains deterministic, offline and mobile-safe.
- Keep English and Portuguese paths unchanged; all new branches are guarded by
  `lang === "it"` or by Italian-specific data.
- Ship the Snowball BSD-3-Clause notice with the bundle, and document the measurement
  rather than claiming linguistic accuracy from algorithm agreement.
- Format numbers with explicit grouping in every language: the only visible change is
  Italian four-digit numbers (`9000` → `9.000`), which matches the guides and Italian
  prose.
