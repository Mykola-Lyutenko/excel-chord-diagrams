# Excel Chord Diagrams

**English** | **[Українська](README.uk.md)**

Microsoft Excel Add-in that converts chord symbols, progressions, and musical form marks in cells directly into **in-cell chord diagrams** — with a built-in **100% Vector PDF Studio** (zero rasterization, zero JPEG artifacts, zero backend).

---

## Features

- **In-cell embedding**: Diagrams replace text directly inside Excel cells (`LocalImage` / `Place in Cell`) with an automatic OOXML fallback.
- **Bidirectional Text ⇄ Diagram**: Original notation, voicings, pins, instrument, and tuning are stored in image `altText` — revert to text, transpose in-place, or switch voicings anytime.
- **15 instruments + custom tunings**: 6/7/8-string guitars, guitalele, ukulele, mandolin, 4/5-string banjo, 4/5-string bass, domra, balalaika, and 2-octave piano/keyboard. Per-string tuning editor and half-step shift included.
- **Global voicing optimization (Viterbi DP)**: Selects ergonomic fret transitions across an entire progression (within a cell and across neighboring cells in a row), including the first chord.
- **Strict slash-chord bass**: Slash chords (`C/G`, `D/F#`, `Am/F#`) strictly place the requested bass note as the lowest sounding pitch.
- **Reprises, voltas, codas & segno**: Pure-vector repeat bars (`|:`, `:|`, `:|:`, `x2`), volta brackets (`[1.]`, `[2.]`), `Segno`, `Coda`, `To Coda`, `D.S.`, `D.C.`, `Fine`. Rows with top signs automatically expand so all chord grids keep identical visual height.
- **Independent Vector PDF Studio**: Live multi-page preview, zero raster/JPEG noise, embedded Unicode fonts (full Cyrillic + Latin), all ISO / US / ANSI / ARCH paper sizes, selection-sized pages, custom & combined formats, 4-sided margins, Excel borders control, and 3×3 page alignment.
- **Built-in Undo stack**: 15-step rollback for conversions, transpositions, reverts, and row/column resizes.

---

## Installation

Download the installer for your system from [**GitHub Releases**](https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest).
No Node.js, local server, or administrator privileges required.

### Windows (Excel Desktop)

1. Download **`ExcelChordDiagrams-Setup-win.exe`**.
2. Run the installer (if Windows SmartScreen prompts for an unsigned app: *More info → Run anyway*).
3. Restart Microsoft Excel.
4. Click **Chord Diagrams** (*Сітки акордів*) on the **Home** tab (or *Insert → Add-ins → Developer Add-ins*).

**Uninstall**: Open *Windows Settings → Apps → Excel Chord Diagrams (Excel Add-in) → Uninstall*.

### macOS (Excel Desktop)

1. Download **`ExcelChordDiagrams-Installer-macos.dmg`**.
2. Open the `.dmg`, right-click **`Install Excel Chord Diagrams.app`** → **Open** (to bypass Gatekeeper for unsigned apps).
3. Restart Microsoft Excel.
4. Open **Insert → Add-ins → My Add-ins** (or **Home → Chord Diagrams**).

**Uninstall**: Open the `.dmg` and run **`Uninstall Excel Chord Diagrams.app`** (or delete `~/Library/Containers/com.microsoft.Excel/Data/Documents/wef/excel-chord-diagrams.xml`) and restart Excel.

### Excel for the Web / Linux

1. Download **`manifest.xml`** from the latest Release (or directly from `https://mykola-lyutenko.github.io/excel-chord-diagrams/manifest.xml`).
2. Open a workbook in Excel for the Web.
3. Go to **Home → Add-ins → More Add-ins → My Add-ins → Upload My Add-in** and select `manifest.xml`.

---

## Quick Start

1. Type chords or progressions into Excel cells (one chord or a whole bar per cell).
2. Open the **Chord Diagrams** taskpane and choose your instrument/tuning.
3. Select the cells (or the whole sheet — headings and lyrics are automatically ignored) and click **Convert Selection to Diagrams** (*Перетворити виділення в сітки*).
4. Click any diagram cell to preview and switch alternative voicings in the **Cell Inspector**, transpose in-place (`-2`, `-1`, `+1`, `+2`), or click **Vector PDF Studio** (*Майстер векторного PDF*) to export a print-ready PDF.

---

## Syntax Reference

### Chords & Progressions

| Syntax | Meaning |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Single chord (International notation `B`/`Bb` by default; European `H`/`B` available in Settings) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Slash chord (bass note strictly lowest sounding pitch) |
| `Am F C G` or `\| Am \| F \| C \| G \|` | Multi-chord progression strip in one cell (bars `\|` render as dashed dividers) |

### Reprises, Voltas, Codas & Navigation (International Notation)

| Syntax | Rendered Symbol |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Start repeat / End repeat / Double repeat barline |
| `:\| x2` / `:\| ×3` / `:\| 4x` | End repeat with repeat count badge |
| `[1.]`, `[2.]`, `[1-2.]`, `1. Am7` | Volta ending bracket above chord(s) |
| `Segno` or `𝄋` | Segno glyph |
| `Coda` or `𝄌` or `⊕` | Coda glyph + label |
| `To Coda` / `al Coda` / `→ Coda` | Jump-to-Coda badge |
| `D.S.`, `D.S. al Coda`, `D.S. al Fine` | Dal Segno navigation marks |
| `D.C.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | Da Capo & Fine marks |

All marks work both **combined with chords** (`Segno |: Cmaj9 C`, `[1.] Am7`, `G/B :| x2`, `G/B (To Coda)`) and as **standalone cells** (`Coda`, `D.S. al Coda`, `|:`).

### Example Sheet Layout

| | A | B | C | D |
| --- | --- | --- | --- | --- |
| **1** | `INTRO` | | | |
| **2** | `G` | `D/F#` | `Cadd9/E` | `Dsus4 D` |
| **3** | `VERSE` | | | |
| **4** | `Segno \|: Cmaj9 C` | `Dsus4 D` | `G` | `G/B (To Coda)` |
| **5** | `[1.] Am7` | `C/G` | `D/F#` | `G/B :\| x2` |
| **6** | `[2.] Am7` | `C/G` | `B7sus4/F#` | `B7` |
| **7** | `Coda` | `Em7` | `G/D` | `G Fine` |

---

## Supported Instruments

| Category | Instruments |
| --- | --- |
| **Guitars** | 6-string Guitar (Standard, Eb, D, Drop D, Double Drop D, Drop C, DADGAD, Open G/D/E), 7-string Classical (Open G), 7-string Electric, 8-string Guitar, Guitalele |
| **Small / Folk** | Ukulele (High-G, Low-G, D-tuning, Baritone), Mandolin / 4-string Domra, 4-string Tenor Banjo / Bouzouki, 5-string Banjo, 3-string Domra, 3-string Balalaika |
| **Bass** | 4-string Bass, 5-string Bass |
| **Keyboard** | Piano / Keyboard (2-octave visual keyboard with inversions & voice-leading) |

Any fretted string can be retuned individually in the taskpane, or shifted ±½ step across all strings.

---

## Vector PDF Studio

Excel's built-in PDF export and *Microsoft Print to PDF* re-compress in-cell PNG images into lossy JPEG, creating visible artifacts around sharp lines.
The built-in **Vector PDF Studio** generates a **100% pure vector PDF** directly from SVG paths and embedded TrueType fonts (zero raster images, zero JPEG streams):

- **Page sizes**:
  - **Fit to selection** (1 seamless page sized directly to selection + margins)
  - **ISO**: `A0–A10`, `B0–B10`, `C0–C10`, `RA0–RA4`, `SRA0–SRA4`
  - **North American**: `US Letter`, `Legal`, `Tabloid/Ledger`, `Half Letter`, `Junior Legal`, `Executive`, `Government Letter`, `Folio`, `ANSI A–E`, `ARCH A–E / E1`
  - **Custom**: arbitrary width × height in `mm`, `cm`, `in`, or `pt`
  - **Combined formats**: multi-sheet tiling (`A4×3`, `N×M`), horizontal/vertical format joining (`A4 + A5`), mixed axes (`Width A3 × Height Letter`), and **per-page format overrides** inside multi-page PDFs
- **Margins**: independent Top / Right / Bottom / Left (`mm`, `cm`, `in`, `pt`) with quick presets and preview margin guides
- **Alignment**: 3×3 alignment matrix (Left/Center/Right × Top/Center/Bottom)
- **Cell borders**: None / Subtle gridlines / Real Excel borders only / Gridlines + Excel borders
- **Scaling**: Fit width / Fill width / Fit to 1 page / Custom scale (`25%–300%`)

---

## Local Development & Releasing

Requires **Node.js 20+**.

```bash
npm install
npm test              # Run all Vitest unit & integration tests
npm run dev           # Start local HTTPS dev server on https://localhost:3443
npm run build:pages   # Build static GitHub Pages bundle + production manifest.xml
```

### Publishing a New Release

1. Enable **Settings → Pages → Source: GitHub Actions** in your repository once.
2. Push to `main` to deploy the static add-in to GitHub Pages.
3. Tag and push a version to automatically build and publish Windows `.exe`, macOS `.dmg`, and `manifest.xml` to **GitHub Releases**:

```bash
git tag v1.0.0
git push origin v1.0.0
```

---

## License

Code: [MIT License](LICENSE).
Embedded PDF fonts (`Liberation Sans`): [SIL Open Font License 1.1](assets/fonts/OFL.txt).
