# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **[English](README.en.md)** | **Lëtzebuergesch** | [All 85 Sproochen](../../README.md)

E Microsoft Excel Add-in, dat Akkordnotatioun, Akkordfolgen a musikalesch Formzeechen an **Akkorddiagrammer direkt an den Zellen** ëmwandelt — mat engem onofhängege **100% Vektor Multi-Beräich PDF-Studio** (keng Rasteriséierung, keng JPEG-Artefakten, kee Backend), engem agebauten **Audio-Tab** fir realistesch Playback an Export op **WAV / MP3 / MIDI**, **85 Interface-Sproochen** an **automateschen Updates**.

---

## Funktiounen

- **Direkt an den Zellen agebettet**: Diagrammer ersetzen den Text an den Zellen (`LocalImage` / *An d'Zell setzen*) mat automateschem OOXML-Fallback.
- **Zwee-Wee Notatioun ⇄ Diagramm**: Originaltext, gewielt Grëffer, Spären, Instrument a Stëmmung ginn am Bild-`altText` gespäichert — setzt op Text zréck, transponéiert Diagrammer direkt oder wiesselt Grëffer zu all Moment.
- **15 Instrumenter + eege Stëmmungen**: 6/7/8-Säite-Gittaren, Guitalele, Ukulele, Mandolin, 4/5-Säite-Banjo, 4/5-Säite-Bass, Domra, Balalaika an 2-Oktave-Piano. Ännert all Säit eenzel oder verréckelt déi ganz Stëmmung ëm ±½ Toun.
- **Global Iwwergangsoptimiséierung (Viterbi-Algorithmus)**: wielt déi flëssegst Grëffsequenz iwwer de ganze gewielte Beräich an der Liesrichtung vun der aktiver Interface-Sprooch (LTR / RTL), inklusiv dem Ufanksakkord.
- **Daum (`0`) op der 6. Säit**: optionalen (standardméisseg aktivéierten) Daumen-iwwer-den-Hals-Grëff op der 6. Säit fir ergonomesch 6-Säite-Gittargrëffer (z. B. `D/F#`: `6→0`, `5–4` eidel, `3→1`, `2→3`, `1→2`).
- **Strikte Basstoun fir Slash-Akkorder**: bei `C/G`, `D/F#`, `Am/F#` ass garantéiert de Basstoun deen déifsten Toun.
- **Widderhuelungen, Volten, Codaen a Segno**: schaarf Vektorzeechen (`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.S. con rep.`, `D.C.`, `D.C. con rep.`, `Fine`). Zeile mat Zeechen uewendriwwer gi vun eleng méi héich an Nopeschakkorder kréien en transparenten ieweschten Ofstand, sou datt all Akkordgitter d'selwecht grouss bleiwen.
- **Audio-Playback & Export (Audio-Tab)**: spillt gewielt Excel-Zellen of (`1 Zell = 1 Takt`) a respektéiert all Widderhuelungen a Spréng, mat 10 agebauten `48 kHz` Studio-Sample-Banken, Zupf- a Schlagstiler fir Säiteninstrumenter (*Schlagbegleedung*, *Fingerpicking*, *Eenzelschlag*, *Arpeggio*), Piano-Stiler (*Akkord*, *Arpeggio*, *Gebrachenen Akkord* eemol oder widderhuelend), konfiguréierbaren Taktarten an Akkorddauer, 3 Sample-Rate-Modi an Offline-Export op **WAV (`16-bit`/`24-bit`)**, **MP3** a **MIDI**.
- **100% Vektor Multi-Beräich PDF-Studio**: Live-Virschau Säit fir Säit, 0% Raster-/JPEG-Rauschen, setzt **méi Excel-Beräicher** op d'selwecht oder op getrennte Säiten, **riicht Beräicher relativ zueneen** oder zu de Säiteränner aus, all ISO / US / ANSI / ARCH Formater, Säitegréisst un Auswiel ugepasst, eege & kombinéiert Formater, 4-Säite-Ränner an Zelleränner.
- **85 Interface-Sproochen**: benotzt automatesch d'**Excel-Sprooch**, d'**System-Sprooch** oder **manuell** Auswiel (automatesche Wiessel op Englesch bei net ënnerstëtzte Sproochen).
- **Automatesch Updates**: préift `version.json` am Hannergrond an applizéiert Updates mat engem Klick (oder verlinkt op den aktuellen Installer wann de Manifest sech ännert).
- **Agebaut Réckgängeg maachen**: 15-Schrëtt-Historique, deen Zellinhalt, Zeilenhéichten a Kolonnebreeten erëm hierstellt.

---

## Installatioun

Luet den Installer fir Äre Betribssystem vu [**GitHub Releases**](https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest) erof.
Kee Node.js, kee lokale Server a keng Administratorrechter néideg.

### Windows (Desktop Excel)

1. Luet **`ExcelChordDiagrams-Setup-win.exe`** erof.
2. Start den Installer (wann Windows SmartScreen wéinst enger net signierter Datei warnt: *Méi Infoen → Trotzdeem ausféieren*).
3. Start Microsoft Excel nei.
4. Klickt op **Chord Diagrams** am Tab **Start** (oder *Aféieren → Add-ins → Entwéckler-Add-ins*).

**Deinstalléieren**: *Windows-Astellungen → Apps → Excel Chord Diagrams (Excel Add-in) → Deinstalléieren*.

### macOS (Desktop Excel)

1. Luet **`ExcelChordDiagrams-Installer-macos.dmg`** erof.
2. Maacht d'`.dmg` op, klickt riets op **`Install Excel Chord Diagrams.app`** → **Opmaachen**.
3. Start Microsoft Excel nei.
4. Maacht **Aféieren → Add-ins → Meng Add-ins** (oder **Start → Chord Diagrams**) op.

**Deinstalléieren**: maacht d'`.dmg` op a start **`Uninstall Excel Chord Diagrams.app`** (oder läscht `~/Library/Containers/com.microsoft.Excel/Data/Documents/wef/excel-chord-diagrams.xml`) a start Excel nei.

### Excel fir de Web / Linux

1. Luet **`manifest.xml`** vum leschte Release erof (oder direkt vun `https://mykola-lyutenko.github.io/excel-chord-diagrams/manifest.xml`).
2. Maacht eng Aarbechtsmap an Excel am Web op.
3. Gitt op **Start → Add-ins → Méi Add-ins → Meng Add-ins → Mäin Add-in eroplueden** a wielt `manifest.xml`.

---

## Schnellstart

1. Tippt Akkorder oder Akkordfolgen an Excel-Zellen (een Akkord oder méi Takte pro Zell).
2. Maacht den Aufgabeberäich **Chord Diagrams** op a wielt Äert Instrument an Är Stëmmung.
3. Wielt d'Zellen oder dat ganzt Blat aus (normal Iwwerschrëfte wéi `INTRO` oder `VERSE` ginn automatesch ignoréiert) a klickt op **Auswiel an Diagrammer ëmwandelen**.
4. Klickt op iergendeng Akkordzell, fir am **Zellen-Inspekter** Grëffer ze wiesselen, d'Auswiel ze transponéieren (`-2`, `-1`, `+1`, `+2`) oder de **Vektor-PDF-Studio** opzemaachen.
5. Wiesselt op den Tab **Audio**, fir de gewielte Beräich unzelauschteren, Schlagbegleedung, Fingerpicking oder Piano-Begleedung ze wielen, Taktart an Akkorddauer pro Zell unzepassen an op **WAV**, **MP3** oder **MIDI** ze exportéieren.

---

## Notatiounssyntax

### Akkorder & Akkordfolgen

| Syntax | Bedeitung |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Eenzelnen Akkord (International `B`/`Bb` als Standard; Europäesch `H`/`B` an den Astellungen) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Slash-Akkord (Basstoun strikt deen déifsten) |
| `Am F C G` oder `\| Am \| F \| C \| G \|` | Akkordfolleg an enger Zell (`\|` zeechent eng gestréchelt Taktlinn) |
| `N.C.` / `%` (oder `𝄎`) | Paus ouni Akkord / virdrun Takt am Audio-Tab widderhuelen |

### Widderhuelungen, Volten, Codaen & Navigatioun (International Notatioun)

| Syntax | Duerchgestalltent Zeechen |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Ufanks- / Enn- / duebel Widderhuelungszeechen |
| `:\| x2` / `:\| ×3` / `:\| 4x` | Widderhuelungsenn mat Zuel vun de Widderhuelungen |
| `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `1. Am7` | Volteklamer iwwert dem Akkord (inklusiv méi Schlëss a verschachtelt Volten) |
| `Segno` oder `𝄋` | Segno-Zeechen |
| `Coda` oder `𝄌` oder `⊕` | Coda-Zeechen mat Etikett |
| `To Coda` / `al Coda` / `→ Coda` | Sprong-Hiwäis op d'Coda |
| `D.S.`, `D.S. con rep.`, `D.S. al Coda`, `D.S. al Fine` | Zréck op de Segno (`con rep.` spillt bannescht Widderhuelungen beim Zréckgoen nach eng Kéier) |
| `D.C.`, `D.C. con rep.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | Zréck un den Ufank (`con rep.` mat Widderhuelungen) an Enn |

D'Zeeche funktionéiere souwuel **zesumme mat Akkorder** (`Segno |: Cmaj9 C`, `[1.] Am7`, `G/B :| x2`, `G/B (To Coda)`) wéi och an **eenzelen Zellen** (`Coda`, `D.S. al Coda`, `|:`).

### Beispill vun engem Liddblat an Excel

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

## Ënnerstëtzt Instrumenter

| Kategorie | Instrumenter |
| --- | --- |
| **Gittaren** | 6-Säite-Gittar (Standard, Eb, D, Drop D, Double Drop D, Drop C, DADGAD, Open G/D/E), 7-Säite-Klassesch (Open G), 7-Säite-Elektresch, 8-Säite-Gittar, Guitalele |
| **Folk / Kleng** | Ukulele (High-G, Low-G, D-Stëmmung, Bariton), Mandolin / 4-Säite-Domra, 4-Säite-Tenor-Banjo / Bouzouki, 5-Säite-Banjo, 3-Säite-Domra, 3-Säite-Balalaika |
| **Bass** | 4-Säite-Bass, 5-Säite-Bass |
| **Tasteninstrumenter** | Piano / Synth (schwiewend `C/F`-verankert 2-Oktave-Tastatur, 1-Hand-Grëffer bis zu 5 Téin bannent enger Non, echt Slash-Ëmkéierungen a Stëmmféierung) |

Stëmmt eenzel Säiten oder transponéiert déi ganz Stëmmung ëm ±½ Toun direkt am Aufgabeberäich.

---

## Vektor-PDF-Studio (Multi-Beräich)

Den agebauten PDF-Export vun Excel a *Microsoft Print to PDF* kompriméieren Zellbiller nei als verloschtbehaafte JPEG, wat siichtbar Artefakte ronderëm Linnen erstellt.
De **Vektor-PDF-Studio** generéiert **100% Vektor-PDFen** direkt aus SVG-Primitiven an agebette TrueType-Schrëften (keng Rasterbiller, kee JPEG):

- **Méi Beräicher op enger oder méi Säiten**:
  - **+ Auswiel derbäisetzen** a **+ Blat derbäisetzen** erfaasse weider Beräicher direkt aus Excel op déi aktuell oder eng nei PDF-Säit.
  - All Beräich huet eng eege Ausriichtung, Skaléierung, Ränner, Thema an Zilsäit.
- **Relativ Ausriichtung tëscht Beräicher**:
  - Wann 2+ Beräicher op enger Säit sinn, verankert all Beräich relativ zu engem aneren: **ënnert**, **iwwert**, **riets**, **lénks** oder **Iwwerlappung / Achs-Ausriichtung**.
  - Querachs-Ausriichtung: **Ufank**, **Mëtt**, **Enn** oder **Gréisst vum Anker iwwerhuelen**.
  - Konfiguréierbaren Ofstand, fein `X / Y` Verrécklung a Schnellaktiounen: **Vertikal stapelen**, **Niewenteneen**, **Vert. / horiz. verdeelen**.
- **Pabeierformater**:
  - **Un Auswiel upassen** (passt sech automatesch un all Beräicher op der Säit + Ränner un)
  - **All ISO-Standarden**: `A0–A10`, `B0–B10`, `C0–C10`, `RA0–RA4`, `SRA0–SRA4`
  - **US-Standarden**: `US Letter`, `Legal`, `Tabloid/Ledger`, `Half Letter`, `Junior Legal`, `Executive`, `Government Letter`, `Folio`, `ANSI A–E`, `ARCH A–E / E1`
  - **Eege & kombinéiert Formater**: `mm / cm / in / pt`, Kachelblieder (`A4×3`), verbonne Blieder (`A4 + A5`), gemëscht Achsen an individuell Säiteformater
- **Ränner, Rummen & Ausriichtung**: 4-Säite-Ränner, `3×3` Säitenausriichtung pro Block, Ränner (keng / dezente Gitterlinnen / Excel-Ränner / béid).

---

## Audio-Playback & Export (Audio-Tab)

Den eegenen **Audio**-Tab spillt gewielt Excel-Zellen of (souwuel ëmgewandelt Diagrammer mat hire genee gespäicherte Grëffer a Stëmmung wéi och normalen Akkordtext) an exportéiert Audiodateie komplett offline ouni Backend:

- **1 Zell = 1 Takt, Astellungen pro Zell & Opléise vun der musikalescher Form**:
  - **Tempo & Taktart** a **Spillstil** funktionéiere wéi d'Zellformatéierung an Excel: Si gëlle fir déi ganz Auswiel, eng eenzel Zell oder e beliebegen Deelberäich vun Takten (an Excel oder an der Timeline iwwer Klick, `Shift`, `Ctrl` oder Klick op eng Sektiounsiwwerschrëft), a jiddwer Zell behält hiren eegene BPM, hir Taktart, hir Akkorddauer-Opdeelung (`3 + 1`, asw.) an hire Spillstil.
  - Léist automatesch Widderhuelungen (`|: ... :|`, `xN`), Volte mat méi Schlëss a verschachtelt Volten (`[1-2.]`, `[1.]`, `[2.] :|`, `[3.]`), `Segno`, `Coda`, `To Coda`, `D.S.` / `D.S. con rep.`, `D.C.` / `D.C. con rep.`, `Fine`, Pausen (`N.C.`) a Simile-Taktwidderhuelungen (`%`) op.
  - Ënnerstëtzt konfiguréierbar Taktarten (`4/4`, `3/4`, `2/4`, `6/8`, `12/8`, `5/4`, `7/8`, eege), Tempo (`BPM`), Metronom a Live-Markéierung vum aktuellen Takt.
- **Spillstiler fir Säiteninstrumenter**:
  - **Schlagbegleedung** — agebaut Virstellungen a Schrëtt-Raster-Editor (`↓`, `↓s`, `↑`, `✕`, `B`, Dämpfung).
  - **Fingerpicking** — Säiterollen-Matrix-Editor (`1`, `2`, `3`, `B2`, `B`).
  - **Schlag** oder **Arpeggio** — spillt eemol um Ufank vum Akkord **oder widderhëlt sech mat enger gewielter rhythmescher Dauer** (`1/1`, `1/2.`, `1/2`, `1/4.`, `1/4`, `1/8.`, `1/8`, `1/8T`, `1/16`), mat konfiguréierbarer Richtung a Roll-Timing.
- **Piano-Spillstiler**:
  - **Blockakkord**, **Arpeggio** oder **Gebrachenen Akkord** (Stëmm-Matrix-Editor).
  - All Modus spillt entweder **eemol um Ufank vun all Akkord** oder **widderhëlt sech mat enger gewielter rhythmescher Dauer** (Ganz-, Hallef-, Véirel-, Aachtel-, punktéiert an Triolen-Noutendauer).
- **48 kHz Studio-Samples & konfiguréierbar Sample-Rate**:
  - 10 agebaut `48 kHz` Studio-Sample-Banken (Stol- an Nylon-Akustikgittaren, E-Gittar, Ukulele, Bass, Concertfligel, E-Piano, Harf/Gezupft) + Null-Latenz-Fallback-Synthesizer.
  - **3 Live-Sample-Rate-Modi**: **Auto** (`48 kHz` mat automateschem Fallback op d'Systemrate vum Betribssystem-Treiber), **System** a **Manuell** (mat sécherem Fallback op d'Systemrate wann den OS-Audiotreiber déi gefrot Rate refuséiert).
- **Offline-Export vun Audiodateien**:
  - E-Klick-Export op **WAV** (`16-bit` / `24-bit PCM` mat wielbarer Sample-Rate), **MP3** (`128 / 192 / 256 / 320 kbps`) a **MIDI** (`.mid`).

---

## Sprooch vun der Interface & Automatesch Updates

- **Sproochequell** (*Astellungen → Sprooch vun der Interface*):
  - **Excel-Sprooch benotzen** (Standard), **System-Sprooch benotzen** oder **Manuell** (85 Sproochen).
  - Net ënnerstëtzt Excel-/System-Sprooche wiesselen automatesch op **Englesch**.
  - Wann Russesch als Excel-/System-Sprooch erkannt gëtt, bitt en Dialog **Ukrainesch**, **Englesch** oder d'**Landessprooch vum Benotzer** (wann ënnerstëtzt) un.
- **Automatesch Updates** (*Astellungen → Automatesch Updates*):
  - Préift beim Start automatesch `version.json`.
  - Applizéiert Web-Updates nahtlos (oder iwwer **Elo aktualiséieren**); verlinkt direkt op den aktuellen Installer wann de Manifest aktualiséiert gëtt.

---

## Lokal Entwécklung & Releases

Erfuerdert **Node.js 20+**.

```bash
npm install
npm test              # All Vitest-Tester ausféieren
npm run dev           # Lokalen HTTPS Dev-Server op https://localhost:3443
npm run build:pages   # Statesche GitHub Pages Bundle + manifest.xml + version.json bauen
```

### En neie Release verëffentlechen

1. Versioun an `package.json` erhéijen, committen an op `main` pushen — GitHub Pages deployéiert automatesch.
2. Taggen a pushen, fir `ExcelChordDiagrams-Setup-win.exe`, `ExcelChordDiagrams-Installer-macos.dmg`, `manifest.xml` a `SHA256SUMS.txt` ze bauen an un **GitHub Releases** unzehänken:

```bash
git tag v1.4.0
git push origin v1.4.0
```

---

## Lizenz

Code: [MIT-Lizenz](../../LICENSE).
Agebette PDF-Schrëften (`Liberation Sans`): [SIL Open Font License 1.1](../../assets/fonts/OFL.txt).
Studio-Audiosamplen: CC0 1.0 Public Domain & `jlearman.jRhodes3c` (CC BY 4.0) — kuckt [assets/samples/LICENSES.md](../../assets/samples/LICENSES.md).
