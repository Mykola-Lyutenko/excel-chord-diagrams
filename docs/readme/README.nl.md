# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **[English](README.en.md)** | **Nederlands** | [Alle 85 talen](../../README.md)

Een Microsoft Excel-invoegtoepassing die akkoordnotatie, progressies en muzikale vormtekens omzet in **akkoorddiagrammen die direct in cellen worden ingesloten** — met een zelfstandige **100% Vector-PDF-studio voor meerdere bereiken** (geen rasterisatie, geen JPEG-artefacten, geen backend), **85 interfacetalen** en **automatisch bijwerken**.

---

## Functies

- **Direct in cellen ingesloten**: diagrammen vervangen tekst rechtstreeks in cellen (`LocalImage` / *In cel plaatsen*) met automatische OOXML-fallback.
- **Tweerichtingsverkeer Notatie ⇄ Diagram**: originele tekst, gekozen voicings, vergrendelingen, instrument en stemming worden opgeslagen in `altText` van de afbeelding — zet altijd terug naar tekst, transponeer diagrammen direct of wissel van voicing.
- **15 instrumenten + aangepaste stemmingen**: 6/7/8-snarige gitaren, guitalele, ukelele, mandoline, 4/5-snarige banjo, 4/5-snarige bas, domra, balalaika en 2-octaafspiano. Pas elke snaar afzonderlijk aan of verschuif de volledige stemming met ±½ toon.
- **Globale overgangsoptimalisatie (Viterbi-algoritme)**: kiest de vloeiendste vingerzetting door een progressie heen (binnen één cel en over aangrenzende cellen in een rij), inclusief het openingsakkoord.
- **Strikte bastoon bij slash-akkoorden**: in `C/G`, `D/F#`, `Am/F#` is de bastoon gegarandeerd de laagst klinkende toon.
- **Herhalingen, volta's, coda's en segno**: haarscherpe vectortekens (`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.C.`, `Fine`). Rijen met boventekens worden automatisch verhoogd en naastliggende akkoorden krijgen transparante bovenruimte zodat alle akkoordrasters exact even groot blijven.
- **100% Vector-PDF-studio (meerdere bereiken)**: live voorbeeld per pagina, 0% raster-/JPEG-ruis, plaats **meerdere Excel-bereiken** op hetzelfde blad of aparte bladen, **lijn bereiken uit ten opzichte van elkaar** of paginamarges, alle ISO / US / ANSI / ARCH-formaten, bladgrootte aanpassen aan selectie, aangepaste & gecombineerde formaten, 4-zijdige marges en celranden.
- **85 interfacetalen**: volg automatisch de **Excel-taal**, **systeemtaal** of kies **handmatig** (automatische terugval naar Engels voor niet-ondersteunde talen).
- **Automatisch bijwerken**: controleert `version.json` op de achtergrond en past updates met één klik toe (of linkt naar het nieuwste installatiebestand bij een manifestwijziging).
- **Ingebouwd Ongedaan maken**: geschiedenis van 15 stappen die celinhoud, rijhoogtes en kolombreedtes herstelt.

---

## Installatie

Download het installatiebestand voor uw besturingssysteem via [**GitHub Releases**](https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest).
Geen Node.js, lokale server of beheerdersrechten vereist.

### Windows (Desktop Excel)

1. Download **`ExcelChordDiagrams-Setup-win.exe`**.
2. Start het installatiebestand (als Windows SmartScreen waarschuwt voor een niet-ondertekend bestand: *Meer informatie → Toch uitvoeren*).
3. Start Microsoft Excel opnieuw op.
4. Klik op **Chord Diagrams** op het tabblad **Start** (of *Invoegen → Invoegtoepassingen → Invoegtoepassingen voor ontwikkelaars*).

**Verwijderen**: *Windows-instellingen → Apps → Excel Chord Diagrams (Excel Add-in) → Verwijderen*.

### macOS (Desktop Excel)

1. Download **`ExcelChordDiagrams-Installer-macos.dmg`**.
2. Open het `.dmg`-bestand, klik met rechts op **`Install Excel Chord Diagrams.app`** → **Open**.
3. Start Microsoft Excel opnieuw op.
4. Open **Invoegen → Invoegtoepassingen → Mijn invoegtoepassingen** (of **Start → Chord Diagrams**).

**Verwijderen**: open de `.dmg` en start **`Uninstall Excel Chord Diagrams.app`** (of verwijder `~/Library/Containers/com.microsoft.Excel/Data/Documents/wef/excel-chord-diagrams.xml`) en herstart Excel.

### Excel voor het web / Linux

1. Download **`manifest.xml`** uit de nieuwste release (of rechtstreeks via `https://mykola-lyutenko.github.io/excel-chord-diagrams/manifest.xml`).
2. Open een werkmap in Excel voor het web.
3. Ga naar **Start → Invoegtoepassingen → Meer invoegtoepassingen → Mijn invoegtoepassingen → Mijn invoegtoepassing uploaden** en selecteer `manifest.xml`.

---

## Snel aan de slag

1. Typ akkoorden of progressies in Excel-cellen (één akkoord of meerdere maten per cel).
2. Open het taakvenster **Chord Diagrams** en kies uw instrument en stemming.
3. Selecteer de cellen of het hele schema (gewone koppen zoals `INTRO` of `VERSE` worden automatisch genegeerd) en klik op **Selectie omzetten in diagrammen**.
4. Klik op een akkoordcel om voicings te wisselen in de **Celinspecteur**, de selectie te transponeren (`-2`, `-1`, `+1`, `+2`) of de **Vector-PDF-studio** te openen.

---

## Notatiesyntaxis

### Akkoorden & progressies

| Syntaxis | Betekenis |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Enkel akkoord (standaard Internationaal `B`/`Bb`; Europees `H`/`B` in Instellingen) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Slash-akkoord (bastoon strikt de laagste toon) |
| `Am F C G` of `\| Am \| F \| C \| G \|` | Progressie in één cel (`\|` tekent een gestippelde maatstreep) |

### Herhalingen, volta's, coda's & navigatie (internationale notatie)

| Syntaxis | Weergegeven teken |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Herhalingsteken begin / einde / dubbel |
| `:\| x2` / `:\| ×3` / `:\| 4x` | Einde herhaling met aantal keer |
| `[1.]`, `[2.]`, `[1-2.]`, `1. Am7` | Voltahaak boven akkoord |
| `Segno` of `𝄋` | Segno-teken |
| `Coda` of `𝄌` of `⊕` | Coda-teken met label |
| `To Coda` / `al Coda` / `→ Coda` | Sprong naar Coda |
| `D.S.`, `D.S. al Coda`, `D.S. al Fine` | Terug naar Segno |
| `D.C.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | Terug naar begin en slot |

Tekens werken zowel **samen met akkoorden** (`Segno |: Cmaj9 C`, `[1.] Am7`, `G/B :| x2`, `G/B (To Coda)`) als in **losse cellen** (`Coda`, `D.S. al Coda`, `|:`).

### Voorbeeld akkoordenschema in Excel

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

## Ondersteunde instrumenten

| Categorie | Instrumenten |
| --- | --- |
| **Gitaren** | 6-snarige gitaar (Standaard, Eb, D, Drop D, Double Drop D, Drop C, DADGAD, Open G/D/E), 7-snarige klassieke gitaar (Open G), 7-snarige elektrische gitaar, 8-snarige gitaar, Guitalele |
| **Folk / Klein** | Ukelele (High-G, Low-G, D-stemming, Bariton), Mandoline / 4-snarige domra, 4-snarige tenorbanjo / bouzouki, 5-snarige banjo, 3-snarige domra, 3-snarige balalaika |
| **Basgitaren** | 4-snarige bas, 5-snarige bas |
| **Toetsinstrumenten** | Piano / synth (2-octaafsklavier met omkeringen en stemvoering) |

Stem afzonderlijke snaren of transponeer de volledige stemming met ±½ toon direct in het taakvenster.

---

## Vector-PDF-studio (meerdere bereiken)

De ingebouwde PDF-export van Excel en *Microsoft Print to PDF* hercomprimeren celafbeeldingen naar JPEG met kwaliteitsverlies, wat zichtbare artefacten rond lijnen veroorzaakt.
De **Vector-PDF-studio** genereert **100% vector-PDF's** rechtstreeks vanuit SVG-primitieven en ingesloten TrueType-lettertypen (nul rasterafbeeldingen, nul JPEG):

- **Meerdere bereiken op één of meer pagina's**:
  - **+ Selectie toevoegen** en **+ Werkblad toevoegen** leggen extra bereiken direct vanuit Excel vast op de huidige of een nieuwe PDF-pagina.
  - Elk bereik heeft onafhankelijke uitlijning, schaal, randen, thema en doelpagina.
- **Relatieve uitlijning tussen bereiken**:
  - Wanneer 2+ bereiken een pagina delen, verankert u elk bereik ten opzichte van een ander: **onder**, **boven**, **rechts van**, **links van** of **overlap / asuitlijning**.
  - Kruisasuitlijning: **begin**, **centreren**, **einde** of **ankergrootte overnemen**.
  - Instelbare afstand, fijne `X / Y`-verschuiving en snelle acties: **Onder elkaar**, **Naast elkaar**, **Vert. / Horiz. verdelen**.
- **Papierformaten**:
  - **Aanpassen aan selectie** (omsluit automatisch alle bereiken op de pagina + marges)
  - **Alle ISO-standaarden**: `A0–A10`, `B0–B10`, `C0–C10`, `RA0–RA4`, `SRA0–SRA4`
  - **US-standaarden**: `US Letter`, `Legal`, `Tabloid/Ledger`, `Half Letter`, `Junior Legal`, `Executive`, `Government Letter`, `Folio`, `ANSI A–E`, `ARCH A–E / E1`
  - **Aangepaste & gecombineerde formaten**: `mm / cm / in / pt`, meerdere vellen (`A4×3`), gekoppelde vellen (`A4 + A5`), gemengde assen en per-pagina-afwijkingen
- **Marges, randen & uitlijning**: 4-zijdige marges, `3×3`-uitlijning per blok op de pagina, randen (geen / subtiele rasterlijnen / Excel-randen / beide).

---

## Interfacetaal & automatisch bijwerken

- **Taalbron** (*Instellingen → Interfacetaal*):
  - **Excel-taal volgen** (standaard), **Systeemtaal volgen** of **Handmatig** (85 talen).
  - Niet-ondersteunde Excel-/systeemtalen vallen automatisch terug op **Engels**.
  - Wanneer Russisch als Excel-/systeemtaal wordt gedetecteerd, biedt een melding **Oekraïens**, **Engels** of de **landstaal van de gebruiker** (indien ondersteund).
- **Automatisch bijwerken** (*Instellingen → Automatisch bijwerken*):
  - Controleert automatisch `version.json` bij het opstarten.
  - Past webupdates naadloos toe (of via **Nu bijwerken**); linkt rechtstreeks naar het nieuwste installatiebestand bij een manifestupdate.

---

## Lokale ontwikkeling & releases

Vereist **Node.js 20+**.

```bash
npm install
npm test              # Alle Vitest-tests uitvoeren
npm run dev           # Lokale HTTPS-devserver op https://localhost:3443
npm run build:pages   # Statische GitHub Pages-bundel + manifest.xml + version.json bouwen
```

### Een nieuwe release publiceren

1. Verhoog de versie in `package.json`, commit en push naar `main` — GitHub Pages wordt automatisch uitgerold.
2. Tag en push om `ExcelChordDiagrams-Setup-win.exe`, `ExcelChordDiagrams-Installer-macos.dmg`, `manifest.xml` en `SHA256SUMS.txt` te bouwen en toe te voegen aan **GitHub Releases**:

```bash
git tag v1.1.0
git push origin v1.1.0
```

---

## Licentie

Code: [MIT-licentie](../../LICENSE).
Ingesloten PDF-lettertypen (`Liberation Sans`): [SIL Open Font License 1.1](../../assets/fonts/OFL.txt).
