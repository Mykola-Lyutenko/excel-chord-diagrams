# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **[English](README.en.md)** | **Svenska** | [Alla 85 språk](../../README.md)

Ett tillägg för Microsoft Excel som konverterar ackordbeteckningar, ackordföljder och musikaliska formtecken till **ackorddiagram inbäddade direkt i cellerna** — med en fristående **100 % vektorbaserad PDF-studio för flera områden** (noll rastrering, noll JPEG-artefakter, ingen server), **85 gränssnittsspråk** och **automatisk uppdatering**.

---

## Funktioner

- **Inbäddade direkt i celler**: diagrammen ersätter text inuti celler (`LocalImage` / *Placera i cell*) med automatisk OOXML-reservlösning.
- **Tvåvägs notation ⇄ diagram**: ursprungstext, valda grepp, låsningar, instrument och stämning lagras i bildens `altText` — återställ till text, transponera diagram direkt eller byt grepp när som helst.
- **15 instrument + anpassade stämningar**: 6-, 7- och 8-strängade gitarrer, guitalele, ukulele, mandolin, 4- och 5-strängad banjo, 4- och 5-strängad bas, domra, balalajka och 2-oktavs piano. Ändra enskilda strängar eller flytta hela stämningen med ±½ ton.
- **Global övergångsoptimering (Viterbi-algoritm)**: väljer den smidigaste fingersättningssekvensen genom hela ackordföljden (inom en cell och över intilliggande celler på en rad), inklusive det inledande ackordet.
- **Strikt baston för snedstrecksackord**: i `C/G`, `D/F#`, `Am/F#` är bastonen garanterat den lägsta klingande tonen.
- **Repriser, voltor, coda och segno**: skarpa vektortecken (`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.C.`, `Fine`). Rader med överliggande tecken förstoras automatiskt och intilliggande ackord får transparent överkant så att alla ackordrutor behåller exakt samma storlek.
- **100 % vektorbaserad PDF-studio (flera områden)**: direkt sidvis förhandsgranskning, 0 % raster-/JPEG-brus, lägg till **flera Excel-områden** på samma eller separata blad, **justera områden i förhållande till varandra** eller sidmarginalerna, alla ISO / US / ANSI / ARCH-format, sidstorlek anpassad till markering, anpassade och kombinerade format, 4-sidiga marginaler samt cellkantlinjer.
- **85 gränssnittsspråk**: följ automatiskt **Excels språk**, **OS-språk** eller välj **manuellt** (automatisk engelsk reserv för språk som inte stöds).
- **Automatisk uppdatering**: kontrollerar `version.json` i bakgrunden och tillämpar uppdateringar med ett klick (eller länkar till det senaste installationsprogrammet när manifestet ändras).
- **Inbyggd ångra-funktion**: 15 stegs historik som återställer cellinnehåll, radhöjder och kolumnbredder.

---

## Installation

Hämta installationsprogrammet för ditt operativsystem från [**GitHub Releases**](https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest).
Ingen Node.js, lokal server eller administratörsrättigheter krävs.

### Windows (skrivbords-Excel)

1. Hämta **`ExcelChordDiagrams-Setup-win.exe`**.
2. Kör installationsprogrammet (om Windows SmartScreen varnar för en osignerad fil: *Mer information → Kör ändå*).
3. Starta om Microsoft Excel.
4. Klicka på **Chord Diagrams** på fliken **Start** (eller *Infoga → Tillägg → Utvecklartillägg*).

**Avinstallera**: *Windows-inställningar → Appar → Excel Chord Diagrams (Excel Add-in) → Avinstallera*.

### macOS (skrivbords-Excel)

1. Hämta **`ExcelChordDiagrams-Installer-macos.dmg`**.
2. Öppna `.dmg`, högerklicka på **`Install Excel Chord Diagrams.app`** → **Öppna**.
3. Starta om Microsoft Excel.
4. Öppna **Infoga → Tillägg → Mina tillägg** (eller **Start → Chord Diagrams**).

**Avinstallera**: öppna `.dmg` och kör **`Uninstall Excel Chord Diagrams.app`** (eller ta bort `~/Library/Containers/com.microsoft.Excel/Data/Documents/wef/excel-chord-diagrams.xml`) och starta om Excel.

### Excel för webben / Linux

1. Hämta **`manifest.xml`** från den senaste utgåvan (eller direkt från `https://mykola-lyutenko.github.io/excel-chord-diagrams/manifest.xml`).
2. Öppna en arbetsbok i Excel för webben.
3. Gå till **Start → Tillägg → Fler tillägg → Mina tillägg → Ladda upp mitt tillägg** och välj `manifest.xml`.

---

## Snabbstart

1. Skriv ackord eller ackordföljder i Excel-celler (ett ackord eller flera takter per cell).
2. Öppna åtgärdsfönstret **Chord Diagrams** och välj instrument och stämning.
3. Markera cellerna eller hela låtbladet (vanliga rubriker som `INTRO` eller `VERSE` ignoreras automatiskt) och klicka på **Konvertera markering till diagram**.
4. Klicka på valfri ackordcell för att byta grepp i **Cellinspektör**, transponera markeringen (`-2`, `-1`, `+1`, `+2`) eller öppna **Vektor-PDF-studio**.

---

## Notationssyntax

### Ackord och ackordföljder

| Syntax | Betydelse |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Enskilt ackord (internationell `B`/`Bb` som standard; europeisk `H`/`B` i Inställningar) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Snedstrecksackord (bastonen är strikt lägst) |
| `Am F C G` eller `\| Am \| F \| C \| G \|` | Ackordföljd i en cell (`\|` ritar en streckad taktlinje) |

### Repriser, voltor, coda och navigering (internationell notation)

| Syntax | Visat tecken |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Start- / slut- / dubbel repristecken |
| `:\| x2` / `:\| ×3` / `:\| 4x` | Slutrepris med antal omtagningar |
| `[1.]`, `[2.]`, `[1-2.]`, `1. Am7` | Voltaklammer ovanför ackord |
| `Segno` eller `𝄋` | Segno-tecken |
| `Coda` eller `𝄌` eller `⊕` | Coda-tecken med etikett |
| `To Coda` / `al Coda` / `→ Coda` | Hopp till Coda |
| `D.S.`, `D.S. al Coda`, `D.S. al Fine` | Återgång till Segno |
| `D.C.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | Återgång till början och slut |

Tecknen fungerar både **tillsammans med ackord** (`Segno |: Cmaj9 C`, `[1.] Am7`, `G/B :| x2`, `G/B (To Coda)`) och i **fristående celler** (`Coda`, `D.S. al Coda`, `|:`).

### Exempel på låtblad i Excel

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

## Instrument som stöds

| Kategori | Instrument |
| --- | --- |
| **Gitarrer** | 6-strängad gitarr (Standard, Eb, D, Drop D, Double Drop D, Drop C, DADGAD, Open G/D/E), 7-strängad klassisk (Open G), 7-strängad elgitarr, 8-strängad gitarr, guitalele |
| **Folk / mindre instrument** | Ukulele (High-G, Low-G, D-stämning, baryton), mandolin / 4-strängad domra, 4-strängad tenorbanjo / bouzouki, 5-strängad banjo, 3-strängad domra, 3-strängad balalajka |
| **Bas** | 4-strängad bas, 5-strängad bas |
| **Klaviatur** | Piano / synt (2-oktavs klaviatur med omvändningar och stämföring) |

Stäm enskilda strängar eller transponera hela stämningen med ±½ ton direkt i åtgärdsfönstret.

---

## Vektor-PDF-studio (flera områden)

Excels inbyggda PDF-export och *Microsoft Print to PDF* komprimerar om cellbilder till förstörande JPEG, vilket skapar synliga artefakter runt linjer.
**Vektor-PDF-studio** skapar **100 % vektor-PDF** direkt från SVG-primitiver och inbäddade TrueType-teckensnitt (noll rasterbilder, noll JPEG):

- **Flera områden på ett eller flera blad**:
  - **+ Lägg till markering** och **+ Lägg till blad** hämtar ytterligare områden direkt från Excel till nuvarande eller ny PDF-sida.
  - Varje område har oberoende justering, skala, kantlinjer, tema och målsida.
- **Relativ justering mellan områden**:
  - När 2+ områden delar sida kan valfritt område förankras i förhållande till ett annat: **under**, **ovanför**, **till höger om**, **till vänster om** eller **överlappning / axeljustering**.
  - Tvärgående axeljustering: **start**, **mitten**, **slut** eller **matcha ankarets storlek**.
  - Inställbart avstånd, exakt `X / Y`-förskjutning och snabbåtgärder: **Stapla lodrätt**, **Sida vid sida**, **Fördela lodrätt / vågrätt**.
- **Pappersformat**:
  - **Anpassa till markering** (omsluter automatiskt alla områden på sidan + marginaler)
  - **Alla ISO-standarder**: `A0–A10`, `B0–B10`, `C0–C10`, `RA0–RA4`, `SRA0–SRA4`
  - **US-standarder**: `US Letter`, `Legal`, `Tabloid/Ledger`, `Half Letter`, `Junior Legal`, `Executive`, `Government Letter`, `Folio`, `ANSI A–E`, `ARCH A–E / E1`
  - **Anpassade och kombinerade format**: `mm / cm / in / pt`, flera ark i rutnät (`A4×3`), sammanfogade ark (`A4 + A5`), blandade axlar och sidvisa åsidosättningar
- **Marginaler, kantlinjer och justering**: 4-sidiga marginaler, `3×3` sidjustering per block, kantlinjer (inga / diskreta stödlinjer / Excel-kantlinjer / båda).

---

## Gränssnittsspråk och automatisk uppdatering

- **Språkkälla** (*Inställningar → Gränssnittsspråk*):
  - **Följ Excels språk** (standard), **Följ OS-språk** eller **Manuellt** (85 språk).
  - Excel-/OS-språk som inte stöds faller automatiskt tillbaka på **engelska**.
  - När ryska upptäcks som Excel-/OS-språk erbjuder en dialogruta **ukrainska**, **engelska** eller **användarens landsspråk** (om det stöds).
- **Automatisk uppdatering** (*Inställningar → Automatisk uppdatering*):
  - Kontrollerar `version.json` automatiskt vid start.
  - Tillämpar webbuppdateringar sömlöst (eller via **Uppdatera nu**); länkar direkt till det senaste installationsprogrammet när manifestet uppdateras.

---

## Lokal utveckling och utgåvor

Kräver **Node.js 20+**.

```bash
npm install
npm test              # Kör alla Vitest-tester
npm run dev           # Lokal HTTPS-utvecklingsserver på https://localhost:3443
npm run build:pages   # Bygg statiskt GitHub Pages-paket + manifest.xml + version.json
```

### Publicera en ny utgåva

1. Höj versionen i `package.json`, gör en commit och pusha till `main` — GitHub Pages driftsätts automatiskt.
2. Tagga och pusha för att bygga och bifoga `ExcelChordDiagrams-Setup-win.exe`, `ExcelChordDiagrams-Installer-macos.dmg`, `manifest.xml` och `SHA256SUMS.txt` till **GitHub Releases**:

```bash
git tag v1.1.0
git push origin v1.1.0
```

---

## Licens

Kod: [MIT-licens](../../LICENSE).
Inbäddade PDF-teckensnitt (`Liberation Sans`): [SIL Open Font License 1.1](../../assets/fonts/OFL.txt).
