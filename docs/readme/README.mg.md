# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **[English](README.en.md)** | **Malagasy** | [Ny fiteny 85 rehetra](../../README.md)

Fanampiny ho an'ny Microsoft Excel izay mamadika ny fanoratana akora, fitohizan'akora ary marika rafitra mozika ho **kisary akora apetraka mivantana ao anaty sela** — miaraka amin'ny **Studio PDF Vektôra 100% misy faritra maro** mahaleo tena (tsy misy rasterization, tsy misy lesoka JPEG, tsy mila mpizara), **fiteny 85 amin'ny fampiharana**, ary **fanavaozana mandeha ho azy**.

---

## Endri-javatra

- **Apetraka mivantana ao anaty sela**: misolo ny lahatsoratra ao anaty sela ny kisary (`LocalImage` / *Place in Cell*) miaraka amin'ny fomba fiarovana OOXML mandeha ho azy.
- **Lala-droa Fanoratana ⇄ Kisary**: tehirizina ao amin'ny `altText`-n'ny sary ny lahatsoratra voalohany, toeran-drantsana voafantina, hidy, zavamaneno ary fandrindrana — azonao averina ho lahatsoratra, afindra tonony mivantana ny kisary, na ovaina ny toeran-drantsana amin'ny fotoana rehetra.
- **Zavamaneno 15 + fandrindrana namboarina**: gitara tady 6/7/8, guitalele, ukulele, mandolina, banjo tady 4/5, besa tady 4/5, domra, balalaika ary piano oktava 2. Azonao ovaina tsirairay ny tady na afindra ±½ tonony ny fandrindrana manontolo.
- **Fanatsarana ny fifindrana manontolo (algôritma Viterbi)**: misafidy ny filaharan'ny rantsantanana malama indrindra amin'ny fitohizan'akora (ao anaty sela sy amin'ny sela mifanila amin'ny andalana), anisan'izany ny akora fanombohana.
- **Naoty besa hentitra ho an'ny akora misy slash**: amin'ny `C/G`, `D/F#`, `Am/F#`, antoka fa ny naoty besa foana no feo ambany indrindra maneno.
- **Famerenana, volta, coda ary segno**: marika vektôra mazava tsara (`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.C.`, `Fine`). Miitatra ho azy ny andalana misy marika ambony ary mahazo elanelana mangarahara ambony ireo akora mifanila mba hitovy habe foana ny kisary akora rehetra.
- **Studio PDF Vektôra 100% misy faritra maro**: topi-maso mivantana isaky ny pejy, 0% fikorontanana raster/JPEG, manampy **faritra Excel maro** eo amin'ny takelaka iray na takelaka samihafa, **mampifanitsy ny faritra mifandraika amin'ny tsirairay** na amin'ny sisin'ny pejy, endrika ISO / US / ANSI / ARCH rehetra, haben'ny takelaka mifanaraka amin'ny voafantina, endrika namboarina sy mitambatra, sisiny 4-lafa, ary tsipika sisin'ny sela.
- **Fiteny 85 amin'ny fampiharana**: manaraka ho azy ny **fitenin'i Excel**, ny **fitenin'ny rafitra (OS)**, na **safidin-tanana** (miverina ho azy amin'ny teny Anglisy ho an'ny fiteny tsy tohana).
- **Fanavaozana mandeha ho azy**: manamarina ny `version.json` ao ambadika ary mampihatra ny fanavaozana amin'ny tsindry iray (na manondro ny mpanamboatra fametrahana farany rehefa miova ny manifest).
- **Fanafoanana (Undo) ao anatiny**: tantara dingana 15 mamerina ny votoatin'ny sela, ny haavon'ny andalana ary ny sakan'ny tsanganana.

---

## Fametrahana

Alao ny mpanamboatra fametrahana mifanaraka amin'ny rafitrao ao amin'ny [**GitHub Releases**](https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest).
Tsy ilaina ny Node.js, mpizara eo an-toerana, na zon'ny mpitantana (administrator).

### Windows (Excel birao)

1. Alao ny **`ExcelChordDiagrams-Setup-win.exe`**.
2. Alefaso ny mpanamboatra fametrahana (raha mampitandrina ny Windows SmartScreen momba ny rakitra tsy misy sonia: *More info → Run anyway*).
3. Avereno sokafana ny Microsoft Excel.
4. Tsindrio ny **Chord Diagrams** eo amin'ny tabilao **Home** (na *Insert → Add-ins → Developer Add-ins*).

**Fanalana**: *Windows Settings → Apps → Excel Chord Diagrams (Excel Add-in) → Uninstall*.

### macOS (Excel birao)

1. Alao ny **`ExcelChordDiagrams-Installer-macos.dmg`**.
2. Sokafy ny `.dmg`, tsindrio ankavanana ny **`Install Excel Chord Diagrams.app`** → **Open**.
3. Avereno sokafana ny Microsoft Excel.
4. Sokafy ny **Insert → Add-ins → My Add-ins** (na **Home → Chord Diagrams**).

**Fanalana**: sokafy ny `.dmg` ary alefaso ny **`Uninstall Excel Chord Diagrams.app`** (na fafao ny `~/Library/Containers/com.microsoft.Excel/Data/Documents/wef/excel-chord-diagrams.xml`) ary avereno sokafana ny Excel.

### Excel an-tranonkala (Web) / Linux

1. Alao ny **`manifest.xml`** avy amin'ny famoahana farany (na mivantana avy amin'ny `https://mykola-lyutenko.github.io/excel-chord-diagrams/manifest.xml`).
2. Sokafy ny boky fiasana ao amin'ny Excel an-tranonkala.
3. Mandehana any amin'ny **Home → Add-ins → More Add-ins → My Add-ins → Upload My Add-in** ary safidio ny `manifest.xml`.

---

## Fanombohana haingana

1. Soraty ao amin'ny sela Excel ny akora na fitohizan'akora (akora iray na fizarana maro isaky ny sela).
2. Sokafy ny tonton'ny **Chord Diagrams** ary safidio ny zavamaneno sy ny fandrindrana.
3. Safidio ny sela na ny tabilao manontolo (tsy raharahaina ho azy ny lohateny tsotra toy ny `INTRO` na `VERSE`) ary tsindrio ny **Avadika ho kisary ny voafantina**.
4. Tsindrio izay sela misy akora hanovana toeran-drantsana ao amin'ny **Mpanara-maso sela**, hamindrana tonony ny voafantina (`-2`, `-1`, `+1`, `+2`), na hanokafana ny **Studio PDF Vektôra**.

---

## Fitsipika fanoratana

### Akora sy fitohizan'akora

| Fanoratana | Dikany |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Akora tokana (Iraisam-pirenena `B`/`Bb` no mahazatra; Eoropeana `H`/`B` ao amin'ny Kirakira) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Akora slash (ny naoty besa no ambany indrindra hatrany) |
| `Am F C G` na `\| Am \| F \| C \| G \|` | Fitohizan'akora ao anaty sela iray (`\|` dia manoritra tsipika fizarana miatoato) |

### Famerenana, Volta, Coda ary Fitarihana (Fanoratana Iraisam-pirenena)

| Fanoratana | Marika aseho |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Tsipika famerenana fanombohana / fiafarana / roa sosona |
| `:\| x2` / `:\| ×3` / `:\| 4x` | Fiafaram-pamerenana miaraka amin'ny isan'ny famerenana |
| `[1.]`, `[2.]`, `[1-2.]`, `1. Am7` | Tsipika volta eo ambonin'ny akora |
| `Segno` na `𝄋` | Marika Segno |
| `Coda` na `𝄌` na `⊕` | Marika Coda misy soratra |
| `To Coda` / `al Coda` / `→ Coda` | Famantarana mitsambikina mankany amin'ny Coda |
| `D.S.`, `D.S. al Coda`, `D.S. al Fine` | Miverina any amin'ny Segno |
| `D.C.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | Miverina any am-boalohany sy fiafarana |

Miasa na **miaraka amin'ny akora** (`Segno |: Cmaj9 C`, `[1.] Am7`, `G/B :| x2`, `G/B (To Coda)`) na ao anaty **sela mitokana** (`Coda`, `D.S. al Coda`, `|:`) ny marika.

### Ohatra takelaka hira ao amin'ny Excel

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

## Zavamaneno tohana

| Sokajy | Zavamaneno |
| --- | --- |
| **Gitara** | Gitara tady 6 (Standard, Eb, D, Drop D, Double Drop D, Drop C, DADGAD, Open G/D/E), Gitara klasika tady 7 (Open G), Gitara elektrika tady 7, Gitara tady 8, Guitalele |
| **Nentim-paharazana / Kely** | Ukulele (High-G, Low-G, D-tuning, Baritone), Mandolina / Domra tady 4, Banjo Tenor tady 4 / Bouzouki, Banjo tady 5, Domra tady 3, Balalaika tady 3 |
| **Besa** | Besa tady 4, Besa tady 5 |
| **Zavamaneno kitendry** | Piano / Synth (kitendry oktava 2 misy famadihana sy fitohizam-peo) |

Rindrao tsirairay ny tady na afindrao ±½ tonony ny fandrindrana manontolo mivantana ao amin'ny tonton'asa.

---

## Studio PDF Vektôra (Faritra maro)

Ny fanondranana PDF ao anatin'i Excel sy ny *Microsoft Print to PDF* dia manery indray ny sarin'ny sela ho JPEG very kalitao, ka miteraka lesoka hita maso manodidina ny tsipika.
Ny **Studio PDF Vektôra** dia mamorona **PDF vektôra 100%** mivantana avy amin'ny endrika SVG sy endri-tsoratra TrueType tafiditra anatiny (tsy misy sary raster, tsy misy JPEG):

- **Faritra maro eo amin'ny takelaka iray na maromaro**:
  - **+ Manampy voafantina** sy **+ Manampy takelaka** dia maka faritra fanampiny mivantana avy ao amin'i Excel mankany amin'ny pejy PDF ankehitriny na pejy vaovao.
  - Samy manana ny fampifanitsiany, ny refiny, ny tsipika sisiny, ny lohaheviny ary ny pejy tiany haleha ny faritra tsirairay.
- **Fampifanitsiana mifandraika eo amin'ny faritra**:
  - Rehefa mizara pejy iray ny faritra 2 na mihoatra, ampifandraiso ny faritra iray amin'ny hafa: **eo ambany**, **eo ambony**, **ankavanana**, **ankavia**, na **mifanindry / fampifanitsiana teza**.
  - Fampifanitsiana teza mifanapaka: **fanombohana**, **afovoany**, **fiafarana**, na **ampitovio habe amin'ny fiankinana**.
  - Elanelana azo amboarina, fifindrana marina `X / Y`, ary hetsika haingana: **Atambatra mitsangana**, **Mifanila mitsivalana**, **Zarao mitsangana / mitsivalana**.
- **Endrika taratasy**:
  - **Mifanaraka amin'ny voafantina** (mandrakotra ho azy ny faritra rehetra eo amin'ny pejy + sisiny)
  - **Fenitra ISO rehetra**: `A0–A10`, `B0–B10`, `C0–C10`, `RA0–RA4`, `SRA0–SRA4`
  - **Fenitra US**: `US Letter`, `Legal`, `Tabloid/Ledger`, `Half Letter`, `Junior Legal`, `Executive`, `Government Letter`, `Folio`, `ANSI A–E`, `ARCH A–E / E1`
  - **Endrika namboarina sy mitambatra**: `mm / cm / in / pt`, takelaka maro (`A4×3`), takelaka natambatra (`A4 + A5`), teza mifangaro, ary fanovana isaky ny pejy
- **Sisiny, tsipika sisiny ary fampifanitsiana**: sisiny 4-lafa, fampifanitsiana `3×3` eo amin'ny takelaka isaky ny sakana, tsipika sisiny (tsy misy / harato malefaka / tsipika Excel / izy roa).

---

## Fitenin'ny fampiharana sy Fanavaozana mandeha ho azy

- **Loharanon'ny fiteny** (*Kirakira → Fitenin'ny fampiharana*):
  - **Hanaraka ny fitenin'i Excel** (mahazatra), **Hanaraka ny fitenin'ny rafitra (OS)**, na **Safidin-tanana** (fiteny 85).
  - Ny fitenin'i Excel/OS tsy tohana dia miverina ho azy amin'ny teny **Anglisy**.
  - Rehefa hita fa Rosiana ny fitenin'i Excel/OS, misy varavarankely manolotra ny fiteny **Okrainiana**, **Anglisy**, na ny **fitenin'ny firenen'ny mpampiasa** (raha tohana).
- **Fanavaozana mandeha ho azy** (*Kirakira → Fanavaozana mandeha ho azy*):
  - Manamarina ho azy ny `version.json` rehefa manomboka.
  - Mampihatra mora foana ny fanavaozana tranonkala (na amin'ny alalan'ny **Havaozy izao**); manome rohy mivantana mankany amin'ny mpanamboatra fametrahana farany rehefa miova ny manifest.

---

## Fampandrosoana eo an-toerana sy Famoahana

Mila **Node.js 20+**.

```bash
npm install
npm test              # Mandefa ny fitsapana Vitest rehetra
npm run dev           # Mpizara fampandrosoana HTTPS eo an-toerana ao amin'ny https://localhost:3443
npm run build:pages   # Manamboatra ny fonosana GitHub Pages + manifest.xml + version.json
```

### Famoahana kinova vaovao

1. Ampitomboy ny kinova ao amin'ny `package.json`, ataovy commit ary alefaso any amin'ny `main` — mivoaka ho azy ny GitHub Pages.
2. Mamoròna tag ary alefaso hanamboarana sy hametahana ny `ExcelChordDiagrams-Setup-win.exe`, `ExcelChordDiagrams-Installer-macos.dmg`, `manifest.xml`, ary `SHA256SUMS.txt` ao amin'ny **GitHub Releases**:

```bash
git tag v1.1.0
git push origin v1.1.0
```

---

## Lisansa

Kaody: [MIT License](../../LICENSE).
Endri-tsoratra PDF tafiditra anatiny (`Liberation Sans`): [SIL Open Font License 1.1](../../assets/fonts/OFL.txt).
