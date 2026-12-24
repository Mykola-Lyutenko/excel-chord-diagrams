# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **[English](README.en.md)** | **Euskara** | [85 hizkuntza guztiak](../../README.md)

Akorde-notazioa, progresioak eta musika-formako markak **zuzenean gelaxken barruan txertatutako akorde-diagrama** bihurtzen dituen Microsoft Excel gehigarria — **% 100 Bektoriala den Barruti Anitzeko PDF Estudio** independentearekin (rasterizaziorik gabe, JPEG artefakturik gabe, zerbitzaririk gabe), **85 interfaze-hizkuntzarekin** eta **eguneratze automatikoarekin**.

---

## Ezaugarriak

- **Zuzenean gelaxken barruan txertatuta**: diagramek gelaxka barruko testua ordezkatzen dute (`LocalImage` / *Kokatu gelaxkan*), OOXML ordezko metodo automatikoarekin.
- **Notazioa ⇄ Diagrama bi norabidetan**: jatorrizko testua, hautatutako posizioak, blokeoak, instrumentua eta afinazioa irudiaren `altText` atributuan gordetzen dira — itzuli testura, transposatu diagramak zuzenean edo aldatu posizioak edonoiz.
- **15 instrumentu + afinazio pertsonalizatuak**: 6/7/8 sokako gitarrak, guitalelea, ukelelea, mandolina, 4/5 sokako banjoa, 4/5 sokako baxua, domra, balalaika eta 2 zortziduneko pianoa. Editatu soka bakoitza banaka edo mugitu afinazio osoa ±½ tonu.
- **Trantsizioen optimizazio globala (Viterbi algoritmoa)**: hatz-joko sekuentziarik leunena aukeratzen du progresio osoan (gelaxka baten barruan eta errenkada bateko alboko gelaxken artean), hasierako akordea barne.
- **Baxu-nota zorrotza barra-akordeetan**: `C/G`, `D/F#`, `Am/F#` bezalakoetan, baxu-nota beti soinu grabeena dela bermatzen da.
- **Errepikapenak, kaxetak, kodak eta segno**: marka bektorial garbiak (`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.C.`, `Fine`). Goiko markak dituzten errenkadak automatikoki handitzen dira eta alboko akordeek goiko tarte gardena jasotzen dute akorde-sareta guztiek tamaina bera manten dezaten.
- **% 100 Bektoriala den Barruti Anitzeko PDF Estudioa**: orrialdez orrialdeko zuzeneko aurrebista, % 0 raster/JPEG zarata, gehitu **Excel barruti anitz** orri berean edo orri bereizietan, **lerrokatu barrutiak elkarren arabera** edo orrialde-marjinen arabera, ISO / US / ANSI / ARCH formatu guztiak, hautapenera doitzen den orri-tamaina, formatu pertsonalizatu eta konbinatuak, 4 aldeetako marjinak eta gelaxka-ertzak.
- **85 interfaze-hizkuntza**: jarraitu automatikoki **Excel-en hizkuntzari**, **sistema eragilearen hizkuntzari** edo aukeratu **eskuz** (onartzen ez diren hizkuntzetan ingelesera itzultzen da automatikoki).
- **Eguneratze automatikoa**: `version.json` egiaztatzen du bigarren planoan eta eguneratzeak klik bakar batekin aplikatzen ditu (edo azken instalatzailera bideratzen du manifestua aldatzen denean).
- **Desegite integratua**: 15 urratseko historiak gelaxken edukia, errenkaden altuerak eta zutabeen zabalerak leheneratzen ditu.

---

## Instalazioa

Deskargatu zure sistema eragilerako instalatzailea [**GitHub Releases**](https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest) orritik.
Ez du Node.js, zerbitzari lokal edo administratzaile-baimenik behar.

### Windows (Mahaigaineko Excel)

1. Deskargatu **`ExcelChordDiagrams-Setup-win.exe`**.
2. Exekutatu instalatzailea (Windows SmartScreen-ek sinatu gabeko fitxategi bati buruz ohartarazten badu: *Informazio gehiago → Exekutatu hala ere*).
3. Berrabiarazi Microsoft Excel.
4. Egin klik **Chord Diagrams** aukeran **Hasiera** fitxan (edo *Txertatu → Gehigarriak → Garatzailearen gehigarriak*).

**Desinstalazioa**: *Windows-eko ezarpenak → Aplikazioak → Excel Chord Diagrams (Excel Add-in) → Desinstalatu*.

### macOS (Mahaigaineko Excel)

1. Deskargatu **`ExcelChordDiagrams-Installer-macos.dmg`**.
2. Ireki `.dmg` fitxategia, egin eskuineko klik **`Install Excel Chord Diagrams.app`** gainean → **Ireki**.
3. Berrabiarazi Microsoft Excel.
4. Ireki **Txertatu → Gehigarriak → Nire gehigarriak** (edo **Hasiera → Chord Diagrams**).

**Desinstalazioa**: ireki `.dmg` eta exekutatu **`Uninstall Excel Chord Diagrams.app`** (edo ezabatu `~/Library/Containers/com.microsoft.Excel/Data/Documents/wef/excel-chord-diagrams.xml`) eta berrabiarazi Excel.

### Webeko Excel / Linux

1. Deskargatu **`manifest.xml`** azken bertsiotik (edo zuzenean `https://mykola-lyutenko.github.io/excel-chord-diagrams/manifest.xml` helbidetik).
2. Ireki lan-liburu bat webeko Excel-en.
3. Joan **Hasiera → Gehigarriak → Gehigarri gehiago → Nire gehigarriak → Kargatu nire gehigarria** aukerara eta hautatu `manifest.xml`.

---

## Hasiera Azkarra

1. Idatzi akordeak edo progresioak Excel gelaxketan (akorde bakarra edo konpas anitz gelaxkako).
2. Ireki **Chord Diagrams** zeregin-panela eta aukeratu instrumentua eta afinazioa.
3. Hautatu gelaxkak edo partitura osoa (`INTRO` edo `VERSE` bezalako izenburu arruntak automatikoki baztertzen dira) eta egin klik **Bihurtu hautapena diagrametara** botoian.
4. Egin klik edozein akorde-gelaxkatan **Gelaxka-ikuskatzailean** posizioak aldatzeko, hautapena transposatzeko (`-2`, `-1`, `+1`, `+2`) edo **PDF Bektorialaren Estudioa** irekitzeko.

---

## Notazio-sintaxia

### Akordeak eta Progresioak

| Sintaxia | Esanahia |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Akorde bakarra (Nazioarteko `B`/`Bb` lehenetsita; Europako `H`/`B` Ezarpenetan) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Barra-akordea (baxu-nota zorrozki baxuena) |
| `Am F C G` edo `\| Am \| F \| C \| G \|` | Progresioa gelaxka bakarrean (`\|` ikurrak konpas-marra etena marrazten du) |

### Errepikapenak, Kaxetak, Kodak eta Nabigazioa (Nazioarteko Notazioa)

| Sintaxia | Errendatutako Marka |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Hasierako / amaierako / errepikapen bikoitzeko barra |
| `:\| x2` / `:\| ×3` / `:\| 4x` | Amaierako errepikapena errepikapen-kopuruarekin |
| `[1.]`, `[2.]`, `[1-2.]`, `1. Am7` | Kaxeta-parentesia akordearen gainean |
| `Segno` edo `𝄋` | Segno ikurra |
| `Coda` edo `𝄌` edo `⊕` | Coda ikurra etiketarekin |
| `To Coda` / `al Coda` / `→ Coda` | Codara jauzi egiteko adierazpena |
| `D.S.`, `D.S. al Coda`, `D.S. al Fine` | Segnora itzultzea |
| `D.C.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | Hasierara itzultzea eta amaiera |

Markek bai **akordeekin batera** (`Segno |: Cmaj9 C`, `[1.] Am7`, `G/B :| x2`, `G/B (To Coda)`) bai **gelaxka independenteetan** (`Coda`, `D.S. al Coda`, `|:`) funtzionatzen dute.

### Abesti-orriaren Adibidea Excel-en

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

## Onartutako Instrumentuak

| Kategoria | Instrumentuak |
| --- | --- |
| **Gitarrak** | 6 sokako gitarra (Standard, Eb, D, Drop D, Double Drop D, Drop C, DADGAD, Open G/D/E), 7 sokako klasikoa (Open G), 7 sokako elektrikoa, 8 sokako gitarra, Guitalelea |
| **Folk / Txikiak** | Ukelelea (High-G, Low-G, D-tuning, Baritonoa), Mandolina / 4 sokako Domra, 4 sokako Tenor Banjoa / Bouzukia, 5 sokako Banjoa, 3 sokako Domra, 3 sokako Balalaika |
| **Baxuak** | 4 sokako baxua, 5 sokako baxua |
| **Teklatuak** | Pianoa / Sintetizadorea (2 zortziduneko teklatua inbertsioekin eta ahots-gidarekin) |

Afinatu soka bakoitza banaka edo transposatu afinazio osoa ±½ tonu zuzenean zeregin-panelean.

---

## PDF Bektorialaren Estudioa (Barruti Anitz)

Excel-en barneko PDF esportazioak eta *Microsoft Print to PDF* aukerak gelaxketako irudiak galerarekin birkonprimitzen dituzte JPEG formatuan, lerroen inguruan artefaktu ikusgarriak sortuz.
**PDF Bektorialaren Estudioak** **% 100 bektorialak diren PDFak** sortzen ditu zuzenean SVG primitiboetatik eta txertatutako TrueType letra-tipoetatik (raster irudirik gabe, JPEGrik gabe):

- **Barruti anitz orri batean edo gehiagotan**:
  - **+ Gehitu Hautapena** eta **+ Gehitu Orria** aukerek barruti gehigarriak zuzenean Excel-etik kapturatzen dituzte uneko edo beste PDF orrialde batera.
  - Barruti bakoitzak lerrokatze, eskala, ertz, gai eta helburu-orrialde independenteak ditu.
- **Barrutien arteko lerrokatze erlatiboa**:
  - 2 barruti edo gehiago orrialde berean daudenean, ainguratu edozein barruti beste baten arabera: **azpian**, **gainean**, **eskuinean**, **ezkerrean** edo **gainjartzea / ardatz-lerrokatzea**.
  - Zeharkako ardatzaren lerrokatzea: **hasiera**, **erdia**, **amaiera** edo **ainguraren tamaina berdintzea**.
  - Tarte konfiguragarria, `X / Y` desplazamendu zehatza eta ekintza azkarrak: **Pilatu bertikalki**, **Elkarren ondoan**, **Banatu bert. / hor.**
- **Paper-formatuak**:
  - **Doitu hautapenera** (orrialdeko barruti guztiak + marjinak automatikoki biltzen ditu)
  - **ISO estandar guztiak**: `A0–A10`, `B0–B10`, `C0–C10`, `RA0–RA4`, `SRA0–SRA4`
  - **US estandarrak**: `US Letter`, `Legal`, `Tabloid/Ledger`, `Half Letter`, `Junior Legal`, `Executive`, `Government Letter`, `Folio`, `ANSI A–E`, `ARCH A–E / E1`
  - **Formatu pertsonalizatu eta konbinatuak**: `mm / cm / in / pt`, lauzadun orriak (`A4×3`), elkartutako orriak (`A4 + A5`), ardatz mistoak eta orrialdeko gainidazketak
- **Marjinak, ertzak eta lerrokatzea**: 4 aldeetako marjinak, `3×3` orri-lerrokatzea bloke bakoitzeko, ertzak (ertzik gabe / sareta-lerro leunak / Excel-en ertzak / biak).

---

## Interfazearen Hizkuntza eta Eguneratze Automatikoa

- **Hizkuntzaren iturburua** (*Ezarpenak → Interfazearen Hizkuntza*):
  - **Jarraitu Excel-en hizkuntzari** (lehenetsia), **Jarraitu sistemaren hizkuntzari** edo **Eskuz** (85 hizkuntza).
  - Onartzen ez diren Excel/sistema eragileko hizkuntzek automatikoki **ingelesa** erabiltzen dute.
  - Errusiera Excel-en edo sistema eragilearen hizkuntza gisa detektatzen denean, elkarrizketa-koadro batek **ukrainera**, **ingelesa** edo **erabiltzailearen herrialdeko hizkuntza** (onartzen bada) eskaintzen ditu.
- **Eguneratze automatikoa** (*Ezarpenak → Eguneratze Automatikoa*):
  - Automatikoki egiaztatzen du `version.json` abiaraztean.
  - Web-eguneratzeak etenik gabe aplikatzen ditu (edo **Eguneratu orain** bidez); manifestua aldatzen denean azken instalatzailera bideratzen du zuzenean.

---

## Garapen Lokala eta Bertsioak

**Node.js 20+** behar du.

```bash
npm install
npm test              # Exekutatu Vitest proba guztiak
npm run dev           # HTTPS garapen-zerbitzari lokala hemen: https://localhost:3443
npm run build:pages   # Eraiki GitHub Pages pakete estatikoa + manifest.xml + version.json
```

### Bertsio Berria Argitaratzea

1. Eguneratu bertsioa `package.json` fitxategian, egin commit eta push `main` adarrera — GitHub Pages automatikoki hedatzen da.
2. Etiketatu eta egin push `ExcelChordDiagrams-Setup-win.exe`, `ExcelChordDiagrams-Installer-macos.dmg`, `manifest.xml` eta `SHA256SUMS.txt` eraiki eta **GitHub Releases**-era eransteko:

```bash
git tag v1.1.0
git push origin v1.1.0
```

---

## Lizentzia

Kodea: [MIT Lizentzia](../../LICENSE).
Txertatutako PDF letra-tipoak (`Liberation Sans`): [SIL Open Font License 1.1](../../assets/fonts/OFL.txt).
