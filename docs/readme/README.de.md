# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **[English](README.en.md)** | **Deutsch** | [Alle 85 Sprachen](../../README.md)

Ein Microsoft-Excel-Add-in, das Akkordnotation, Akkordfolgen und musikalische Formzeichen in **direkt in Zellen eingebettete Akkorddiagramme** umwandelt — mit einem eigenständigen **100% Vektor-PDF-Studio für mehrere Bereiche** (ohne Rasterung, ohne JPEG-Artefakte, ohne Backend), einer integrierten **Audio-Registerkarte** für realistische Wiedergabe und **WAV / MP3 / MIDI**-Export, **85 Oberflächensprachen** und **Auto-Update**.

---

## Funktionen

- **Direkt in Zellen eingebettet**: Diagramme ersetzen den Text innerhalb der Zellen (`LocalImage` / *In Zelle platzieren*) mit automatischem OOXML-Fallback.
- **Zwei-Wege-Umwandlung Notation ⇄ Diagramm**: Originaltext, gewählte Voicings, Sperren, Instrument und Stimmung werden im `altText` des Bildes gespeichert — jederzeit in Text zurückwandeln, Diagramme direkt transponieren oder Voicings wechseln.
- **15 Instrumente + eigene Stimmungen**: 6/7/8-saitige Gitarren, Guitalele, Ukulele, Mandoline, 4/5-saitiges Banjo, 4/5-saitiger Bass, Domra, Balalaika und 2-Oktaven-Klavier. Jede Saite einzeln bearbeiten oder die gesamte Stimmung um ±½ Ton verschieben.
- **Globale Übergangsoptimierung (Viterbi-Algorithmus)**: wählt die flüssigste Griffsequenz über den gesamten ausgewählten Bereich hinweg in der Leserichtung der aktiven Oberflächensprache (LTR / RTL), einschließlich des Anfangsakkords.
- **Daumen (`0`) auf der 6. Saite**: optionaler (standardmäßig aktivierter) Daumengriff über das Griffbrett auf der 6. Saite für ergonomische 6-saitige Gitarren-Voicings (z. B. `D/F#`: `6→0`, `5–4` leer, `3→1`, `2→3`, `1→2`).
- **Strikter Basston bei Slash-Akkorden**: Bei `C/G`, `D/F#`, `Am/F#` ist garantiert der Basston der tiefste klingende Ton.
- **Wiederholungen, Volten, Codas und Segno**: gestochen scharfe Vektorzeichen (`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.S. con rep.`, `D.C.`, `D.C. con rep.`, `Fine`). Zeilen mit oberen Zeichen erweitern sich automatisch und Nachbarakkorde erhalten transparenten oberen Abstand, damit alle Akkordgitter exakt gleich groß bleiben.
- **Audiowiedergabe & -export (Audio-Tab)**: spielt ausgewählte Excel-Zellen (`1 cell = 1 measure`) unter Berücksichtigung aller Wiederholungen und Sprünge ab — mit 10 integrierten 48 kHz-Studio-Sample-Bänken, Spielweisen für Zupf-/Saiteninstrumente (*Strum*, *Fingerpicking*, *Single Hit*, *Arpeggio*), Klavierstilen (*Chord*, *Arpeggio*, *Broken Chord* einmalig oder wiederholend), konfigurierbaren Taktarten und Akkorddauern, 3 Abtastraten-Modi sowie Offline-Export nach **WAV (16/24-bit)**, **MP3** und **MIDI**.
- **100% Vektor-PDF-Studio (Mehrbereich)**: seitenweise Live-Vorschau, 0% Raster-/JPEG-Rauschen, **mehrere Excel-Bereiche** auf dieselbe oder separate Seiten setzen, **Bereiche relativ zueinander** oder an Seitenrändern ausrichten, alle ISO / US / ANSI / ARCH-Formate, Seitengröße an Auswahl anpassen, benutzerdefinierte & kombinierte Formate, 4-seitige Ränder und Zellrahmen.
- **85 Oberflächensprachen**: automatisch der **Excel-Sprache** oder **Systemsprache** folgen oder **manuell** wählen (automatischer Englisch-Fallback für nicht unterstützte Sprachen).
- **Auto-Update**: prüft `version.json` im Hintergrund und wendet Updates mit einem Klick an (oder verlinkt bei Manifest-Änderungen direkt auf den neuesten Installer).
- **Integriertes Rückgängig**: 15-stufiger Verlauf zur Wiederherstellung von Zellinhalten, Zeilenhöhen und Spaltenbreiten.

---

## Installation

Laden Sie den Installer für Ihr Betriebssystem über [**GitHub Releases**](https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest) herunter.
Kein Node.js, kein lokaler Server und keine Administratorrechte erforderlich.

### Windows (Desktop-Excel)

1. Laden Sie **`ExcelChordDiagrams-Setup-win.exe`** herunter.
2. Starten Sie den Installer (falls Windows SmartScreen vor einer unsignierten Datei warnt: *Weitere Informationen → Trotzdem ausführen*).
3. Starten Sie Microsoft Excel neu.
4. Klicken Sie auf **Chord Diagrams** auf der Registerkarte **Start** (oder *Einfügen → Add-ins → Entwickler-Add-ins*).

**Deinstallation**: *Windows-Einstellungen → Apps → Excel Chord Diagrams (Excel Add-in) → Deinstallieren*.

### macOS (Desktop-Excel)

1. Laden Sie **`ExcelChordDiagrams-Installer-macos.dmg`** herunter.
2. Öffnen Sie die `.dmg`, Rechtsklick auf **`Install Excel Chord Diagrams.app`** → **Öffnen**.
3. Starten Sie Microsoft Excel neu.
4. Öffnen Sie **Einfügen → Add-ins → Meine Add-ins** (oder **Start → Chord Diagrams**).

**Deinstallation**: Öffnen Sie die `.dmg` und starten Sie **`Uninstall Excel Chord Diagrams.app`** (oder löschen Sie `~/Library/Containers/com.microsoft.Excel/Data/Documents/wef/excel-chord-diagrams.xml`) und starten Sie Excel neu.

### Excel für das Web / Linux

1. Laden Sie **`manifest.xml`** aus dem neuesten Release herunter (oder direkt von `https://mykola-lyutenko.github.io/excel-chord-diagrams/manifest.xml`).
2. Öffnen Sie eine Arbeitsmappe in Excel für das Web.
3. Gehen Sie zu **Start → Add-ins → Weitere Add-ins → Meine Add-ins → Mein Add-in hochladen** und wählen Sie `manifest.xml`.

---

## Schnellstart

1. Geben Sie Akkorde oder Akkordfolgen in Excel-Zellen ein (einzelner Akkord oder mehrere Takte pro Zelle).
2. Öffnen Sie den Aufgabenbereich **Chord Diagrams** und wählen Sie Instrument und Stimmung.
3. Markieren Sie die Zellen oder das gesamte Leadsheet (einfache Überschriften wie `INTRO` oder `VERSE` werden automatisch ignoriert) und klicken Sie auf **Auswahl in Diagramme umwandeln**.
4. Klicken Sie auf eine beliebige Akkordzelle, um im **Zelleninspektor** Voicings zu wechseln, die Auswahl zu transponieren (`-2`, `-1`, `+1`, `+2`) oder das **Vektor-PDF-Studio** zu öffnen.
5. Wechseln Sie zur Registerkarte **Audio**, um den ausgewählten Bereich anzuhören, Anschlags-, Zupf- oder Klavierbegleitung auszuwählen, Taktart und Akkorddauern pro Zelle anzupassen und nach **WAV**, **MP3** oder **MIDI** zu exportieren.

---

## Notationssyntax

### Akkorde & Akkordfolgen

| Syntax | Bedeutung |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Einzelner Akkord (Standard: International `B`/`Bb`; Europäisch `H`/`B` in den Einstellungen) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Slash-Akkord (Basston strikt als tiefster Ton) |
| `Am F C G` oder `\| Am \| F \| C \| G \|` | Akkordfolge in einer Zelle (`\|` zeichnet einen gestrichelten Taktstrich) |
| `N.C.` / `%` (oder `𝄎`) | Pause ohne Akkord / vorherigen Takt im Audio-Tab wiederholen |

### Wiederholungen, Volten, Codas & Navigation (Internationale Notation)

| Syntax | Dargestelltes Zeichen |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Wiederholungszeichen Anfang / Ende / doppelt |
| `:\| x2` / `:\| ×3` / `:\| 4x` | Wiederholungsende mit Wiederholungszahl |
| `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `1. Am7` | Voltenklammer über dem Akkord (einschließlich Mehrfachendungen und verschachtelter Volten) |
| `Segno` oder `𝄋` | Segno-Zeichen |
| `Coda` oder `𝄌` oder `⊕` | Coda-Zeichen mit Beschriftung |
| `To Coda` / `al Coda` / `→ Coda` | Sprung zur Coda |
| `D.S.`, `D.S. con rep.`, `D.S. al Coda`, `D.S. al Fine` | Rücksprung zum Segno (`con rep.` spielt innere Wiederholungen beim Rücksprung erneut) |
| `D.C.`, `D.C. con rep.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | Rücksprung zum Anfang (`con rep.` mit Wiederholungen) und Schluss |

Zeichen funktionieren sowohl **neben Akkorden** (`Segno |: Cmaj9 C`, `[1.] Am7`, `G/B :| x2`, `G/B (To Coda)`) als auch in **eigenständigen Zellen** (`Coda`, `D.S. al Coda`, `|:`).

### Beispiel-Songsheet in Excel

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

## Unterstützte Instrumente

| Kategorie | Instrumente |
| --- | --- |
| **Gitarren** | 6-saitige Gitarre (Standard, Eb, D, Drop D, Double Drop D, Drop C, DADGAD, Open G/D/E), 7-saitige Konzertgitarre (Open G), 7-saitige E-Gitarre, 8-saitige Gitarre, Guitalele |
| **Folk / Klein** | Ukulele (High-G, Low-G, D-Stimmung, Bariton), Mandoline / 4-saitige Domra, 4-saitiges Tenorbanjo / Bouzouki, 5-saitiges Banjo, 3-saitige Domra, 3-saitige Balalaika |
| **Bass** | 4-saitiger Bass, 5-saitiger Bass |
| **Tasteninstrumente** | Klavier / Synth (schwebende, an `C/F` verankerte 2-Oktaven-Tastatur, einhändige Voicings bis zu 5 Tönen innerhalb einer None, echte Slash-Umkehrungen und Stimmführung) |

Stimmen Sie einzelne Saiten oder transponieren Sie die gesamte Stimmung um ±½ Ton direkt im Aufgabenbereich.

---

## Vektor-PDF-Studio (Mehrbereich)

Der integrierte PDF-Export von Excel und *Microsoft Print to PDF* komprimieren Zellbilder erneut zu verlustbehaftetem JPEG und erzeugen sichtbare Artefakte um Linien.
Das **Vektor-PDF-Studio** erstellt **100% Vektor-PDFs** direkt aus SVG-Primitiven und eingebetteten TrueType-Schriften (null Rasterbilder, null JPEG):

- **Mehrere Bereiche auf einer oder mehreren Seiten**:
  - **+ Auswahl hinzufügen** und **+ Blatt hinzufügen** erfassen weitere Bereiche direkt aus Excel auf die aktuelle oder eine neue PDF-Seite.
  - Jeder Bereich besitzt eigene Einstellungen für Ausrichtung, Skalierung, Rahmen, Design und Zielseite.
- **Relative Ausrichtung zwischen Bereichen**:
  - Teilen sich 2 oder mehr Bereiche eine Seite, verankern Sie jeden Bereich relativ zu einem anderen: **unterhalb**, **oberhalb**, **rechts von**, **links von** oder **Überlagerung / Achsenausrichtung**.
  - Querachsen-Ausrichtung: **Anfang**, **Zentrieren**, **Ende** oder **Größe des Bezugs übernehmen**.
  - Einstellbarer Abstand, feiner `X / Y`-Versatz und Schnellaktionen: **Untereinander**, **Nebeneinander**, **Vert. / Horiz. verteilen**.
- **Papierformate**:
  - **An Auswahl anpassen** (umschließt alle Bereiche auf der Seite + Ränder automatisch)
  - **Alle ISO-Standards**: `A0–A10`, `B0–B10`, `C0–C10`, `RA0–RA4`, `SRA0–SRA4`
  - **US-Standards**: `US Letter`, `Legal`, `Tabloid/Ledger`, `Half Letter`, `Junior Legal`, `Executive`, `Government Letter`, `Folio`, `ANSI A–E`, `ARCH A–E / E1`
  - **Benutzerdefinierte & kombinierte Formate**: `mm / cm / in / pt`, mehrteilige Bögen (`A4×3`), verbundene Bögen (`A4 + A5`), gemischte Achsen und seitenspezifische Überschreibungen
- **Ränder, Rahmen & Ausrichtung**: 4-seitige Ränder, `3×3`-Ausrichtung pro Block auf der Seite, Rahmen (keine / dezentes Gitternetz / Excel-Rahmen / beides).

---

## Audiowiedergabe & -export (Audio-Tab)

Die eigene Registerkarte **Audio** gibt ausgewählte Excel-Zellen wieder (sowohl umgewandelte Diagramme mit exakt gespeicherten Voicings und Stimmung als auch reinen Akkordtext) und exportiert Audiodateien vollständig offline ohne Backend:

- **1 Zelle = 1 Takt, zellbasierte Formatierung & Auflösung musikalischer Formen**:
  - **Tempo & Taktart** und **Spielweise** verhalten sich wie Excel-Zellformatierungen: Sie gelten für die gesamte Auswahl, eine einzelne Zelle oder eine beliebige Teilmenge von Takten (in Excel oder in der Zeitleiste per Klick, `Shift`, `Ctrl` oder Klick auf eine Abschnittsüberschrift), wobei jede Zelle ihren eigenen BPM-Wert, ihre Taktart, ihre Akkorddauer-Aufteilung (`3 + 1` usw.) und ihre Spielweise beibehält.
  - Löst automatisch Wiederholungen (`|: ... :|`, `xN`), Mehrfachendungen und verschachtelte Volten (`[1-2.]`, `[1.]`, `[2.] :|`, `[3.]`), `Segno`, `Coda`, `To Coda`, `D.S.` / `D.S. con rep.`, `D.C.` / `D.C. con rep.`, `Fine`, Pausen (`N.C.`) und Faulenzer/Taktwiederholungen (`%`) auf.
  - Unterstützt konfigurierbare Taktarten (`4/4`, `3/4`, `2/4`, `6/8`, `12/8`, `5/4`, `7/8`, benutzerdefiniert), Tempo (`BPM`), Metronom und Live-Hervorhebung des aktuellen Taktes.
- **Spielweisen für Bundinstrumente**:
  - **Strum** — integrierte Voreinstellungen und Schritt-Raster-Editor (`↓`, `↓s`, `↑`, `✕`, `B`, Abdämpfen).
  - **Fingerpicking** — Saitenrollen-Matrixeditor (`1`, `2`, `3`, `B2`, `B`).
  - **Einzelschlag** oder **Arpeggio** — einmalig zu Akkordbeginn **oder wiederholt in einem gewählten rhythmischen Notenwert** (`1/1`, `1/2.`, `1/2`, `1/4.`, `1/4`, `1/8.`, `1/8`, `1/8T`, `1/16`), mit einstellbarer Richtung und Roll-Timing.
- **Spielweisen für Klavier**:
  - **Blockakkord**, **Arpeggio** oder **Gebrochener Akkord** (Stimmenmatrix-Editor).
  - Jeder Modus spielt entweder **einmalig zu Beginn jedes Akkords** oder **wiederholt sich im gewählten rhythmischen Notenwert** (Ganze, Halbe, Viertel, Achtel, punktierte Noten und Triolen).
- **48 kHz-Studio-Samples & konfigurierbare Abtastrate**:
  - 10 integrierte 48 kHz-Studio-Sample-Bänke (Stahl- und Nylonsaiten-Akustikgitarren, E-Gitarre, Ukulele, Bass, Konzertflügel, E-Piano, Harfe/Zupfinstrument) + latenzfreier Fallback-Synthesizer.
  - **3 Live-Abtastraten-Modi**: **Auto** (`48 kHz` mit automatischem Fallback auf die Systemrate des OS-Treibers), **System** und **Manuell** (mit sicherem Fallback auf die Systemrate, falls der OS-Audiotreiber die angeforderte Rate ablehnt).
- **Offline-Export von Audiodateien**:
  - Ein-Klick-Export nach **WAV** (`16-bit` / `24-bit PCM` mit wählbarer Abtastrate), **MP3** (`128 / 192 / 256 / 320 kbps`) und **MIDI** (`.mid`).

---

## Oberflächensprache & Auto-Update

- **Sprachquelle** (*Einstellungen → Oberflächensprache*):
  - **Excel-Sprache verwenden** (Standard), **Systemsprache verwenden** oder **Manuell** (85 Sprachen).
  - Nicht unterstützte Excel-/Systemsprachen fallen automatisch auf **Englisch** zurück.
  - Wird Russisch als Excel-/Systemsprache erkannt, bietet ein Dialog **Ukrainisch**, **Englisch** oder die **Landessprache des Nutzers** (sofern unterstützt) zur Auswahl an.
- **Auto-Update** (*Einstellungen → Auto-Update*):
  - Prüft beim Start automatisch `version.json`.
  - Wendet Web-Updates nahtlos an (oder über **Jetzt aktualisieren**); verlinkt bei Manifest-Änderungen direkt auf den neuesten Installer.

---

## Lokale Entwicklung & Releases

Erfordert **Node.js 20+**.

```bash
npm install
npm test              # Alle Vitest-Tests ausführen
npm run dev           # Lokaler HTTPS-Entwicklungsserver unter https://localhost:3443
npm run build:pages   # Statisches GitHub-Pages-Bundle + manifest.xml + version.json erstellen
```

### Neues Release veröffentlichen

1. Version in `package.json` erhöhen, committen und auf `main` pushen — GitHub Pages wird automatisch bereitgestellt.
2. Tag setzen und pushen, um `ExcelChordDiagrams-Setup-win.exe`, `ExcelChordDiagrams-Installer-macos.dmg`, `manifest.xml` und `SHA256SUMS.txt` zu erstellen und an **GitHub Releases** anzuhängen:

```bash
git tag v1.4.0
git push origin v1.4.0
```

---

## Lizenz

Code: [MIT-Lizenz](../../LICENSE).
Eingebettete PDF-Schriften (`Liberation Sans`): [SIL Open Font License 1.1](../../assets/fonts/OFL.txt).
Studio-Audiosamples: CC0 1.0 Public Domain & `jlearman.jRhodes3c` (CC BY 4.0) — siehe [assets/samples/LICENSES.md](../../assets/samples/LICENSES.md).
