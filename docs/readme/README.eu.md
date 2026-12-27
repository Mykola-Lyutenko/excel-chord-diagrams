# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **[English](README.en.md)** | **Euskara** | [85 hizkuntza guztiak](../../README.md)

Akorde-notazioa, progresioak eta musika-formako markak **zuzenean gelaxken barruan txertatutako akorde-diagrama** bihurtzen dituen Microsoft Excel gehigarria — **% 100 Bektoriala den Barruti Anitzeko PDF Estudio** independentearekin (rasterizaziorik gabe, JPEG artefakturik gabe, zerbitzaririk gabe), erreprodukzio errealistarako eta **WAV / MP3 / MIDI** esportaziorako **Audio fitxa** integratuarekin, **85 interfaze-hizkuntzarekin** eta **eguneratze automatikoarekin**.

---

## Ezaugarriak

- **Zuzenean gelaxken barruan txertatuta**: diagramek gelaxka barruko testua ordezkatzen dute (`LocalImage` / *Kokatu gelaxkan*), OOXML ordezko metodo automatikoarekin.
- **Notazioa ⇄ Diagrama bi norabidetan**: jatorrizko testua, hautatutako posizioak, blokeoak, instrumentua eta afinazioa irudiaren `altText` atributuan gordetzen dira — itzuli testura, transposatu diagramak zuzenean edo aldatu posizioak edonoiz.
- **15 instrumentu + afinazio pertsonalizatuak**: 6/7/8 sokako gitarrak, guitalelea, ukelelea, mandolina, 4/5 sokako banjoa, 4/5 sokako baxua, domra, balalaika eta 2 zortziduneko pianoa. Editatu soka bakoitza banaka edo mugitu afinazio osoa ±½ tonu.
- **Trantsizioen optimizazio globala (Viterbi algoritmoa)**: hatz-joko sekuentziarik leunena aukeratzen du hautatutako barruti osoan interfaze-hizkuntza aktiboaren irakurketa-ordenan (LTR / RTL), hasierako akordea barne.
- **Erpurua (`0`) 6. sokan**: aukerako (lehenespenez gaitutako) erpuru-heldulekua mastilaren gainetik 6. sokan, 6 sokako gitarrako posizio ergonomikoetarako (adib. `D/F#`: `6→0`, `5–4` airean, `3→1`, `2→3`, `1→2`).
- **Baxu-nota zorrotza barra-akordeetan**: `C/G`, `D/F#`, `Am/F#` bezalakoetan, baxu-nota beti soinu grabeena dela bermatzen da.
- **Errepikapenak, kaxetak, kodak eta segno**: marka bektorial garbiak (`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.S. con rep.`, `D.C.`, `D.C. con rep.`, `Fine`). Goiko markak dituzten errenkadak automatikoki handitzen dira eta alboko akordeek goiko tarte gardena jasotzen dute akorde-sareta guztiek tamaina bera manten dezaten.
- **Audio erreprodukzioa eta esportazioa (Audio fitxa)**: hautatutako Excel gelaxkak erreproduzitzen ditu (`1 cell = 1 measure`) errepikapen eta jauzi guztiak errespetatuz, 48 kHz-ko estudioko 10 sample-banku integraturekin, trastedun instrumentuen jotze-estiloekin (*strum*, *fingerpicking*, *single hit*, *arpeggio*), piano-estiloekin (*chord*, *arpeggio*, *broken chord* behin edo errepikatuz), konpas eta akorde-iraupen konfiguragarriekin, 3 laginketa-maiztasun modurekin eta lineaz kanpoko esportazioarekin **WAV (16/24-bit)**, **MP3** eta **MIDI** formatuetara.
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
5. Aldatu **Audio** fitxara hautatutako barrutia entzuteko, rasgueoa (strum), hatz-punteoa (fingerpicking) edo piano-laguntza aukeratzeko, konpasa eta gelaxkako akorde-iraupenak doitzeko eta **WAV**, **MP3** edo **MIDI** formatuetara esportatzeko.

---

## Notazio-sintaxia

### Akordeak eta Progresioak

| Sintaxia | Esanahia |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Akorde bakarra (Nazioarteko `B`/`Bb` lehenetsita; Europako `H`/`B` Ezarpenetan) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Barra-akordea (baxu-nota zorrozki baxuena) |
| `Am F C G` edo `\| Am \| F \| C \| G \|` | Progresioa gelaxka bakarrean (`\|` ikurrak konpas-marra etena marrazten du) |
| `N.C.` / `%` (edo `𝄎`) | Akorderik gabeko isilunea / aurreko konpasa errepikatu Audio fitxan |

### Errepikapenak, Kaxetak, Kodak eta Nabigazioa (Nazioarteko Notazioa)

| Sintaxia | Errendatutako Marka |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Hasierako / amaierako / errepikapen bikoitzeko barra |
| `:\| x2` / `:\| ×3` / `:\| 4x` | Amaierako errepikapena errepikapen-kopuruarekin |
| `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `1. Am7` | Kaxeta-parentesia akordearen gainean (amaiera anitzak eta kaxeta habiaratuak barne) |
| `Segno` edo `𝄋` | Segno ikurra |
| `Coda` edo `𝄌` edo `⊕` | Coda ikurra etiketarekin |
| `To Coda` / `al Coda` / `→ Coda` | Codara jauzi egiteko adierazpena |
| `D.S.`, `D.S. con rep.`, `D.S. al Coda`, `D.S. al Fine` | Segnora itzultzea (`con rep.` itzuleran barneko errepikapenak berriro jotzen ditu) |
| `D.C.`, `D.C. con rep.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | Hasierara itzultzea (`con rep.` errepikapenekin) eta amaiera |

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
| **Teklatuak** | Pianoa / Sintetizadorea (`C/F`-n ainguratutako 2 zortziduneko teklatu mugikorra, bederatzidun baten barruko 5 notara arteko esku bakarreko posizioak, benetako slash inbertsioak eta ahots-gidaritza) |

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

## Audio Erreprodukzioa eta Esportazioa (Audio Fitxa)

**Audio** fitxa espezifikoak hautatutako Excel gelaxkak erreproduzitzen ditu (bai gordetako posizio eta afinazio zehatzak dituzten diagrama bihurtuak, bai akordeen testu arrunta) eta audio-fitxategiak erabat lineaz kanpo esportatzen ditu, zerbitzaririk gabe:

- **Gelaxka 1 = konpas 1, gelaxka bakoitzeko estiloa eta musika-formaren zabaltzea**:
  - **Tenpoa eta konpasa** eta **Jotze-estiloa** aukerek Excel-eko gelaxka-formatuaren moduan funtzionatzen dute: hautapen osoari, gelaxka bakar bati edo edozein konpas-azpimultzori aplikatzen zaizkio (Excel-en edo denbora-lerroan klik eginez, `Shift`, `Ctrl` edo atal baten izenburuan klik eginez), eta gelaxka bakoitzak bere BPM, konpasa, akordeen iraupen-banaketa (`3 + 1`, etab.) eta jotze-estiloa gordetzen ditu.
  - Automatikoki zabaltzen ditu errepikapenak (`|: ... :|`, `xN`), amaiera anitzak eta kaxeta habiaratuak (`[1-2.]`, `[1.]`, `[2.] :|`, `[3.]`), `Segno`, `Coda`, `To Coda`, `D.S.` / `D.S. con rep.`, `D.C.` / `D.C. con rep.`, `Fine`, isiluneak (`N.C.`) eta konpas-errepikapenak (`%`).
  - Konpas konfiguragarriak (`4/4`, `3/4`, `2/4`, `6/8`, `12/8`, `5/4`, `7/8`, pertsonalizatua), tenpoa (`BPM`), metronomoa eta uneko konpasaren zuzeneko nabarmentzea onartzen ditu.
- **Trastedun instrumentuen jotze-estiloak**:
  - **Strum** — aurrezarpen integratuak eta urrats-saretako editorea (`↓`, `↓s`, `↑`, `✕`, `B`, isilaraztea).
  - **Fingerpicking** — soka-rolen matrize-editorea (`1`, `2`, `3`, `B2`, `B`).
  - **Kolpea** edo **Arpeggio** — behin akordearen hasieran **edo aukeratutako iraupen erritmikoan errepikatuz** (`1/1`, `1/2.`, `1/2`, `1/4.`, `1/4`, `1/8.`, `1/8`, `1/8T`, `1/16`), norabide eta errodatze-denbora konfiguragarriekin.
- **Pianoaren jotze-estiloak**:
  - **Bloke-akordea**, **Arpeggio** edo **Akorde hautsia** (ahots-matrizearen editorea).
  - Modu bakoitza **behin akorde bakoitzaren hasieran** jotzen da edo **aukeratutako iraupen erritmikoan errepikatzen da** (biribila, zuria, beltza, kortxea, puntudunak eta hirukotxoak).
- **48 kHz-ko estudioko sampleak eta laginketa-maiztasun konfiguragarria**:
  - 48 kHz-ko estudioko 10 sample-banku integratu (altzairuzko eta nylonezko sokadun gitarra akustikoak, gitarra elektrikoa, ukelelea, baxua, isats-pianoa, piano elektrikoa, harpa/pultsatua) + zero latentziako ordezko sintetizadorea.
  - **Zuzeneko 3 laginketa-maiztasun modu**: **Automatikoa** (`48 kHz`, sistema eragilearen kontrolatzailearen sistema-maiztasunera itzultze automatikoarekin), **Sistema** eta **Eskuzkoa** (sistema-maiztasunera itzultze seguruarekin sistema eragilearen audio-kontrolatzaileak eskatutako maiztasuna baztertzen badu).
- **Lineaz kanpoko audio-fitxategien esportazioa**:
  - Klik bakarreko esportazioa **WAV** (`16-bit` / `24-bit PCM` aukera daitekeen laginketa-maiztasunarekin), **MP3** (`128 / 192 / 256 / 320 kbps`) eta **MIDI** (`.mid`) formatuetara.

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
git tag v1.4.0
git push origin v1.4.0
```

---

## Lizentzia

Kodea: [MIT Lizentzia](../../LICENSE).
Txertatutako PDF letra-tipoak (`Liberation Sans`): [SIL Open Font License 1.1](../../assets/fonts/OFL.txt).
Estudioko audio-sampleak: CC0 1.0 Public Domain eta `jlearman.jRhodes3c` (CC BY 4.0) — ikusi [assets/samples/LICENSES.md](../../assets/samples/LICENSES.md).
