# Prova di accettazione in Obsidian

Branch: `feature/italian-localization`. Usare un vault di prova; non sovrascrivere il plugin installato nel vault di lavoro. Riepilogo delle verifiche, correzioni e limiti: `docs/REPORT-ITALIAN-DELIVERY.md`.

## Build locale (Node.js 20)

```sh
git clone --branch feature/italian-localization https://github.com/paolo-santucci/escrita.git
cd escrita
npm ci
npm run lint
npm run typecheck
npm test
npm run build
npm run test:bundle
npm run package -- italian
```

Copiare `main.js`, `manifest.json` e `styles.css` nella cartella `.obsidian/plugins/escrita/` del vault di prova. Riavviare Obsidian o disattivare e riattivare il plugin. Non copiare né cancellare `data.json` del proprio vault. Il pacchetto pronto per il collaudo è anche in `dist/escrita-1.3.1-italian.zip` (stessi tre file, senza `data.json`); `npm run package -- italian` lo ricrea in modo deterministico e stampa l'hash SHA-256.

## Checklist

- [ ] Con interfaccia Obsidian italiana: comandi, impostazioni, notifiche, scaletta, obiettivi, esportazione e pannelli in italiano.
- [ ] Nuovo vault: configurazione con cartelle, stati, esempi e liste italiane.
- [ ] Vault esistente: impostazioni, file e metadati preservati.
- [ ] Lingua di scrittura Italiana oppure Automatica: analisi del file `tests/fixtures/lens/racconto.it.md`.
- [ ] Ripetizioni: camminava/camminando, casa/case; `C'era … C'era` non segnalato; `d'Andrea` con Andrea nei nomi non segnalato; Mario/Maria distinti; secondo/perciò/tuttavia ripetuti non segnalati.
- [ ] Avverbi: lentamente, silenziosamente. Gerundi: leggendo, chiedendosi, stringendo; esclusioni: quando, comando, stupendo, clemente.
- [ ] Falsi positivi dei gerundi: `Vendo la casa`, `Prendo il treno`, `blando`, `educando`, `laureando`, `crescendo` e `glissando` non sono segnalati; `morendo` e `stringendo` sì.
- [ ] Lista personalizzata: a un tratto; ignorare un avverbio; aggiungere nomi; `Gabriele d'Annunzio` e `L'Aquila` proposti come nomi.
- [ ] Dialogo con caporali: con Virgolette impostate su «» la percentuale dei dialoghi non è zero. Con il trattino lungo funziona anche senza caporali.
- [ ] Gulpease presente per testi sufficientemente lunghi, aggiornato per selezione; ritmo e dialoghi; 4.210 e 9.000 mostrati con il separatore delle migliaia.
- [ ] Commenti Markdown non analizzati; navigazione verso le evidenziazioni corretta.
- [ ] Esportazione italiana A4 in DOCX/EPUB/Markdown; intestazioni e indice italiani; `dc:language`/`w:lang` `it`; nome file `(IT)`.
- [ ] Cambio di lingua di scrittura in inglese e portoghese senza alterare la nota.
- [ ] Riapertura di Obsidian: impostazioni persistenti.

## Stato delle verifiche prima della prova manuale

Audit linguistico, provenienza dei corpus e limiti: `docs/ITALIAN-NLP-AUDIT.md`.

- Il nucleo Snowball riproduce **37.426 / 37.426** parole del corpus ufficiale italiano. L'euristica precedente ne copriva 27.338 (73,0%): il confronto misura l'accordo con l'algoritmo, non la qualità linguistica.
- Sul set indipendente 40 positive + 40 negative la regola delle ripetizioni dà 36 TP, 4 FN, 8 FP, 32 TN (precisione 81,8%, richiamo 90,0%). I numeri sono per coppia, non pesati per frequenza e non dimostrano accuratezza su un romanzo.
- Verifiche eseguite su questo branch: `npm ci`; `npm run lint` (zero avvisi); `npm run typecheck`; suite completa **5.970 test superati**, 1 saltato, 0 falliti su 255 file; progetto timing **10 superati**, 1 saltato; `npm run build`; `npm run test:bundle` (4/4 sul bundle compilato). I controlli con Node.js 20 precedono le ultime modifiche alle stringhe dei segnaposto; dopo queste modifiche sono stati ripetuti solo con Node.js 24. L'installazione è stata eseguita una volta sola. Il racconto `tests/fixtures/lens/racconto.it.md` ha un test di integrazione con offset esatti, dialoghi con caporali e risultati vietati.
- Le misure sono ripetibili: `node scripts/evaluate-italian.mjs [cartella-corpus]` verifica gli hash del corpus ufficiale e stampa le metriche fissate; i dati sono in `tests/fixtures/lens/italian-pairs.json` con la loro dichiarazione di limite (per coppia, non pesati, non rappresentativi).
- Restano la prova manuale in Obsidian e il completamento della revisione linguistica indipendente delle stringhe UI, svolta solo in parte. `npm ci` segnala inoltre 24 vulnerabilità nelle dipendenze, non ancora valutate.

Limiti noti da verificare a mano: lo stemming è euristico; restano omografi (`porta`/`porto`, `casa`/`caso`, `volto`/`volta`, `colpo`/`colpa`, `parte`/`parto`, `modo`/`moda`, `torto`/`torta`, `corso`/`corsa`), verbi irregolari (`uomo`/`uomini`, `andare`/`andando`), nomi con D maiuscola a inizio frase, `rimando` soppresso per prudenza. Le eccezioni ai gerundi privilegiano la precisione: `vendo`, `prendo`, `crescendo` e i termini musicali non sono segnalati; `morendo` e `stringendo` sì. Gulpease usa la formula pubblicata e non dipende dal conteggio delle sillabe; il valore “sillabe per parola” è euristico e può sottostimare la classe di `-ia` e l'iato iniziale. Un numero con separatore (`9.000`) conta come due parole per la regola condivisa. I valori Gulpease non misurano il valore letterario.

## Limiti noti

Lo stemming e la sillabazione italiani sono euristici, non un'analisi grammaticale completa. Testare la qualità delle segnalazioni su testi autentici. I valori Gulpease non misurano il valore letterario. Le guide estese inglesi e portoghesi restano disponibili; la guida italiana ora copre tutte le pagine: primi passi, funzionalità e impostazioni, scrittura, monitoraggio, revisione, pubblicazione, sceneggiature e universo narrativo.
