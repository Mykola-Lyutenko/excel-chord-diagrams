# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **[English](README.en.md)** | **Afrikaans** | [Al 85 tale](../../README.md)

'n Microsoft Excel-byvoeging wat akkoordnotasie, akkoordprogressies en musikale vormtekens omskakel na **akkoorddiagramme direk binne selle ingebed** — met 'n onafhanklike **100% Vektor-veelreeks-PDF-ateljee** (geen rasterisering, geen JPEG-artefakte, geen agterkantbediener), 'n ingeboude **Oudio-oortjie** vir realistiese terugspeel en **WAV / MP3 / MIDI**-uitvoer, **85 koppelvlaktale**, en **outo-opdatering**.

---

## Kenmerke

- **Direk binne selle ingebed**: diagramme vervang teks binne selle (`LocalImage` / *Plaas in sel*) met outomatiese OOXML-terugval.
- **Tweerigting Notasies ⇄ Diagram**: oorspronklike teks, gekose grepe, slotte, instrument en stemming word in die beeld se `altText` gestoor — herstel na teks, transponeer diagramme direk, of wissel grepe enige tyd.
- **15 instrumente + pasgemaakte stemmings**: 6/7/8-snaarkitare, guitalele, ukulele, mandolien, 4/5-snaarbanjo, 4/5-snaarbaskitaar, domra, balalaika en 2-oktaafklavier. Wysig enige snaar afsonderlik of verskuif die hele stemming met ±½ toon.
- **Globale oorgangsoptimalisering (Viterbi-algoritme)**: kies die gladste vingerposisie-reeks oor die hele gekose reeks in die leesrigting van die aktiewe koppelvlaktaal (LTR / RTL), insluitend die openingsakkoord.
- **Duim (`0`) op 6de snaar**: opsionele (by verstek geaktiveer) duim-oor-nek-greep op die 6de snaar vir ergonomiese 6-snaarkitaargrepe (bv. `D/F#`: `6→0`, `5–4` oop, `3→1`, `2→3`, `1→2`).
- **Streng basnoot vir skuinsstreep-akkoorde**: in `C/G`, `D/F#`, `Am/F#` is die basnoot gewaarborg om die laagste klinkende toon te wees.
- **Herhalings, voltas, codas en segno**: skerp vektortekens (`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.S. con rep.`, `D.C.`, `D.C. con rep.`, `Fine`). Rye met botekens brei outomaties uit en langsgeleë akkoorde kry deursigtige bo-opvulling sodat alle akkoordroosters presies ewe groot bly.
- **Oudioterugspeel en -uitvoer (Oudio-oortjie)**: speel gekose Excel-selle (`1 sel = 1 maat`) met inagneming van alle herhalings en spronge, met 10 ingeboude 48 kHz-ateljeeklankbanke, speelstyle vir snaarinstrumente (*aanslaan*, *vingerpluk*, *enkele aanslag*, *arpeggio*), klavierstyle (*akkoord*, *arpeggio*, *gebroke akkoord* eenmalig of herhalend), verstelbare maatsoorte en akkoorddurasies, 3 monstertempomodusse, en vanlyn uitvoer na **WAV (16/24-bit)**, **MP3** en **MIDI**.
- **100% Vektor-veelreeks-PDF-ateljee**: lewendige bladsy-vir-bladsy-voorskou, 0% raster-/JPEG-geraas, voeg **verskeie Excel-reekse** op dieselfde blad of aparte blaaie by, **belyn reekse relatief tot mekaar** of bladsykantlyne, alle ISO / US / ANSI / ARCH-formate, pas-by-seleksie-bladgrootte, pasgemaakte en gekombineerde formate, 4-kant-kantlyne en selrande.
- **85 koppelvlaktale**: volg outomaties **Excel-taal**, **bedryfstelseltaal**, of kies **handmatig** (outomatiese terugval na Engels vir nie-ondersteunde tale).
- **Outo-opdatering**: kontroleer `version.json` in die agtergrond en pas opdaterings met een klik toe (of skakel na die nuutste installeerder wanneer die manifes verander).
- **Ingeboude Ontdoen**: 15-stap-geskiedenis wat selinhoud, ryhoogtes en kolombreedtes herstel.

---

## Installasie

Laai die installeerder vir jou bedryfstelsel af vanaf [**GitHub Releases**](https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest).
Geen Node.js, plaaslike bediener of administrateurregte benodig nie.

### Windows (Rekenaar-Excel)

1. Laai **`ExcelChordDiagrams-Setup-win.exe`** af.
2. Voer die installeerder uit (indien Windows SmartScreen waarsku oor 'n ongetekende lêer: *Meer inligting → Voer in elk geval uit*).
3. Herbegin Microsoft Excel.
4. Klik **Chord Diagrams** op die **Tuis**-oortjie (of *Voeg in → Byvoegings → Ontwikkelaarbyvoegings*).

**Deïnstalleer**: *Windows-instellings → Toepassings → Excel Chord Diagrams (Excel Add-in) → Deïnstalleer*.

### macOS (Rekenaar-Excel)

1. Laai **`ExcelChordDiagrams-Installer-macos.dmg`** af.
2. Maak die `.dmg` oop, regsklik **`Install Excel Chord Diagrams.app`** → **Open**.
3. Herbegin Microsoft Excel.
4. Maak **Voeg in → Byvoegings → My byvoegings** oop (of **Tuis → Chord Diagrams**).

**Deïnstalleer**: maak die `.dmg` oop en voer **`Uninstall Excel Chord Diagrams.app`** uit (of verwyder `~/Library/Containers/com.microsoft.Excel/Data/Documents/wef/excel-chord-diagrams.xml`) en herbegin Excel.

### Excel vir die Web / Linux

1. Laai **`manifest.xml`** af vanaf die nuutste vrystelling (of direk vanaf `https://mykola-lyutenko.github.io/excel-chord-diagrams/manifest.xml`).
2. Maak 'n werkboek oop in Excel op die web.
3. Gaan na **Tuis → Byvoegings → Meer byvoegings → My byvoegings → Laai my byvoeging op** en kies `manifest.xml`.

---

## Vinnige Begin

1. Tik akkoorde of progressies in Excel-selle in ('n enkele akkoord of meerdere mate per sel).
2. Maak die **Chord Diagrams**-taakpaneel oop en kies jou instrument en stemming.
3. Kies die selle of hele blad (gewone opskrifte soos `INTRO` of `VERSE` word outomaties geïgnoreer) en klik **Skakel seleksie na diagramme om**.
4. Klik op enige akkoordsel om grepe in die **Selinspekteur** te wissel, die seleksie te transponeer (`-2`, `-1`, `+1`, `+2`), of **Vektor-PDF-ateljee** oop te maak.
5. Skakel oor na die **Oudio**-oortjie om die gekose reeks te beluister, kies aanslaan-, vingerpluk- of klavierbegeleiding, pas die maatsoort en akkoorddurasies per sel aan, en voer uit na **WAV**, **MP3** of **MIDI**.

---

## Notasiesintaks

### Akkoorde en Progressies

| Sintaks | Betekenis |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Enkele akkoord (Internasionaal `B`/`Bb` standaard; Europees `H`/`B` in Instellings) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Skuinsstreep-akkoord (basnoot streng laagste) |
| `Am F C G` of `\| Am \| F \| C \| G \|` | Progressie in een sel (`\|` teken 'n stippel-maatstreep) |
| `N.C.` / `%` (of `𝄎`) | Geen-akkoord rus / herhaal vorige maat in die Oudio-oortjie |

### Herhalings, Voltas, Codas en Navigasie (Internasionale Notasie)

| Sintaks | Vertoonde Teken |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Begin- / eind- / dubbele herhalingsteken |
| `:\| x2` / `:\| ×3` / `:\| 4x` | Eindherhaling met aantal herhalings |
| `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `1. Am7` | Voltahakie bo akkoord (insluitend meervoudige en geneste voltas) |
| `Segno` of `𝄋` | Segno-teken |
| `Coda` of `𝄌` of `⊕` | Coda-teken met etiket |
| `To Coda` / `al Coda` / `→ Coda` | Sprong na Coda-aanwysing |
| `D.S.`, `D.S. con rep.`, `D.S. al Coda`, `D.S. al Fine` | Keer terug na Segno (`con rep.` herhaal binneste herhalings tydens terugkeer) |
| `D.C.`, `D.C. con rep.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | Keer terug na begin (`con rep.` met herhalings) en einde |

Tekens werk beide **saam met akkoorde** (`Segno |: Cmaj9 C`, `[1.] Am7`, `G/B :| x2`, `G/B (To Coda)`) en in **losstaande selle** (`Coda`, `D.S. al Coda`, `|:`).

### Voorbeeld van Liedblad in Excel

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

## Ondersteunde Instrumente

| Kategorie | Instrumente |
| --- | --- |
| **Kitare** | 6-Snaarkitaar (Standaard, Eb, D, Drop D, Double Drop D, Drop C, DADGAD, Open G/D/E), 7-Snaar Klassiek (Open G), 7-Snaar Elektries, 8-Snaarkitaar, Guitalele |
| **Volksmusiek / Klein** | Ukulele (High-G, Low-G, D-stemming, Bariton), Mandolien / 4-Snaar Domra, 4-Snaar Tenoorbanjo / Bouzouki, 5-Snaarbanjo, 3-Snaar Domra, 3-Snaar Balalaika |
| **Baskitare** | 4-Snaarbaskitaar, 5-Snaarbaskitaar |
| **Klawerborde** | Klavier / Sintetiseerder (swewende `C/F`-geankerde 2-oktaafklawerbord, 1-handgrepe tot 5 note binne 'n 9de, ware skuinsstreep-omkerings en stemleiding) |

Stem afsonderlike snare of transponeer die hele stemming met ±½ toon direk in die taakpaneel.

---

## Vektor-PDF-ateljee (Veelreeks)

Excel se ingeboude PDF-uitvoer en *Microsoft Print to PDF* herkompakteer selbeelde in verliesryke JPEG, wat sigbare artefakte rondom lyne veroorsaak.
**Vektor-PDF-ateljee** genereer **100% vektor-PDF's** direk vanaf SVG-primitiewe en ingebedde TrueType-lettertipes (geen rasterbeelde, geen JPEG):

- **Meerdere reekse op een of verskeie blaaie**:
  - **+ Voeg seleksie by** en **+ Voeg blad by** vang bykomende reekse direk uit Excel vas op die huidige of 'n nuwe PDF-bladsy.
  - Elke reeks het onafhanklike belyning, skaal, rande, tema en teikenbladsy.
- **Relatiewe tussenreeks-belyning**:
  - Wanneer 2+ reekse 'n bladsy deel, anker enige reeks relatief tot 'n ander: **onder**, **bo**, **regs van**, **links van**, of **oorvleuel / asbelyning**.
  - Kruisasbelyning: **begin**, **middel**, **einde**, of **pas by ankergrootte**.
  - Verstelbare spasie, fyn `X / Y`-verskuiwing en vinnige aksies: **Stapel vertikaal**, **Langs mekaar**, **Versprei vert. / horis.**
- **Papierformate**:
  - **Pas by seleksie** (omvou outomaties alle reekse op die bladsy + kantlyne)
  - **Alle ISO-standaarde**: `A0–A10`, `B0–B10`, `C0–C10`, `RA0–RA4`, `SRA0–SRA4`
  - **US-standaarde**: `US Letter`, `Legal`, `Tabloid/Ledger`, `Half Letter`, `Junior Legal`, `Executive`, `Government Letter`, `Folio`, `ANSI A–E`, `ARCH A–E / E1`
  - **Pasgemaakte en gekombineerde formate**: `mm / cm / in / pt`, geteëlde velle (`A4×3`), saamgevoegde velle (`A4 + A5`), gemengde asse en per-bladsy-oorskrywings
- **Kantlyne, rande en belyning**: 4-kant-kantlyne, `3×3`-bladbelyning per blok, rande (geen / subtiele roosterlyne / Excel-rande / beide).

---

## Oudioterugspeel en -uitvoer (Oudio-oortjie)

Die toegewyde **Oudio**-oortjie speel gekose Excel-selle (sowel omgeskakelde diagramme met hul presiese gestoorde grepe en stemming as gewone akkoordteks) en voer oudiolêers heeltemal vanlyn uit sonder enige agterkantbediener:

- **1 sel = 1 maat, per-sel-stilering en ontvouing van musikale vorm**:
  - **Tempo en maatsoort** en **Speelstyl** werk soos selformatering in Excel: dit word toegepas op die hele seleksie, 'n enkele sel of enige deelversameling mate (in Excel of in die tydlyn deur te klik, `Shift`, `Ctrl` of deur op 'n afdelingsopskrif te klik), en elke sel behou sy eie BPM, maatsoort, akkoordduur-verdeling (`3 + 1`, ens.) en speelstyl.
  - Ontvou outomaties herhalings (`|: ... :|`, `xN`), meervoudige en geneste voltas (`[1-2.]`, `[1.]`, `[2.] :|`, `[3.]`), `Segno`, `Coda`, `To Coda`, `D.S.` / `D.S. con rep.`, `D.C.` / `D.C. con rep.`, `Fine`, ruste (`N.C.`), en maat-herhalingstekens (`%`).
  - Ondersteun verstelbare maatsoorte (`4/4`, `3/4`, `2/4`, `6/8`, `12/8`, `5/4`, `7/8`, pasgemaak), tempo (`BPM`), metronoom en lewendige verligting van die huidige maat.
- **Speelstyle vir snaarinstrumente**:
  - **Aanslaan (Strum)** — ingeboude voorafinstellings en staproosterredigeerder (`↓`, `↓s`, `↑`, `✕`, `B`, demping).
  - **Vingerpluk (Fingerpicking)** — snaarrol-matriksredigeerder (`1`, `2`, `3`, `B2`, `B`).
  - **Aanslag** of **Arpeggio** — speel óf een keer aan die begin van die akkoord **óf herhaal teen 'n gekose ritmiese durasie** (`1/1`, `1/2.`, `1/2`, `1/4.`, `1/4`, `1/8.`, `1/8`, `1/8T`, `1/16`), met verstelbare rigting en roltydsberekening.
- **Klavierspeelstyle**:
  - **Blokakkoord**, **Arpeggio** of **Gebroke akkoord** (stemmatriksredigeerder).
  - Elke modus speel óf **een keer aan die begin van elke akkoord** óf **herhaal teen 'n gekose ritmiese durasie** (heel, half, kwart, agtste, gepunteerde en triool-durasies).
- **48 kHz-ateljeeklanke en verstelbare monstertempo**:
  - 10 ingeboude 48 kHz-ateljeeklankbanke (staal- en nylon-akoestiese kitare, elektriese kitaar, ukulele, baskitaar, vleuelklavier, elektriese klavier, harp/gepluk) + nul-latensie-terugvalsintetiseerder.
  - **3 lewendige monstertempomodusse**: **Outo** (`48 kHz` met outomatiese terugval na die bedryfstelseldrywer se stelseltempo), **Stelsel**, en **Handmatig** (met veilige terugval na die stelseltempo indien die bedryfstelsel se oudiodrywer die versoekte tempo weier).
- **Vanlyn oudiolêer-uitvoer**:
  - Een-klik-uitvoer na **WAV** (`16-bit` / `24-bit PCM` met kiesbare monstertempo), **MP3** (`128 / 192 / 256 / 320 kbps`), en **MIDI** (`.mid`).

---

## Koppelvlaktaal en Outo-opdatering

- **Taalbron** (*Instellings → Koppelvlaktaal*):
  - **Volg Excel-taal** (standaard), **Volg bedryfstelseltaal**, of **Handmatig** (85 tale).
  - Nie-ondersteunde Excel-/bedryfstelseltale val outomaties terug na **Engels**.
  - Wanneer Russies as Excel-/bedryfstelseltaal bespeur word, bied 'n venster **Oekraïens**, **Engels**, of die **gebruiker se landtaal** (wanneer ondersteun).
- **Outo-opdatering** (*Instellings → Outo-opdatering*):
  - Kontroleer `version.json` outomaties by opstart.
  - Pas webopdaterings naatloos toe (of via **Dateer nou op**); skakel direk na die nuutste installeerder wanneer die manifes opdateer.

---

## Plaaslike Ontwikkeling en Vrystellings

Vereis **Node.js 20+**.

```bash
npm install
npm test              # Voer alle Vitest-toetse uit
npm run dev           # Plaaslike HTTPS-ontwikkelbediener by https://localhost:3443
npm run build:pages   # Bou statiese GitHub Pages-bundel + manifest.xml + version.json
```

### Publiseer 'n Nuwe Vrystelling

1. Verhoog die weergawe in `package.json`, doen 'n commit en stoot na `main` — GitHub Pages ontplooi outomaties.
2. Merk (tag) en stoot om `ExcelChordDiagrams-Setup-win.exe`, `ExcelChordDiagrams-Installer-macos.dmg`, `manifest.xml` en `SHA256SUMS.txt` te bou en aan **GitHub Releases** te heg:

```bash
git tag v1.4.0
git push origin v1.4.0
```

---

## Lisensie

Kode: [MIT-lisensie](../../LICENSE).
Ingebedde PDF-lettertipes (`Liberation Sans`): [SIL Open Font License 1.1](../../assets/fonts/OFL.txt).
Ateljee-oudiomonsters: CC0 1.0 Publieke Domein & `jlearman.jRhodes3c` (CC BY 4.0) — sien [assets/samples/LICENSES.md](../../assets/samples/LICENSES.md).
