# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **[English](README.en.md)** | **Deutsch** | [Alle 85 Sprachen](../../README.md)

Ein Microsoft-Excel-Add-in, das Akkordnotation, Akkordfolgen und musikalische Formzeichen in **direkt in Zellen eingebettete Akkorddiagramme** umwandelt — mit einem eigenständigen **100% Vektor-PDF-Studio für mehrere Bereiche** (ohne Rasterung, ohne JPEG-Artefakte, ohne Backend), **85 Oberflächensprachen** und **Auto-Update**.

---

## Funktionen

- **Direkt in Zellen eingebettet**: Diagramme ersetzen den Text innerhalb der Zellen (`LocalImage` / *In Zelle platzieren*) mit automatischem OOXML-Fallback.
- **Zwei-Wege-Umwandlung Notation ⇄ Diagramm**: Originaltext, gewählte Voicings, Sperren, Instrument und Stimmung werden im `altText` des Bildes gespeichert — jederzeit in Text zurückwandeln, Diagramme direkt transponieren oder Voicings wechseln.
- **15 Instrumente + eigene Stimmungen**: 6/7/8-saitige Gitarren, Guitalele, Ukulele, Mandoline, 4/5-saitiges Banjo, 4/5-saitiger Bass, Domra, Balalaika und 2-Oktaven-Klavier. Jede Saite einzeln bearbeiten oder die gesamte Stimmung um ±½ Ton verschieben.
- **Globale Übergangsoptimierung (Viterbi-Algorithmus)**: wählt die flüssigste Griffsequenz über eine Akkordfolge hinweg (innerhalb einer Zelle und über Nachbarzellen in einer Zeile), einschließlich des Anfangsakkords.
- **Strikter Basston bei Slash-Akkorden**: Bei `C/G`, `D/F#`, `Am/F#` ist garantiert der Basston der tiefste klingende Ton.
- **Wiederholungen, Volten, Codas und Segno**: gestochen scharfe Vektorzeichen (`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.C.`, `Fine`). Zeilen mit oberen Zeichen erweitern sich automatisch und Nachbarakkorde erhalten transparenten oberen Abstand, damit alle Akkordgitter exakt gleich groß bleiben.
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

---

## Notationssyntax

### Akkorde & Akkordfolgen

| Syntax | Bedeutung |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Einzelner Akkord (Standard: International `B`/`Bb`; Europäisch `H`/`B` in den Einstellungen) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Slash-Akkord (Basston strikt als tiefster Ton) |
| `Am F C G` oder `\| Am \| F \| C \| G \|` | Akkordfolge in einer Zelle (`\|` zeichnet einen gestrichelten Taktstrich) |

### Wiederholungen, Volten, Codas & Navigation (Internationale Notation)

| Syntax | Dargestelltes Zeichen |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Wiederholungszeichen Anfang / Ende / doppelt |
| `:\| x2` / `:\| ×3` / `:\| 4x` | Wiederholungsende mit Wiederholungszahl |
| `[1.]`, `[2.]`, `[1-2.]`, `1. Am7` | Voltenklammer über dem Akkord |
| `Segno` oder `𝄋` | Segno-Zeichen |
| `Coda` oder `𝄌` oder `⊕` | Coda-Zeichen mit Beschriftung |
| `To Coda` / `al Coda` / `→ Coda` | Sprung zur Coda |
| `D.S.`, `D.S. al Coda`, `D.S. al Fine` | Rücksprung zum Segno |
| `D.C.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | Rücksprung zum Anfang und Schluss |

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
| **Tasteninstrumente** | Klavier / Synth (2-Oktaven-Tastatur mit Umkehrungen und Stimmführung) |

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
git tag v1.1.0
git push origin v1.1.0
```

---

## Lizenz

Code: [MIT-Lizenz](../../LICENSE).
Eingebettete PDF-Schriften (`Liberation Sans`): [SIL Open Font License 1.1](../../assets/fonts/OFL.txt).
