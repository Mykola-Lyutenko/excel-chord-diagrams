# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **[English](README.en.md)** | **Norsk** | [Alle 85 språk](../../README.md)

Et tillegg for Microsoft Excel som konverterer akkordnotasjon, akkordprogresjoner og musikalske formtegn til **akkorddiagrammer innebygd direkte i cellene** — med et frittstående **100 % vektorbasert PDF-studio for flere områder** (null rasterisering, null JPEG-artefakter, ingen server), **85 grensesnittspråk** og **auto-oppdatering**.

---

## Funksjoner

- **Innebygd direkte i celler**: diagrammer erstatter tekst inne i cellene (`LocalImage` / *Plasser i celle*) med automatisk OOXML-reserveløsning.
- **Toveis notasjon ⇄ diagram**: originaltekst, valgte grep, låser, instrument og stemming lagres i bildets `altText` — tilbakestill til tekst, transponer diagrammer direkte eller bytt grep når som helst.
- **15 instrumenter + egendefinerte stemminger**: 6-, 7- og 8-strengs gitarer, guitalele, ukulele, mandolin, 4- og 5-strengs banjo, 4- og 5-strengs bass, domra, balalaika og 2-oktavs piano. Juster hver streng enkeltvis eller flytt hele stemmingen med ±½ tone.
- **Global overgangsoptimalisering (Viterbi-algoritme)**: velger den smidigste fingersettingsrekken gjennom hele progresjonen (inne i en celle og på tvers av naboceller på en rad), inkludert åpningsakkorden.
- **Streng basstone for skråstrekakkorder**: i `C/G`, `D/F#`, `Am/F#` er basstonen garantert den laveste klingende tonen.
- **Repriser, volter, coda og segno**: skarpe vektortegn (`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.C.`, `Fine`). Rader med topptegn utvides automatisk og naboakkorder får gjennomsiktig toppmargin slik at alle akkordrutenett beholder identisk størrelse.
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

---

## Notasjonssyntaks

### Akkorder og progresjoner

| Syntaks | Betydning |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Enkeltakkord (internasjonal `B`/`Bb` som standard; europeisk `H`/`B` i Innstillinger) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Skråstrekakkord (basstone alltid lavest) |
| `Am F C G` eller `\| Am \| F \| C \| G \|` | Progresjon i én celle (`\|` tegner en stiplet taktstrek) |

### Repriser, volter, coda og navigering (internasjonal notasjon)

| Syntaks | Vist tegn |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Start- / slutt- / dobbelt reprisetegn |
| `:\| x2` / `:\| ×3` / `:\| 4x` | Sluttreprise med antall gjentakelser |
| `[1.]`, `[2.]`, `[1-2.]`, `1. Am7` | Voltaklamme over akkord |
| `Segno` eller `𝄋` | Segno-tegn |
| `Coda` eller `𝄌` eller `⊕` | Coda-tegn med etikett |
| `To Coda` / `al Coda` / `→ Coda` | Hopp til Coda |
| `D.S.`, `D.S. al Coda`, `D.S. al Fine` | Tilbake til Segno |
| `D.C.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | Tilbake til start og slutt |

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
| **Tangenter** | Piano / synth (2-oktavs klaviatur med omvendinger og stemmeføring) |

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
git tag v1.1.0
git push origin v1.1.0
```

---

## Lisens

Kode: [MIT-lisens](../../LICENSE).
Innebygde PDF-skrifter (`Liberation Sans`): [SIL Open Font License 1.1](../../assets/fonts/OFL.txt).
