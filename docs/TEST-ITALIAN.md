# Prova di accettazione in Obsidian

Branch: `feature/italian-localization`. Usare un vault di prova; non sovrascrivere il plugin installato nel vault di lavoro.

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
```

Copiare `main.js`, `manifest.json` e `styles.css` nella cartella `.obsidian/plugins/escrita/` del vault di prova. Riavviare Obsidian o disattivare e riattivare il plugin. Non copiare né cancellare `data.json` del proprio vault.

## Checklist

- [ ] Con interfaccia Obsidian italiana: comandi, impostazioni, notifiche, scaletta, obiettivi, esportazione e pannelli in italiano.
- [ ] Nuovo vault: configurazione con cartelle, stati, esempi e liste italiane.
- [ ] Vault esistente: impostazioni, file e metadati preservati.
- [ ] Lingua di scrittura Italiana oppure Automatica: analisi del file `tests/fixtures/lens/racconto.it.md`.
- [ ] Ripetizioni: camminava/camminando, casa/case.
- [ ] Avverbi: lentamente, silenziosamente. Gerundi: leggendo, chiedendosi, stringendo; esclusioni: quando, comando, stupendo.
- [ ] Lista personalizzata: a un tratto; ignorare un avverbio; aggiungere nomi.
- [ ] Gulpease presente per testi sufficientemente lunghi, aggiornato per selezione; ritmo e dialoghi.
- [ ] Commenti Markdown non analizzati; navigazione verso le evidenziazioni corretta.
- [ ] Esportazione italiana A4 in DOCX/EPUB/Markdown; intestazioni e indice italiani.
- [ ] Cambio di lingua di scrittura in inglese e portoghese senza alterare la nota.
- [ ] Riapertura di Obsidian: impostazioni persistenti.

## Stato delle verifiche prima della prova manuale

Controllo statico: tutti i 22 dizionari hanno la parità delle chiavi e dei parametri. Smoke test di 23 casi sulle funzioni pure italiane (stemming, enclitici, sillabe, Gulpease e lingua), eseguite come JavaScript dopo rimozione delle sole annotazioni TypeScript: tutti riusciti. Non è un typecheck né una build completa. Il container non risolve GitHub via DNS e GitHub Actions non ha restituito esecuzioni per il fork; lint, typecheck, Vitest e build completa devono ancora essere eseguiti. Nessun artefatto compilato è disponibile.

## Limiti noti

Lo stemming e la sillabazione italiani sono euristici, non un'analisi grammaticale completa. Testare la qualità delle segnalazioni su testi autentici. I valori Gulpease non misurano il valore letterario. Le guide estese inglesi e portoghesi restano disponibili; la guida italiana introduttiva e quella di revisione sono incluse nel branch.
