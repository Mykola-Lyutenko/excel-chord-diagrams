# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **[English](README.en.md)** | **Nederlands** | [Alle 85 talen](../../README.md)

Een Microsoft Excel-invoegtoepassing die akkoordnotatie, progressies en muzikale vormtekens omzet in **akkoorddiagrammen die direct in cellen worden ingesloten** — met een zelfstandige **100% Vector-PDF-studio voor meerdere bereiken** (geen rasterisatie, geen JPEG-artefacten, geen backend), een ingebouwd tabblad **Audio** voor realistische weergave en export naar **WAV / MP3 / MIDI**, **85 interfacetalen** en **automatisch bijwerken**.

---

## Functies

- **Direct in cellen ingesloten**: diagrammen vervangen tekst rechtstreeks in cellen (`LocalImage` / *In cel plaatsen*) met automatische OOXML-fallback.
- **Tweerichtingsverkeer Notatie ⇄ Diagram**: originele tekst, gekozen voicings, vergrendelingen, instrument en stemming worden opgeslagen in `altText` van de afbeelding — zet altijd terug naar tekst, transponeer diagrammen direct of wissel van voicing.
- **15 instrumenten + aangepaste stemmingen**: 6/7/8-snarige gitaren, guitalele, ukelele, mandoline, 4/5-snarige banjo, 4/5-snarige bas, domra, balalaika en 2-octaafspiano. Pas elke snaar afzonderlijk aan of verschuif de volledige stemming met ±½ toon.
- **Globale overgangsoptimalisatie (Viterbi-algoritme)**: kiest de vloeiendste vingerzetting door het volledige geselecteerde bereik in de leesrichting van de actieve interfacetaal (LTR / RTL), inclusief het openingsakkoord.
- **Duim (`0`) op 6e snaar**: optionele (standaard ingeschakelde) duimgreep over de hals op de 6e snaar voor ergonomische 6-snarige gitaarvoicings (bijv. `D/F#`: `6→0`, `5–4` open, `3→1`, `2→3`, `1→2`).
- **Strikte bastoon bij slash-akkoorden**: in `C/G`, `D/F#`, `Am/F#` is de bastoon gegarandeerd de laagst klinkende toon.
- **Herhalingen, volta's, coda's en segno**: haarscherpe vectortekens (`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.S. con rep.`, `D.C.`, `D.C. con rep.`, `Fine`). Rijen met boventekens worden automatisch verhoogd en naastliggende akkoorden krijgen transparante bovenruimte zodat alle akkoordrasters exact even groot blijven.
- **Audioweergave en -export (tabblad Audio)**: speelt geselecteerde Excel-cellen (`1 cell = 1 measure`) af met inachtneming van alle herhalingen en sprongen, met 10 ingebouwde 48 kHz-studiosamplebanken, speelstijlen voor snaarinstrumenten (*strum*, *fingerpicking*, *single hit*, *arpeggio*), pianostijlen (*chord*, *arpeggio*, *broken chord* eenmalig of herhalend), instelbare maatsoorten en akkoordduren, 3 sample-rate-modi en offline export naar **WAV (16/24-bit)**, **MP3** en **MIDI**.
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
5. Ga naar het tabblad **Audio** om het geselecteerde bereik te beluisteren, strumming, fingerpicking of pianobegeleiding te kiezen, maatsoort en akkoordduur per cel aan te passen en te exporteren naar **WAV**, **MP3** of **MIDI**.

---

## Notatiesyntaxis

### Akkoorden & progressies

| Syntaxis | Betekenis |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Enkel akkoord (standaard Internationaal `B`/`Bb`; Europees `H`/`B` in Instellingen) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Slash-akkoord (bastoon strikt de laagste toon) |
| `Am F C G` of `\| Am \| F \| C \| G \|` | Progressie in één cel (`\|` tekent een gestippelde maatstreep) |
| `N.C.` / `%` (of `𝄎`) | Rust zonder akkoord / vorige maat herhalen op het tabblad Audio |

### Herhalingen, volta's, coda's & navigatie (internationale notatie)

| Syntaxis | Weergegeven teken |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Herhalingsteken begin / einde / dubbel |
| `:\| x2` / `:\| ×3` / `:\| 4x` | Einde herhaling met aantal keer |
| `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `1. Am7` | Voltahaak boven akkoord (inclusief meerdere uitgangen & geneste volta's) |
| `Segno` of `𝄋` | Segno-teken |
| `Coda` of `𝄌` of `⊕` | Coda-teken met label |
| `To Coda` / `al Coda` / `→ Coda` | Sprong naar Coda |
| `D.S.`, `D.S. con rep.`, `D.S. al Coda`, `D.S. al Fine` | Terug naar Segno (`con rep.` speelt ingesloten herhalingen bij terugkeer opnieuw) |
| `D.C.`, `D.C. con rep.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | Terug naar begin (`con rep.` met herhalingen) en slot |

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
| **Toetsinstrumenten** | Piano / synth (zwevend `C/F`-verankerd 2-octaafsklavier, eenhandige voicings tot 5 noten binnen een none, echte slash-omkeringen en stemvoering) |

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

## Audioweergave & -export (tabblad Audio)

Het speciale tabblad **Audio** speelt geselecteerde Excel-cellen af (zowel omgezette diagrammen met hun exact opgeslagen voicings en stemming, als gewone akkoordtekst) en exporteert audiobestanden volledig offline zonder backend:

- **1 cel = 1 maat, stijl per cel & muzikale vormuitrolling**:
  - **Tempo & maatsoort** en **Speelstijl** gedragen zich als celopmaak in Excel: ze zijn van toepassing op de hele selectie, één enkele cel of een willekeurige deelverzameling van maten (in Excel of in de tijdlijn via klikken, `Shift`, `Ctrl` of door op een sectiekop te klikken), en elke cel behoudt zijn eigen BPM, maatsoort, verdeling van akkoordduren (`3 + 1`, enz.) en speelstijl.
  - Rolt automatisch herhalingen (`|: ... :|`, `xN`), meervoudige en geneste volta's (`[1-2.]`, `[1.]`, `[2.] :|`, `[3.]`), `Segno`, `Coda`, `To Coda`, `D.S.` / `D.S. con rep.`, `D.C.` / `D.C. con rep.`, `Fine`, rusten (`N.C.`) en maatherhalingen (`%`) uit.
  - Ondersteunt instelbare maatsoorten (`4/4`, `3/4`, `2/4`, `6/8`, `12/8`, `5/4`, `7/8`, aangepast), tempo (`BPM`), metronoom en live markering van de huidige maat.
- **Speelstijlen voor snaarinstrumenten**:
  - **Strum** — ingebouwde presets en stapraster-editor (`↓`, `↓s`, `↑`, `✕`, `B`, dempen).
  - **Fingerpicking** — snaarrol-matrixeditor (`1`, `2`, `3`, `B2`, `B`).
  - **Aanslag (Hit)** of **Arpeggio** — eenmalig bij de inzet van het akkoord **of herhalend met een gekozen ritmische duur** (`1/1`, `1/2.`, `1/2`, `1/4.`, `1/4`, `1/8.`, `1/8`, `1/8T`, `1/16`), met instelbare richting en roltijd.
- **Pianospeelstijlen**:
  - **Blokakkoord**, **Arpeggio** of **Gebroken akkoord** (stemmatrix-editor).
  - Elke modus speelt **eenmalig aan het begin van elk akkoord** of **herhaalt met een gekozen ritmische duur** (hele, halve, kwart-, achtste, gepunteerde en trioolwaarden).
- **48 kHz-studiosamples & instelbare samplefrequentie**:
  - 10 ingebouwde 48 kHz-studiosamplebanken (akoestische staal- en nylonsnarige gitaren, elektrische gitaar, ukelele, bas, vleugel, elektrische piano, harp/tokkel) + synthesizer zonder vertraging als fallback.
  - **3 live sample-rate-modi**: **Auto** (`48 kHz` met automatische terugval naar de systeemfrequentie van het OS-stuurprogramma), **System** en **Manual** (met veilige terugval naar de systeemfrequentie als het OS-audiostuurprogramma de gevraagde frequentie weigert).
- **Offline export van audiobestanden**:
  - Export met één klik naar **WAV** (`16-bit` / `24-bit PCM` met selecteerbare samplefrequentie), **MP3** (`128 / 192 / 256 / 320 kbps`) en **MIDI** (`.mid`).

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
git tag v1.4.0
git push origin v1.4.0
```

---

## Licentie

Code: [MIT-licentie](../../LICENSE).
Ingesloten PDF-lettertypen (`Liberation Sans`): [SIL Open Font License 1.1](../../assets/fonts/OFL.txt).
Studio-audiosamples: CC0 1.0 Public Domain & `jlearman.jRhodes3c` (CC BY 4.0) — zie [assets/samples/LICENSES.md](../../assets/samples/LICENSES.md).
