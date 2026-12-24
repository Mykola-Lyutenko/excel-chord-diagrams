# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **English** | [All 85 languages](../../README.md)

A Microsoft Excel Add-in that converts chord notation, progressions, and musical form marks into **chord diagrams embedded directly inside cells** — featuring an independent **100% Vector Multi-Range PDF Studio** (zero rasterization, zero JPEG artifacts, no backend), **85 interface languages**, and **auto-update**.

---

## Features

- **Embedded directly inside cells**: diagrams replace text inside cells (`LocalImage` / *Place in Cell*) with automatic OOXML fallback.
- **Two-way Notation ⇄ Diagram**: original text, selected voicings, locks, instrument, and tuning are stored in image `altText` — revert to text, transpose diagrams directly, or switch voicings anytime.
- **15 instruments + custom tunings**: 6/7/8-string guitars, guitalele, ukulele, mandolin, 4/5-string banjo, 4/5-string bass, domra, balalaika, and 2-octave piano. Edit any string individually or shift the entire tuning by ±½ step.
- **Global transition optimization (Viterbi algorithm)**: picks the smoothest fingering sequence across the entire selected range in the reading order of the active interface language (LTR / RTL), including the opening chord.
- **Thumb (`0`) on 6th string**: optional (enabled by default) thumb-over-neck grip on the 6th string for ergonomic 6-string guitar voicings (e.g. `D/F#`: `6→0`, `5–4` open, `3→1`, `2→3`, `1→2`).
- **Strict bass note for slash chords**: in `C/G`, `D/F#`, `Am/F#`, the bass note is guaranteed to be the lowest sounding pitch.
- **Reprises, voltas, codas, and segno**: crisp vector marks (`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.C.`, `Fine`). Rows with top marks auto-expand and sibling chords receive transparent top padding so all chord grids keep identical size.
- **100% Vector Multi-Range PDF Studio**: live page-by-page preview, 0% raster/JPEG noise, add **multiple Excel ranges** onto the same sheet or separate sheets, **align ranges relative to each other** or page margins, all ISO / US / ANSI / ARCH formats, fit-to-selection sheet size, custom & combined formats, 4-side margins, and cell borders.
- **85 interface languages**: automatically follow **Excel language**, **OS language**, or select **manually** (automatic English fallback for unsupported languages).
- **Auto-update**: checks `version.json` in the background and applies updates with one click (or links to the latest installer when the manifest changes).
- **Built-in Undo**: 15-step history restoring cell contents, row heights, and column widths.

---

## Installation

Download the installer for your OS from [**GitHub Releases**](https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest).
No Node.js, local server, or administrator rights required.

### Windows (Desktop Excel)

1. Download **`ExcelChordDiagrams-Setup-win.exe`**.
2. Run the installer (if Windows SmartScreen warns about an unsigned file: *More info → Run anyway*).
3. Restart Microsoft Excel.
4. Click **Chord Diagrams** on the **Home** tab (or *Insert → Add-ins → Developer Add-ins*).

**Uninstall**: *Windows Settings → Apps → Excel Chord Diagrams (Excel Add-in) → Uninstall*.

### macOS (Desktop Excel)

1. Download **`ExcelChordDiagrams-Installer-macos.dmg`**.
2. Open the `.dmg`, right-click **`Install Excel Chord Diagrams.app`** → **Open**.
3. Restart Microsoft Excel.
4. Open **Insert → Add-ins → My Add-ins** (or **Home → Chord Diagrams**).

**Uninstall**: open the `.dmg` and run **`Uninstall Excel Chord Diagrams.app`** (or remove `~/Library/Containers/com.microsoft.Excel/Data/Documents/wef/excel-chord-diagrams.xml`) and restart Excel.

### Excel for the Web / Linux

1. Download **`manifest.xml`** from the latest release (or directly from `https://mykola-lyutenko.github.io/excel-chord-diagrams/manifest.xml`).
2. Open a workbook in Excel on the web.
3. Go to **Home → Add-ins → More Add-ins → My Add-ins → Upload My Add-in** and select `manifest.xml`.

---

## Quick Start

1. Type chords or progressions into Excel cells (single chord or multiple bars per cell).
2. Open the **Chord Diagrams** taskpane and choose your instrument and tuning.
3. Select the cells or entire chart (plain headings like `INTRO` or `VERSE` are ignored automatically) and click **Convert selection to diagrams**.
4. Click any chord cell to switch voicings in the **Cell Inspector**, transpose the selection (`-2`, `-1`, `+1`, `+2`), or open **Vector PDF Studio**.

---

## Notation Syntax

### Chords & Progressions

| Syntax | Meaning |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Single chord (International `B`/`Bb` default; European `H`/`B` in Settings) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Slash chord (bass note strictly lowest) |
| `Am F C G` or `\| Am \| F \| C \| G \|` | Progression in one cell (`\|` draws a dashed bar line) |

### Reprises, Voltas, Codas & Navigation (International Notation)

| Syntax | Rendered Mark |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Start / end / double repeat barline |
| `:\| x2` / `:\| ×3` / `:\| 4x` | End repeat with repeat count |
| `[1.]`, `[2.]`, `[1-2.]`, `1. Am7` | Volta bracket above chord |
| `Segno` or `𝄋` | Segno sign |
| `Coda` or `𝄌` or `⊕` | Coda sign with label |
| `To Coda` / `al Coda` / `→ Coda` | Jump to Coda cue |
| `D.S.`, `D.S. al Coda`, `D.S. al Fine` | Return to Segno |
| `D.C.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | Return to start and ending |

Marks work both **alongside chords** (`Segno |: Cmaj9 C`, `[1.] Am7`, `G/B :| x2`, `G/B (To Coda)`) and in **standalone cells** (`Coda`, `D.S. al Coda`, `|:`).

### Example Song Sheet in Excel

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

## Supported Instruments

| Category | Instruments |
| --- | --- |
| **Guitars** | 6-String Guitar (Standard, Eb, D, Drop D, Double Drop D, Drop C, DADGAD, Open G/D/E), 7-String Classical (Open G), 7-String Electric, 8-String Guitar, Guitalele |
| **Folk / Small** | Ukulele (High-G, Low-G, D-tuning, Baritone), Mandolin / 4-String Domra, 4-String Tenor Banjo / Bouzouki, 5-String Banjo, 3-String Domra, 3-String Balalaika |
| **Bass** | 4-String Bass, 5-String Bass |
| **Keyboards** | Piano / Synth (floating `C/F`-anchored 2-octave keyboard, 1-hand voicings up to 5 notes within a 9th, true slash inversions, and voice leading) |

Tune individual strings or transpose the entire tuning by ±½ step directly in the taskpane.

---

## Vector PDF Studio (Multi-Range)

Excel's built-in PDF export and *Microsoft Print to PDF* re-compress cell images into lossy JPEG, creating visible artifacts around lines.
**Vector PDF Studio** generates **100% vector PDFs** directly from SVG primitives and embedded TrueType fonts (zero raster images, zero JPEG):

- **Multiple ranges on one or several sheets**:
  - **+ Add Selection** and **+ Add Sheet** capture additional ranges directly from Excel onto the current or a new PDF page.
  - Each range has independent alignment, scale, borders, theme, and target page.
- **Relative inter-range alignment**:
  - When 2+ ranges share a page, anchor any range relative to another: **below**, **above**, **right of**, **left of**, or **overlap / axis alignment**.
  - Cross-axis alignment: **start**, **center**, **end**, or **match anchor size**.
  - Configurable gap, fine `X / Y` offset, and quick actions: **Stack vertically**, **Side by side**, **Distribute vert. / horiz.**
- **Paper formats**:
  - **Fit to selection** (wraps all ranges on the page + margins automatically)
  - **All ISO standards**: `A0–A10`, `B0–B10`, `C0–C10`, `RA0–RA4`, `SRA0–SRA4`
  - **US standards**: `US Letter`, `Legal`, `Tabloid/Ledger`, `Half Letter`, `Junior Legal`, `Executive`, `Government Letter`, `Folio`, `ANSI A–E`, `ARCH A–E / E1`
  - **Custom & combined formats**: `mm / cm / in / pt`, tiled sheets (`A4×3`), joined sheets (`A4 + A5`), mixed axes, and per-page overrides
- **Margins, borders & alignment**: 4-side margins, `3×3` sheet alignment per block, borders (none / subtle gridlines / Excel borders / both).

---

## Interface Language & Auto-Update

- **Language source** (*Settings → Interface Language*):
  - **Follow Excel language** (default), **Follow OS language**, or **Manual** (85 languages).
  - Unsupported Excel/OS languages automatically fall back to **English**.
  - When Russian is detected as the Excel/OS language, a prompt offers **Ukrainian**, **English**, or the **user's country language** (when supported).
- **Auto-update** (*Settings → Auto-Update*):
  - Automatically checks `version.json` on startup.
  - Applies web updates seamlessly (or via **Update now**); links directly to the latest installer when the manifest updates.

---

## Local Development & Releases

Requires **Node.js 20+**.

```bash
npm install
npm test              # Run all Vitest tests
npm run dev           # Local HTTPS dev server at https://localhost:3443
npm run build:pages   # Build static GitHub Pages bundle + manifest.xml + version.json
```

### Publishing a New Release

1. Bump version in `package.json`, commit, and push to `main` — GitHub Pages deploys automatically.
2. Tag and push to build and attach `ExcelChordDiagrams-Setup-win.exe`, `ExcelChordDiagrams-Installer-macos.dmg`, `manifest.xml`, and `SHA256SUMS.txt` to **GitHub Releases**:

```bash
git tag v1.2.0
git push origin v1.2.0
```

---

## License

Code: [MIT License](../../LICENSE).
Embedded PDF fonts (`Liberation Sans`): [SIL Open Font License 1.1](../../assets/fonts/OFL.txt).
