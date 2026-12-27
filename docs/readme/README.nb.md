# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **[English](README.en.md)** | **Norsk** | [Alle 85 språk](../../README.md)

Et tillegg for Microsoft Excel som konverterer akkordnotasjon, akkordprogresjoner og musikalske formtegn til **akkorddiagrammer innebygd direkte i cellene** — med et frittstående **100 % vektorbasert PDF-studio for flere områder** (null rasterisering, null JPEG-artefakter, ingen server), en innebygd **Lyd-fane** for realistisk avspilling og eksport til **WAV / MP3 / MIDI**, **85 grensesnittspråk** og **auto-oppdatering**.

---

## Funksjoner

- **Innebygd direkte i celler**: diagrammer erstatter tekst inne i cellene (`LocalImage` / *Plasser i celle*) med automatisk OOXML-reserveløsning.
- **Toveis notasjon ⇄ diagram**: originaltekst, valgte grep, låser, instrument og stemming lagres i bildets `altText` — tilbakestill til tekst, transponer diagrammer direkte eller bytt grep når som helst.
- **15 instrumenter + egendefinerte stemminger**: 6-, 7- og 8-strengs gitarer, guitalele, ukulele, mandolin, 4- og 5-strengs banjo, 4- og 5-strengs bass, domra, balalaika og 2-oktavs piano. Juster hver streng enkeltvis eller flytt hele stemmingen med ±½ tone.
- **Global overgangsoptimalisering (Viterbi-algoritme)**: velger den smidigste fingersettingsrekken gjennom hele det merkede området i leseretningen til det aktive grensesnittspråket (LTR / RTL), inkludert åpningsakkorden.
- **Tommel (`0`) på 6. streng**: valgfritt (aktivert som standard) tommelgrep over gripebrettet på 6. streng for ergonomiske 6-strengs gitargrep (f.eks. `D/F#`: `6→0`, `5–4` åpne, `3→1`, `2→3`, `1→2`).
- **Streng basstone for skråstrekakkorder**: i `C/G`, `D/F#`, `Am/F#` er basstonen garantert den laveste klingende tonen.
- **Repriser, volter, coda og segno**: skarpe vektortegn (`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.S. con rep.`, `D.C.`, `D.C. con rep.`, `Fine`). Rader med topptegn utvides automatisk og naboakkorder får gjennomsiktig toppmargin slik at alle akkordrutenett beholder identisk størrelse.
- **Lydavspilling og eksport (Lyd-fanen)**: spiller av merkede Excel-celler (`1 cell = 1 measure`) og følger alle repriser og hopp, med 10 innebygde 48 kHz-studiolydbanker, spillestiler for strengeinstrumenter (*strum*, *fingerpicking*, *single hit*, *arpeggio*), pianostiler (*chord*, *arpeggio*, *broken chord* én gang eller gjentatt), konfigurerbare taktarter og akkordvarigheter, 3 samplingsfrekvensmoduser og frakoblet eksport til **WAV (16/24-bit)**, **MP3** og **MIDI**.
- **100 % vektorbasert PDF-studio (flere områder)**: direkte side-for-side forhåndsvisning, 0 % raster-/JPEG-støy, legg til **flere Excel-områder** på samme eller separate ark, **juster områder i forhold til hverandre** eller sidemarger, alle ISO / US / ANSI / ARCH-formater, arkstørrelse tilpasset merking, egendefinerte og kombinerte formater, 4-siders marger og cellekantlinjer.
- **85 grensesnittspråk**: følg automatisk **Excel-språk**, **OS-språk** eller velg **manuelt** (automatisk engelsk reserveløsning for språk som ikke støttes).
- **Auto-oppdatering**: sjekker `version.json` i bakgrunnen og installerer oppdateringer med ett klikk (eller lenker til nyeste installasjonsprogram når manifestet endres).
- **Innebygd angrefunksjon**: 15-trinns historikk som gjenoppretter celleinnhold, radhøyder og kolonnebredder.

---

## Installasjon

Last ned installasjonsprogrammet for ditt operativsystem fra [**GitHub Releases**](https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest).
Ingen Node.js, lokal server eller administratorrettigheter kreves.

### Windows (skrivebords-Excel)

1. Last ned **`ExcelChordDiagrams-Setup-win.exe`**.
2. Kjør installasjonsprogrammet (hvis Windows SmartScreen advarer om en usignert fil: *Mer informasjon → Kjør likevel*).
3. Start Microsoft Excel på nytt.
4. Klikk på **Chord Diagrams** på fanen **Hjem** (eller *Sett inn → Tillegg → Utviklertillegg*).

**Avinstallere**: *Windows-innstillinger → Apper → Excel Chord Diagrams (Excel Add-in) → Avinstaller*.

### macOS (skrivebords-Excel)

1. Last ned **`ExcelChordDiagrams-Installer-macos.dmg`**.
2. Åpne `.dmg`, høyreklikk på **`Install Excel Chord Diagrams.app`** → **Åpne**.
3. Start Microsoft Excel på nytt.
4. Åpne **Sett inn → Tillegg → Mine tillegg** (eller **Hjem → Chord Diagrams**).

**Avinstallere**: åpne `.dmg` og kjør **`Uninstall Excel Chord Diagrams.app`** (eller slett `~/Library/Containers/com.microsoft.Excel/Data/Documents/wef/excel-chord-diagrams.xml`) og start Excel på nytt.

### Excel for nettet / Linux

1. Last ned **`manifest.xml`** fra den nyeste utgivelsen (eller direkte fra `https://mykola-lyutenko.github.io/excel-chord-diagrams/manifest.xml`).
2. Åpne en arbeidsbok i Excel på nettet.
3. Gå til **Hjem → Tillegg → Flere tillegg → Mine tillegg → Last opp mitt tillegg** og velg `manifest.xml`.

---

## Hurtigstart

1. Skriv inn akkorder eller progresjoner i Excel-celler (én akkord eller flere takter per celle).
2. Åpne oppgaveruten **Chord Diagrams** og velg instrument og stemming.
3. Merk cellene eller hele akkordarket (vanlige overskrifter som `INTRO` eller `VERSE` ignoreres automatisk) og klikk **Konverter merking til diagrammer**.
4. Klikk på en hvilken som helst akkordcelle for å bytte grep i **Celleinspektør**, transponere merkingen (`-2`, `-1`, `+1`, `+2`) eller åpne **Vektor-PDF-studio**.
5. Bytt til **Lyd**-fanen for å lytte til det merkede området, velge klimpring, fingerspill eller pianoakkompagnement, justere taktart og akkordvarighet per celle, og eksportere til **WAV**, **MP3** eller **MIDI**.

---

## Notasjonssyntaks

### Akkorder og progresjoner

| Syntaks | Betydning |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Enkeltakkord (internasjonal `B`/`Bb` som standard; europeisk `H`/`B` i Innstillinger) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Skråstrekakkord (basstone alltid lavest) |
| `Am F C G` eller `\| Am \| F \| C \| G \|` | Progresjon i én celle (`\|` tegner en stiplet taktstrek) |
| `N.C.` / `%` (eller `𝄎`) | Pause uten akkord / gjenta forrige takt i Lyd-fanen |

### Repriser, volter, coda og navigering (internasjonal notasjon)

| Syntaks | Vist tegn |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Start- / slutt- / dobbelt reprisetegn |
| `:\| x2` / `:\| ×3` / `:\| 4x` | Sluttreprise med antall gjentakelser |
| `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `1. Am7` | Voltaklamme over akkord (inkludert flerslutt- og nestede volter) |
| `Segno` eller `𝄋` | Segno-tegn |
| `Coda` eller `𝄌` eller `⊕` | Coda-tegn med etikett |
| `To Coda` / `al Coda` / `→ Coda` | Hopp til Coda |
| `D.S.`, `D.S. con rep.`, `D.S. al Coda`, `D.S. al Fine` | Tilbake til Segno (`con rep.` spiller indre repriser på nytt ved retur) |
| `D.C.`, `D.C. con rep.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | Tilbake til start (`con rep.` med repriser) og slutt |

Tegnene fungerer både **sammen med akkorder** (`Segno |: Cmaj9 C`, `[1.] Am7`, `G/B :| x2`, `G/B (To Coda)`) og i **frittstående celler** (`Coda`, `D.S. al Coda`, `|:`).

### Eksempel på sangark i Excel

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

## Støttede instrumenter

| Kategori | Instrumenter |
| --- | --- |
| **Gitarer** | 6-strengs gitar (Standard, Eb, D, Drop D, Double Drop D, Drop C, DADGAD, Open G/D/E), 7-strengs klassisk (Open G), 7-strengs elektrisk, 8-strengs gitar, guitalele |
| **Folk / mindre instrumenter** | Ukulele (High-G, Low-G, D-stemming, baryton), mandolin / 4-strengs domra, 4-strengs tenorbanjo / bouzouki, 5-strengs banjo, 3-strengs domra, 3-strengs balalaika |
| **Bass** | 4-strengs bass, 5-strengs bass |
| **Tangenter** | Piano / synth (flytende `C/F`-forankret 2-oktavs klaviatur, énhåndsgrep opptil 5 toner innenfor en none, ekte skråstrek-omvendinger og stemmeføring) |

Stem enkeltstrenger eller transponer hele stemmingen med ±½ tone direkte i oppgaveruten.

---

## Vektor-PDF-studio (flere områder)

Excels innebygde PDF-eksport og *Microsoft Print to PDF* komprimerer cellebilder på nytt til tapsbringende JPEG, noe som gir synlige artefakter rundt linjer.
**Vektor-PDF-studio** genererer **100 % vektor-PDF** direkte fra SVG-primitiver og innebygde TrueType-skrifter (null rasterbilder, null JPEG):

- **Flere områder på ett eller flere ark**:
  - **+ Legg til merking** og **+ Legg til ark** henter ekstra områder direkte fra Excel til gjeldende eller ny PDF-side.
  - Hvert område har uavhengig justering, skala, kantlinjer, tema og målside.
- **Relativ justering mellom områder**:
  - Når 2+ områder deler side, kan et område forankres i forhold til et annet: **under**, **over**, **til høyre for**, **til venstre for** eller **overlapping / aksejustering**.
  - Tverraksejustering: **start**, **midten**, **slutt** eller **tilpass ankerets størrelse**.
  - Justerbar avstand, presis `X / Y`-forskyvning og hurtighandlinger: **Stable loddrett**, **Side ved side**, **Fordel loddrett / vannrett**.
- **Papirformater**:
  - **Tilpass til merking** (omslutter automatisk alle områder på siden + marger)
  - **Alle ISO-standarder**: `A0–A10`, `B0–B10`, `C0–C10`, `RA0–RA4`, `SRA0–SRA4`
  - **US-standarder**: `US Letter`, `Legal`, `Tabloid/Ledger`, `Half Letter`, `Junior Legal`, `Executive`, `Government Letter`, `Folio`, `ANSI A–E`, `ARCH A–E / E1`
  - **Egendefinerte og kombinerte formater**: `mm / cm / in / pt`, flislagte ark (`A4×3`), sammenslåtte ark (`A4 + A5`), blandede akser og sidevise overstyringer
- **Marger, kantlinjer og justering**: 4-siders marger, `3×3` sidejustering per blokk, kantlinjer (ingen / diskret rutenett / Excel-kantlinjer / begge).

---

## Lydavspilling og eksport (Lyd-fanen)

Den dedikerte **Lyd**-fanen spiller av merkede Excel-celler (både konverterte diagrammer med eksakte lagrede grep og stemming, og ren akkordtekst) og eksporterer lydfiler helt frakoblet uten server:

- **1 celle = 1 takt, cellebasert stil og utfolding av musikalsk form**:
  - **Tempo og taktart** og **Spillestil** fungerer som celleformatering i Excel: de gjelder for hele merkingen, én enkelt celle eller en hvilken som helst delmengde av takter (i Excel eller i tidslinjen via klikk, `Shift`, `Ctrl` eller ved å klikke på en seksjonsoverskrift), og hver celle beholder sin egen BPM, taktart, fordeling av akkordvarighet (`3 + 1` osv.) og spillestil.
  - Folder automatisk ut repriser (`|: ... :|`, `xN`), flerslutt- og nestede volter (`[1-2.]`, `[1.]`, `[2.] :|`, `[3.]`), `Segno`, `Coda`, `To Coda`, `D.S.` / `D.S. con rep.`, `D.C.` / `D.C. con rep.`, `Fine`, pauser (`N.C.`) og takt-gjentakelser (`%`).
  - Støtter konfigurerbare taktarter (`4/4`, `3/4`, `2/4`, `6/8`, `12/8`, `5/4`, `7/8`, egendefinert), tempo (`BPM`), metronom og direkte utheving av gjeldende takt.
- **Spillestiler for strengeinstrumenter**:
  - **Klimpring (Strum)** — innebygde forhåndsinnstillinger og trinn-rutenettredigering (`↓`, `↓s`, `↑`, `✕`, `B`, demping).
  - **Fingerspill (Fingerpicking)** — matriseredigering for strengeroller (`1`, `2`, `3`, `B2`, `B`).
  - **Enkeltslag** eller **Arpeggio** — spilles én gang ved akkordstart **eller gjentas med valgt rytmisk varighet** (`1/1`, `1/2.`, `1/2`, `1/4.`, `1/4`, `1/8.`, `1/8`, `1/8T`, `1/16`), med konfigurerbar retning og rulletid.
- **Spillestiler for piano**:
  - **Blokkakkord**, **Arpeggio** eller **Brutt akkord** (stemmematriseredigering).
  - Hver modus spilles enten **én gang i starten av hver akkord** eller **gjentas med valgt rytmisk varighet** (hel-, halv-, fjerdedels-, åttendedels-, punkterte og triolvarigheter).
- **48 kHz studiolydprøver og konfigurerbar samplingsfrekvens**:
  - 10 innebygde 48 kHz studiolydbanker (akustisk stålstrengs- og nylonstrengsgitar, elektrisk gitar, ukulele, bass, flygel, elpiano, harpe/plukkede instrumenter) + reservesynthesizer uten forsinkelse.
  - **3 direkte samplingsfrekvensmoduser**: **Auto** (`48 kHz` med automatisk tilbakefall til operativsystemdriverens systemfrekvens), **System** og **Manuell** (med trygt tilbakefall til systemfrekvensen hvis lydkortdriveren avviser den forespurte frekvensen).
- **Frakoblet eksport av lydfiler**:
  - Eksport med ett klikk til **WAV** (`16-bit` / `24-bit PCM` med valgfri samplingsfrekvens), **MP3** (`128 / 192 / 256 / 320 kbps`) og **MIDI** (`.mid`).

---

## Grensesnittspråk og auto-oppdatering

- **Språkkilde** (*Innstillinger → Grensesnittspråk*):
  - **Følg Excel-språk** (standard), **Følg OS-språk** eller **Manuelt** (85 språk).
  - Excel-/OS-språk som ikke støttes faller automatisk tilbake på **engelsk**.
  - Når russisk oppdages som Excel-/OS-språk, tilbyr en dialog **ukrainsk**, **engelsk** eller **brukerens landsspråk** (når støttet).
- **Auto-oppdatering** (*Innstillinger → Auto-oppdatering*):
  - Sjekker `version.json` automatisk ved oppstart.
  - Installerer nettoppdateringer sømløst (eller via **Oppdater nå**); lenker direkte til nyeste installasjonsprogram når manifestet oppdateres.

---

## Lokal utvikling og utgivelser

Krever **Node.js 20+**.

```bash
npm install
npm test              # Kjør alle Vitest-tester
npm run dev           # Lokal HTTPS-utviklingsserver på https://localhost:3443
npm run build:pages   # Bygg statisk GitHub Pages-pakke + manifest.xml + version.json
```

### Publisere en ny utgivelse

1. Øk versjonen i `package.json`, commit og push til `main` — GitHub Pages publiseres automatisk.
2. Tagg og push for å bygge og legge ved `ExcelChordDiagrams-Setup-win.exe`, `ExcelChordDiagrams-Installer-macos.dmg`, `manifest.xml` og `SHA256SUMS.txt` til **GitHub Releases**:

```bash
git tag v1.4.0
git push origin v1.4.0
```

---

## Lisens

Kode: [MIT-lisens](../../LICENSE).
Innebygde PDF-skrifter (`Liberation Sans`): [SIL Open Font License 1.1](../../assets/fonts/OFL.txt).
Studiolydprøver: CC0 1.0 Public Domain & `jlearman.jRhodes3c` (CC BY 4.0) — se [assets/samples/LICENSES.md](../../assets/samples/LICENSES.md).
