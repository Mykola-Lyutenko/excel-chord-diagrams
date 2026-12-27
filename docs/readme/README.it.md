# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **[English](README.en.md)** | **Italiano** | [Tutte le 85 lingue](../../README.md)

Un componente aggiuntivo per Microsoft Excel che trasforma notazione di accordi, progressioni e segni di forma musicale in **diagrammi di accordi incorporati direttamente nelle celle** — dotato di uno **Studio PDF vettoriale multi-intervallo 100% vettoriale** indipendente (zero rasterizzazione, zero artefatti JPEG, nessun backend), una scheda **Audio** integrata per la riproduzione realistica e l'esportazione in **WAV / MP3 / MIDI**, **85 lingue dell'interfaccia** e **aggiornamento automatico**.

---

## Funzionalità

- **Incorporato direttamente nelle celle**: i diagrammi sostituiscono il testo all'interno delle celle (`LocalImage` / *Inserisci nella cella*) con fallback OOXML automatico.
- **Bidirezionale Notazione ⇄ Diagramma**: testo originale, voicing selezionati, blocchi, strumento e accordatura sono salvati nell'`altText` dell'immagine — ripristina il testo, trasponi direttamente i diagrammi o cambia voicing in qualsiasi momento.
- **15 strumenti + accordature personalizzate**: chitarre a 6/7/8 corde, guitalele, ukulele, mandolino, banjo a 4/5 corde, basso a 4/5 corde, domra, balalaika e pianoforte a 2 ottave. Modifica ogni corda singolarmente o sposta l'intera accordatura di ±½ tono.
- **Ottimizzazione globale delle transizioni (algoritmo di Viterbi)**: sceglie la sequenza di diteggiature più fluida sull'intero intervallo selezionato nell'ordine di lettura della lingua attiva dell'interfaccia (LTR / RTL), incluso l'accordo iniziale.
- **Pollice (`0`) sulla 6ª corda**: presa opzionale (attiva per impostazione predefinita) con il pollice sopra il manico sulla 6ª corda per diteggiature ergonomiche su chitarra a 6 corde (ad es. `D/F#`: `6→0`, `5–4` a vuoto, `3→1`, `2→3`, `1→2`).
- **Nota di basso rigorosa per gli accordi slash**: in `C/G`, `D/F#`, `Am/F#`, la nota al basso è garantita come la più grave.
- **Ritornelli, volte, code e segno**: segni vettoriali nitidi (`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.S. con rep.`, `D.C.`, `D.C. con rep.`, `Fine`). Le righe con segni superiori si espandono automaticamente e gli accordi vicini ricevono un margine superiore trasparente, mantenendo tutte le griglie identiche per dimensione.
- **Riproduzione audio ed esportazione (scheda Audio)**: riproduce le celle Excel selezionate (`1 cella = 1 battuta`) rispettando tutti i ritornelli e i salti, con 10 banchi di campioni da studio a 48 kHz integrati, stili per strumenti a tasti (*strum*, *fingerpicking*, *single hit*, *arpeggio*), stili per pianoforte (*accordo*, *arpeggio*, *accordo spezzato* una volta o ripetuto), indicazioni di tempo e durate degli accordi configurabili, 3 modalità di frequenza di campionamento ed esportazione offline in **WAV (16/24-bit)**, **MP3** e **MIDI**.
- **Studio PDF vettoriale 100% (multi-intervallo)**: anteprima pagina per pagina dal vivo, 0% rumore raster/JPEG, aggiungi **più intervalli Excel** sullo stesso foglio o su fogli separati, **allinea gli intervalli tra loro** o ai margini della pagina, tutti i formati ISO / US / ANSI / ARCH, formato adattato alla selezione, formati personalizzati e combinati, margini sui 4 lati e bordi delle celle.
- **85 lingue dell'interfaccia**: segue automaticamente la **lingua di Excel**, la **lingua del sistema** o la scelta **manuale** (fallback automatico all'inglese per le lingue non supportate).
- **Aggiornamento automatico**: controlla `version.json` in background e applica gli aggiornamenti con un clic (o rimanda all'ultimo installer quando cambia il manifest).
- **Annulla integrato**: cronologia di 15 passaggi che ripristina contenuti delle celle, altezze delle righe e larghezze delle colonne.

---

## Installazione

Scarica l'installer per il tuo sistema operativo da [**GitHub Releases**](https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest).
Non richiede Node.js, server locale né privilegi di amministratore.

### Windows (Excel desktop)

1. Scarica **`ExcelChordDiagrams-Setup-win.exe`**.
2. Avvia l'installer (se Windows SmartScreen segnala un file non firmato: *Ulteriori informazioni → Esegui comunque*).
3. Riavvia Microsoft Excel.
4. Fai clic su **Chord Diagrams** nella scheda **Home** (oppure *Inserisci → Componenti aggiuntivi → Componenti aggiuntivi sviluppatore*).

**Disinstallazione**: *Impostazioni Windows → App → Excel Chord Diagrams (Excel Add-in) → Disinstalla*.

### macOS (Excel desktop)

1. Scarica **`ExcelChordDiagrams-Installer-macos.dmg`**.
2. Apri il `.dmg`, fai clic destro su **`Install Excel Chord Diagrams.app`** → **Apri**.
3. Riavvia Microsoft Excel.
4. Apri **Inserisci → Componenti aggiuntivi → I miei componenti aggiuntivi** (oppure **Home → Chord Diagrams**).

**Disinstallazione**: apri il `.dmg` e avvia **`Uninstall Excel Chord Diagrams.app`** (oppure rimuovi `~/Library/Containers/com.microsoft.Excel/Data/Documents/wef/excel-chord-diagrams.xml`) e riavvia Excel.

### Excel per il Web / Linux

1. Scarica **`manifest.xml`** dall'ultima release (o direttamente da `https://mykola-lyutenko.github.io/excel-chord-diagrams/manifest.xml`).
2. Apri una cartella di lavoro in Excel per il Web.
3. Vai su **Home → Componenti aggiuntivi → Altri componenti aggiuntivi → I miei componenti aggiuntivi → Carica componente aggiuntivo** e seleziona `manifest.xml`.

---

## Avvio rapido

1. Digita accordi o progressioni nelle celle di Excel (un singolo accordo o più battute per cella).
2. Apri il riquadro **Chord Diagrams** e scegli strumento e accordatura.
3. Seleziona le celle o l'intera partitura (le intestazioni testuali come `INTRO` o `VERSE` vengono ignorate automaticamente) e fai clic su **Converti selezione in diagrammi**.
4. Fai clic su una cella con accordo per cambiare voicing nell'**Ispettore cella**, trasporre la selezione (`-2`, `-1`, `+1`, `+2`) o aprire lo **Studio PDF vettoriale**.
5. Passa alla scheda **Audio** per ascoltare l'intervallo selezionato, scegliere accompagnamento strumming, fingerpicking o pianoforte, regolare indicazione di tempo e durata degli accordi per cella ed esportare in **WAV**, **MP3** o **MIDI**.

---

## Sintassi di notazione

### Accordi e progressioni

| Sintassi | Significato |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Singolo accordo (Internazionale `B`/`Bb` predefinita; Europea `H`/`B` nelle Impostazioni) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Accordo slash (nota al basso rigorosamente la più grave) |
| `Am F C G` o `\| Am \| F \| C \| G \|` | Progressione in una cella (`\|` traccia una stanghetta tratteggiata) |
| `N.C.` / `%` (o `𝄎`) | Pausa senza accordo / ripetizione della battuta precedente nella scheda Audio |

### Ritornelli, volte, code e navigazione (notazione internazionale)

| Sintassi | Segno visualizzato |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Stanghetta di ritornello inizio / fine / doppia |
| `:\| x2` / `:\| ×3` / `:\| 4x` | Fine ritornello con numero di ripetizioni |
| `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `1. Am7` | Parentesi di volta sopra l'accordo (incluse volte multi-finale e annidate) |
| `Segno` o `𝄋` | Segno |
| `Coda` o `𝄌` o `⊕` | Segno Coda con etichetta |
| `To Coda` / `al Coda` / `→ Coda` | Salto alla Coda |
| `D.S.`, `D.S. con rep.`, `D.S. al Coda`, `D.S. al Fine` | Ritorno al Segno (`con rep.` riesegue i ritornelli interni al ritorno) |
| `D.C.`, `D.C. con rep.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | Ritorno da capo (`con rep.` con ritornelli) e chiusura |

I segni funzionano sia **insieme agli accordi** (`Segno |: Cmaj9 C`, `[1.] Am7`, `G/B :| x2`, `G/B (To Coda)`) sia in **celle separate** (`Coda`, `D.S. al Coda`, `|:`).

### Esempio di foglio brano in Excel

| | A | B | C | D |
| --- | --- | --- | --- | --- |
| **1** | `INTRO` | | | |
| **2** | `G` | `D/F#` | `Cadd9/E` | `Dsus4 D` |
| **3** | `VERSES` | | | |
| **4** | `Segno \|: Cmaj9 C` | `Dsus4 D` | `G` | `G/B (To Coda)` |
| **5** | `[1.] Am7` | `C/G` | `D/F#` | `G/B :\| x2` |
| **6** | `[2.] Am7` | `C/G` | `B7sus4/F#` | `B7` |
| **7** | `Coda` | `Em7` | `G/D` | `G Fine` |

---

## Strumenti supportati

| Categoria | Strumenti |
| --- | --- |
| **Chitarre** | Chitarra 6 corde (Standard, Eb, D, Drop D, Double Drop D, Drop C, DADGAD, Open G/D/E), Classica 7 corde (Open G), Elettrica 7 corde, Chitarra 8 corde, Guitalele |
| **Folk / Piccoli** | Ukulele (High-G, Low-G, accordatura D, Baritono), Mandolino / Domra 4 corde, Banjo tenore 4 corde / Bouzouki, Banjo 5 corde, Domra 3 corde, Balalaika 3 corde |
| **Bassi** | Basso 4 corde, Basso 5 corde |
| **Tastiere** | Pianoforte / Synth (tastiera mobile a 2 ottave ancorata su `C/F`, voicing a una mano fino a 5 note entro una nona, veri rivolti slash e condotta delle parti) |

Accorda singole corde o trasponi l'intera accordatura di ±½ tono direttamente nel riquadro.

---

## Studio PDF vettoriale (multi-intervallo)

L'esportazione PDF integrata di Excel e *Microsoft Print to PDF* ricomprimono le immagini nelle celle in JPEG con perdita, generando artefatti visibili attorno alle linee.
Lo **Studio PDF vettoriale** genera **PDF 100% vettoriali** direttamente da primitive SVG e font TrueType incorporati (zero immagini raster, zero JPEG):

- **Più intervalli su uno o più fogli**:
  - **+ Aggiungi selezione** e **+ Aggiungi foglio** acquisiscono ulteriori intervalli direttamente da Excel nella pagina PDF corrente o in una nuova.
  - Ogni intervallo ha allineamento, scala, bordi, tema e pagina di destinazione indipendenti.
- **Allineamento relativo tra intervalli**:
  - Quando 2 o più intervalli condividono una pagina, ancora qualsiasi intervallo rispetto a un altro: **sotto**, **sopra**, **a destra**, **a sinistra** o **sovrapposizione / allineamento asse**.
  - Allineamento asse trasversale: **inizio**, **centra**, **fine** o **adatta alla dimensione di riferimento**.
  - Spaziatura configurabile, scostamento fine `X / Y` e azioni rapide: **Impila vert.**, **Fianco a fianco**, **Distribuisci vert. / orizz.**
- **Formati carta**:
  - **Adatta alla selezione** (racchiude automaticamente tutti gli intervalli nella pagina + margini)
  - **Tutti gli standard ISO**: `A0–A10`, `B0–B10`, `C0–C10`, `RA0–RA4`, `SRA0–SRA4`
  - **Standard US**: `US Letter`, `Legal`, `Tabloid/Ledger`, `Half Letter`, `Junior Legal`, `Executive`, `Government Letter`, `Folio`, `ANSI A–E`, `ARCH A–E / E1`
  - **Formati personalizzati e combinati**: `mm / cm / in / pt`, fogli multipli (`A4×3`), fogli uniti (`A4 + A5`), assi misti e personalizzazioni per singola pagina
- **Margini, bordi e allineamento**: margini sui 4 lati, allineamento `3×3` nella pagina per ogni blocco, bordi (nessun bordo / griglia sottile / bordi Excel / entrambi).

---

## Riproduzione audio ed esportazione (scheda Audio)

La scheda **Audio** dedicata riproduce le celle Excel selezionate (sia diagrammi convertiti usando esattamente i voicing e l'accordatura salvati, sia semplice testo di accordi) ed esporta file audio completamente offline senza alcun backend:

- **1 cella = 1 battuta, stile per singola cella e svolgimento della forma musicale**:
  - **Tempo e indicazione di tempo** e **Stile esecutivo** si comportano come la formattazione delle celle di Excel: si applicano all'intera selezione, a una singola cella o a qualsiasi sottoinsieme di battute (in Excel o nella timeline tramite clic, `Shift`, `Ctrl` o cliccando sull'intestazione di una sezione), e ogni cella mantiene il proprio BPM, indicazione di tempo, suddivisione della durata degli accordi (`3 + 1`, ecc.) e stile esecutivo.
  - Svolge automaticamente ritornelli (`|: ... :|`, `xN`), volte multi-finale e annidate (`[1-2.]`, `[1.]`, `[2.] :|`, `[3.]`), `Segno`, `Coda`, `To Coda`, `D.S.` / `D.S. con rep.`, `D.C.` / `D.C. con rep.`, `Fine`, pause (`N.C.`) e ripetizioni di battuta simile (`%`).
  - Supporta indicazioni di tempo configurabili (`4/4`, `3/4`, `2/4`, `6/8`, `12/8`, `5/4`, `7/8`, personalizzato), tempo (`BPM`), metronomo ed evidenziazione dal vivo della battuta corrente.
- **Stili esecutivi per strumenti a tasti**:
  - **Strum** — preset integrati ed editor a griglia di passi (`↓`, `↓s`, `↑`, `✕`, `B`, stoppato).
  - **Fingerpicking** — editor a matrice per il ruolo delle corde (`1`, `2`, `3`, `B2`, `B`).
  - **Colpo** o **Arpeggio** — una volta all'inizio dell'accordo **oppure ripetuto con la durata ritmica scelta** (`1/1`, `1/2.`, `1/2`, `1/4.`, `1/4`, `1/8.`, `1/8`, `1/8T`, `1/16`), con direzione e durata di arpeggiatura configurabili.
- **Stili esecutivi per pianoforte**:
  - **Accordo a blocco**, **Arpeggio** o **Accordo spezzato** (editor a matrice delle voci).
  - Ogni modalità viene eseguita **una volta all'inizio di ciascun accordo** oppure **ripetuta con la durata ritmica scelta** (intera, metà, quarto, ottavo, col punto e terzine).
- **Campioni da studio a 48 kHz e frequenza di campionamento configurabile**:
  - 10 banchi di campioni da studio a 48 kHz integrati (chitarre acustiche corde acciaio e nylon, chitarra elettrica, ukulele, basso, pianoforte a coda, piano elettrico, arpa/pizzicato) + sintetizzatore di riserva a latenza zero.
  - **3 modalità dal vivo per la frequenza di campionamento**: **Auto** (`48 kHz` con fallback automatico alla frequenza di sistema del driver OS), **Sistema** e **Manuale** (con fallback sicuro alla frequenza di sistema se il driver audio del sistema operativo rifiuta la frequenza richiesta).
- **Esportazione offline di file audio**:
  - Esportazione in un clic in **WAV** (`16-bit` / `24-bit PCM` con frequenza di campionamento selezionabile), **MP3** (`128 / 192 / 256 / 320 kbps`) e **MIDI** (`.mid`).

---

## Lingua dell'interfaccia e aggiornamento automatico

- **Origine lingua** (*Impostazioni → Lingua dell'interfaccia*):
  - **Segui lingua di Excel** (predefinito), **Segui lingua del sistema** o **Manuale** (85 lingue).
  - Le lingue Excel/di sistema non supportate passano automaticamente all'**inglese**.
  - Quando viene rilevato il russo come lingua di Excel/di sistema, una finestra propone **ucraino**, **inglese** o la **lingua del paese dell'utente** (se supportata).
- **Aggiornamento automatico** (*Impostazioni → Aggiornamento automatico*):
  - Controlla automaticamente `version.json` all'avvio.
  - Applica gli aggiornamenti web senza interruzioni (o tramite **Aggiorna ora**); rimanda direttamente all'ultimo installer quando il manifest cambia.

---

## Sviluppo locale e rilasci

Richiede **Node.js 20+**.

```bash
npm install
npm test              # Esegue tutti i test Vitest
npm run dev           # Server HTTPS locale su https://localhost:3443
npm run build:pages   # Genera bundle statico GitHub Pages + manifest.xml + version.json
```

### Pubblicare una nuova release

1. Aggiorna la versione in `package.json`, esegui commit e push su `main` — GitHub Pages si distribuisce automaticamente.
2. Crea e invia un tag per compilare e allegare `ExcelChordDiagrams-Setup-win.exe`, `ExcelChordDiagrams-Installer-macos.dmg`, `manifest.xml` e `SHA256SUMS.txt` su **GitHub Releases**:

```bash
git tag v1.4.0
git push origin v1.4.0
```

---

## Licenza

Codice: [Licenza MIT](../../LICENSE).
Font PDF incorporati (`Liberation Sans`): [SIL Open Font License 1.1](../../assets/fonts/OFL.txt).
Campioni audio da studio: CC0 1.0 Public Domain e `jlearman.jRhodes3c` (CC BY 4.0) — vedi [assets/samples/LICENSES.md](../../assets/samples/LICENSES.md).
