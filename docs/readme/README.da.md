# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **[English](README.en.md)** | **Dansk** | [Alle 85 sprog](../../README.md)

Et tilføjelsesprogram til Microsoft Excel, der konverterer akkordnotation, akkordfølger og musikalske formtegn til **akkorddiagrammer indlejret direkte i cellerne** — med et selvstændigt **100 % vektorbaseret PDF-studie til flere områder** (nul rasterisering, nul JPEG-artefakter, ingen server), en indbygget **Audio-fane** til realistisk afspilning og **WAV / MP3 / MIDI**-eksport, **85 grænsefladesprog** og **auto-opdatering**.

---

## Funktioner

- **Indlejret direkte i celler**: diagrammer erstatter tekst inde i cellerne (`LocalImage` / *Placer i celle*) med automatisk OOXML-reserveløsning.
- **Tovejs notation ⇄ diagram**: oprindelig tekst, valgte greb, låse, instrument og stemning gemmes i billedets `altText` — gendan til tekst, transponer diagrammer direkte eller skift greb når som helst.
- **15 instrumenter + brugerdefinerede stemninger**: 6-, 7- og 8-strengede guitarer, guitalele, ukulele, mandolin, 4- og 5-strenget banjo, 4- og 5-strenget bas, domra, balalajka og 2-oktavs klaver. Rediger hver streng enkeltvis eller flyt hele stemningen ±½ tone.
- **Global overgangsoptimering (Viterbi-algoritme)**: vælger den mest flydende fingersætningssekvens gennem hele det markerede område i det aktive grænsefladesprogs læseretning (LTR / RTL), inklusive åbningsakkorden.
- **Tommelfinger (`0`) på 6. streng**: valgfrit (aktiveret som standard) tommelfingergreb over gribebrættet på 6. streng for ergonomiske 6-strengede guitargreb (f.eks. `D/F#`: `6→0`, `5–4` åben, `3→1`, `2→3`, `1→2`).
- **Streng bastone til skråstregsakkorder**: i `C/G`, `D/F#`, `Am/F#` er bastonen garanteret den laveste klingende tone.
- **Repriser, volter, coda og segno**: skarpe vektortegn (`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.S. con rep.`, `D.C.`, `D.C. con rep.`, `Fine`). Rækker med toptegn udvides automatisk, og naboakkorder får gennemsigtig topmargin, så alle akkordgittere bevarer nøjagtig samme størrelse.
- **Lydafspilning og -eksport (Audio-fane)**: afspiller markerede Excel-celler (`1 cell = 1 measure`) med respekt for alle gentagelser og spring, med 10 indbyggede 48 kHz-studiesamplebanker, spillestile for strengeinstrumenter (*strum*, *fingerpicking*, *single hit*, *arpeggio*), klaverstile (*chord*, *arpeggio*, *broken chord* én gang eller gentaget), justerbare taktarter og akkordvarigheder, 3 samplingsfrekvenstilstande samt offline-eksport til **WAV (16/24-bit)**, **MP3** og **MIDI**.
- **100 % vektorbaseret PDF-studie (flere områder)**: live forhåndsvisning side for side, 0 % raster-/JPEG-støj, tilføj **flere Excel-områder** på samme eller separate ark, **juster områder i forhold til hinanden** eller sidemargener, alle ISO / US / ANSI / ARCH-formater, arkstørrelse tilpasset markering, brugerdefinerede og kombinerede formater, 4-sidede margener samt cellekanter.
- **85 grænsefladesprog**: følg automatisk **Excel-sprog**, **OS-sprog** eller vælg **manuelt** (automatisk engelsk reserve ved ikke-understøttede sprog).
- **Auto-opdatering**: tjekker `version.json` i baggrunden og anvender opdateringer med ét klik (eller linker til det nyeste installationsprogram, når manifestet ændres).
- **Indbygget fortryd-funktion**: 15-trins historik, der gendanner celleindhold, rækkehøjder og kolonnebredder.

---

## Installation

Download installationsprogrammet til dit operativsystem fra [**GitHub Releases**](https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest).
Ingen Node.js, lokal server eller administratorrettigheder er påkrævet.

### Windows (skrivebords-Excel)

1. Download **`ExcelChordDiagrams-Setup-win.exe`**.
2. Kør installationsprogrammet (hvis Windows SmartScreen advarer om en usigneret fil: *Flere oplysninger → Kør alligevel*).
3. Genstart Microsoft Excel.
4. Klik på **Chord Diagrams** på fanen **Hjem** (eller *Indsæt → Tilføjelsesprogrammer → Udviklertilføjelsesprogrammer*).

**Afinstallation**: *Windows-indstillinger → Apps → Excel Chord Diagrams (Excel Add-in) → Afinstaller*.

### macOS (skrivebords-Excel)

1. Download **`ExcelChordDiagrams-Installer-macos.dmg`**.
2. Åbn `.dmg`, højreklik på **`Install Excel Chord Diagrams.app`** → **Åbn**.
3. Genstart Microsoft Excel.
4. Åbn **Indsæt → Tilføjelsesprogrammer → Mine tilføjelsesprogrammer** (eller **Hjem → Chord Diagrams**).

**Afinstallation**: åbn `.dmg` og kør **`Uninstall Excel Chord Diagrams.app`** (eller slet `~/Library/Containers/com.microsoft.Excel/Data/Documents/wef/excel-chord-diagrams.xml`) og genstart Excel.

### Excel til internettet / Linux

1. Download **`manifest.xml`** fra den nyeste udgivelse (eller direkte fra `https://mykola-lyutenko.github.io/excel-chord-diagrams/manifest.xml`).
2. Åbn en projektmappe i Excel på nettet.
3. Gå til **Hjem → Tilføjelsesprogrammer → Flere tilføjelsesprogrammer → Mine tilføjelsesprogrammer → Upload mit tilføjelsesprogram** og vælg `manifest.xml`.

---

## Hurtig start

1. Indtast akkorder eller akkordfølger i Excel-celler (en enkelt akkord eller flere takter pr. celle).
2. Åbn opgaveruden **Chord Diagrams**, og vælg dit instrument og din stemning.
3. Marker cellerne eller hele sangarket (almindelige overskrifter som `INTRO` eller `VERSE` ignoreres automatisk), og klik på **Konverter markering til diagrammer**.
4. Klik på en vilkårlig akkordcelle for at skifte greb i **Celleinspektør**, transponere markeringen (`-2`, `-1`, `+1`, `+2`) eller åbne **Vektor-PDF-studie**.
5. Skift til fanen **Audio** for at lytte til det markerede område, vælge slagspil, fingerspil eller klaverakkompagnement, justere taktart og akkordvarigheder pr. celle samt eksportere til **WAV**, **MP3** eller **MIDI**.

---

## Notationssyntaks

### Akkorder og akkordfølger

| Syntaks | Betydning |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Enkelt akkord (international `B`/`Bb` som standard; europæisk `H`/`B` i Indstillinger) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Skråstregsakkord (bastone strengt lavest) |
| `Am F C G` eller `\| Am \| F \| C \| G \|` | Akkordfølge i én celle (`\|` tegner en stiplet taktstreg) |
| `N.C.` / `%` (eller `𝄎`) | Pause uden akkord / gentag forrige takt i Audio-fanen |

### Repriser, volter, coda og navigation (international notation)

| Syntaks | Vist tegn |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Start- / slut- / dobbelt reprisetegn |
| `:\| x2` / `:\| ×3` / `:\| 4x` | Slutreprise med gentagelsestal |
| `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `1. Am7` | Voltaklamme over akkord (inklusive flere slutninger og indlejrede volter) |
| `Segno` eller `𝄋` | Segno-tegn |
| `Coda` eller `𝄌` eller `⊕` | Coda-tegn med etiket |
| `To Coda` / `al Coda` / `→ Coda` | Spring til Coda |
| `D.S.`, `D.S. con rep.`, `D.S. al Coda`, `D.S. al Fine` | Tilbage til Segno (`con rep.` gentager indre repriser ved tilbagevenden) |
| `D.C.`, `D.C. con rep.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | Tilbage til start (`con rep.` med gentagelser) og slut |

Tegnene fungerer både **sammen med akkorder** (`Segno |: Cmaj9 C`, `[1.] Am7`, `G/B :| x2`, `G/B (To Coda)`) og i **selvstændige celler** (`Coda`, `D.S. al Coda`, `|:`).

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

## Understøttede instrumenter

| Kategori | Instrumenter |
| --- | --- |
| **Guitarer** | 6-strenget guitar (Standard, Eb, D, Drop D, Double Drop D, Drop C, DADGAD, Open G/D/E), 7-strenget klassisk (Open G), 7-strenget elguitar, 8-strenget guitar, guitalele |
| **Folk / mindre instrumenter** | Ukulele (High-G, Low-G, D-stemning, baryton), mandolin / 4-strenget domra, 4-strenget tenorbanjo / bouzouki, 5-strenget banjo, 3-strenget domra, 3-strenget balalajka |
| **Bas** | 4-strenget bas, 5-strenget bas |
| **Tangentinstrumenter** | Klaver / synth (flydende `C/F`-forankret 2-oktavs klaviatur, énhåndsgreb op til 5 toner inden for en none, ægte skråstregsomvendinger og stemmeføring) |

Stem enkelte strenge eller transponer hele stemningen ±½ tone direkte i opgaveruden.

---

## Vektor-PDF-studie (flere områder)

Excels indbyggede PDF-eksport og *Microsoft Print to PDF* genkomprimerer cellebilleder til tabsgivende JPEG, hvilket skaber synlige artefakter omkring linjer.
**Vektor-PDF-studie** genererer **100 % vektor-PDF** direkte fra SVG-primitiver og indlejrede TrueType-skrifttyper (nul rasterbilleder, nul JPEG):

- **Flere områder på ét eller flere ark**:
  - **+ Tilføj markering** og **+ Tilføj ark** henter ekstra områder direkte fra Excel til den nuværende eller en ny PDF-side.
  - Hvert område har uafhængig justering, skala, kanter, tema og målside.
- **Relativ justering mellem områder**:
  - Når 2+ områder deler en side, kan ethvert område forankres i forhold til et andet: **under**, **over**, **til højre for**, **til venstre for** eller **overlap / aksejustering**.
  - Tværaksejustering: **start**, **midten**, **slut** eller **match ankerets størrelse**.
  - Indstillelig afstand, præcis `X / Y`-forskydning og hurtige handlinger: **Stabl lodret**, **Side om side**, **Fordel lodret / vandret**.
- **Papirformater**:
  - **Tilpas til markering** (omslutter automatisk alle områder på siden + margener)
  - **Alle ISO-standarder**: `A0–A10`, `B0–B10`, `C0–C10`, `RA0–RA4`, `SRA0–SRA4`
  - **US-standarder**: `US Letter`, `Legal`, `Tabloid/Ledger`, `Half Letter`, `Junior Legal`, `Executive`, `Government Letter`, `Folio`, `ANSI A–E`, `ARCH A–E / E1`
  - **Brugerdefinerede og kombinerede formater**: `mm / cm / in / pt`, flere ark i gitter (`A4×3`), sammensatte ark (`A4 + A5`), blandede akser og sidevise tilsidesættelser
- **Margener, kanter og justering**: 4-sidede margener, `3×3` sidejustering pr. blok, kanter (ingen / diskrete gitterlinjer / Excel-kanter / begge).

---

## Lydafspilning og -eksport (Audio-fane)

Den dedikerede **Audio**-fane afspiller markerede Excel-celler (både konverterede diagrammer med deres nøjagtige gemte greb og stemning samt ren akkordtekst) og eksporterer lydfiler helt offline uden server:

- **1 celle = 1 takt, styling pr. celle og udfoldelse af musikalsk form**:
  - **Tempo og taktart** og **Spillestil** opfører sig som celleformatering i Excel: de gælder for hele markeringen, en enkelt celle eller en hvilken som helst delmængde af takter (i Excel eller på tidslinjen via klik, `Shift`, `Ctrl` eller ved at klikke på en sektionsoverskrift), og hver celle bevarer sin egen BPM, taktart, opdeling af akkordvarighed (`3 + 1` osv.) og spillestil.
  - Udfolder automatisk repriser (`|: ... :|`, `xN`), flerfache og indlejrede volter (`[1-2.]`, `[1.]`, `[2.] :|`, `[3.]`), `Segno`, `Coda`, `To Coda`, `D.S.` / `D.S. con rep.`, `D.C.` / `D.C. con rep.`, `Fine`, pauser (`N.C.`) og taktgjentagelser (`%`).
  - Understøtter justerbare taktarter (`4/4`, `3/4`, `2/4`, `6/8`, `12/8`, `5/4`, `7/8`, brugerdefineret), tempo (`BPM`), metronom og live fremhævelse af den aktuelle takt.
- **Spillestile for strengeinstrumenter med bånd**:
  - **Strum** — indbyggede forudindstillinger og trin-gittereditor (`↓`, `↓s`, `↑`, `✕`, `B`, dæmpning).
  - **Fingerpicking** — matrixeditor til strengroller (`1`, `2`, `3`, `B2`, `B`).
  - **Anslag** eller **Arpeggio** — én gang ved akkordens start **eller gentaget med en valgt rytmisk varighed** (`1/1`, `1/2.`, `1/2`, `1/4.`, `1/4`, `1/8.`, `1/8`, `1/8T`, `1/16`), med justerbar retning og rulletiming.
- **Spillestile for klaver**:
  - **Block chord**, **Arpeggio** eller **Broken chord** (stemmematrix-editor).
  - Hver tilstand spilles enten **én gang ved starten af hver akkord** eller **gentages med en valgt rytmisk nodeværdi** (hel-, halv-, fjerdedels-, ottendedels-, punkterede og triol-varigheder).
- **48 kHz-studiesamples og justerbar samplingsfrekvens**:
  - 10 indbyggede 48 kHz-studiesamplebanker (akustiske stål- og nylonstrengsguitarer, elguitar, ukulele, bas, flygel, elklaver, harpe/plukkede strenge) + reservesynthesizer med nul latenstid.
  - **3 live-tilstande for samplingsfrekvens**: **Auto** (`48 kHz` med automatisk reserve til OS-driverens systemfrekvens), **System** og **Manuel** (med sikker reserve til systemfrekvensen, hvis OS-lyddriveren afviser den ønskede frekvens).
- **Offline-eksport af lydfiler**:
  - Eksport med ét klik til **WAV** (`16-bit` / `24-bit PCM` med valgbar samplingsfrekvens), **MP3** (`128 / 192 / 256 / 320 kbps`) og **MIDI** (`.mid`).

---

## Grænsefladesprog og auto-opdatering

- **Sprogkilde** (*Indstillinger → Grænsefladesprog*):
  - **Følg Excel-sprog** (standard), **Følg OS-sprog** eller **Manuelt** (85 sprog).
  - Ikke-understøttede Excel-/OS-sprog falder automatisk tilbage på **engelsk**.
  - Når russisk registreres som Excel-/OS-sprog, tilbyder en dialog **ukrainsk**, **engelsk** eller **brugerens landesprog** (når understøttet).
- **Auto-opdatering** (*Indstillinger → Auto-opdatering*):
  - Tjekker automatisk `version.json` ved opstart.
  - Anvender webopdateringer problemfrit (eller via **Opdater nu**); linker direkte til det nyeste installationsprogram, når manifestet opdateres.

---

## Lokal udvikling og udgivelser

Kræver **Node.js 20+**.

```bash
npm install
npm test              # Kør alle Vitest-tests
npm run dev           # Lokal HTTPS-udviklingsserver på https://localhost:3443
npm run build:pages   # Byg statisk GitHub Pages-pakke + manifest.xml + version.json
```

### Udgivelse af en ny version

1. Opdater versionen i `package.json`, commit og push til `main` — GitHub Pages udrulles automatisk.
2. Tag og push for at bygge og vedhæfte `ExcelChordDiagrams-Setup-win.exe`, `ExcelChordDiagrams-Installer-macos.dmg`, `manifest.xml` og `SHA256SUMS.txt` til **GitHub Releases**:

```bash
git tag v1.4.0
git push origin v1.4.0
```

---

## Licens

Kode: [MIT-licens](../../LICENSE).
Indlejrede PDF-skrifttyper (`Liberation Sans`): [SIL Open Font License 1.1](../../assets/fonts/OFL.txt).
Studiesamples til lyd: CC0 1.0 Public Domain & `jlearman.jRhodes3c` (CC BY 4.0) — se [assets/samples/LICENSES.md](../../assets/samples/LICENSES.md).
