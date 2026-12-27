# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **[English](README.en.md)** | **Avañe'ẽ** | [Opaite 85 ñe'ẽ](../../README.md)

Peteĩ Microsoft Excel mbojoapyha omoambuéva akórde jehai, mbojoapykue ha purahéi ysaja rechaukaha **akórde diagrámape oñemoingéva sélda ryepýpe** — oguerekóva **PDF Vektoriál 100% Heta Tenda Estúdio** ijeheguíva (ndaipóri rasterisasiõ, ndaipóri JPEG mba'evai, noikotevẽi servidór), **Áudio rendaha** ryepypegua oñehendu porã hag̃ua ha oñeguenohẽ hag̃ua **WAV / MP3 / MIDI**-pe, **85 ñe'ẽ ojehecháva**, ha **ñembopyahu ijeheguíva**.

---

## Mba'e Oguerekóva

- **Oñemoinge sélda ryepýpe**: diagráma omyengovia moñe'ẽrã sélda ryepýpe (`LocalImage` / *Place in Cell*) oguerekóva pytyvõ ijeheguíva OOXML rupive.
- **Mokõi tape Jehai ⇄ Diagráma**: moñe'ẽrã ypykue, pópe ñemohenda jeporavopyre, ñemboty, tembipuru púva ha afinasiõ oñeñongatu ta'anga `altText`-pe — emoĩ jey moñe'ẽrãme, emoambue pu diagrámape térã emoambue pópe ñemohenda oimeraẽ ára.
- **15 tembipuru púva + afinasiõ ñemopyenda**: mbaraka 6/7/8 sã, guitalele, ukulele, mandolína, banjo 4/5 sã, mbaraka guasu 4/5 sã, domra, balalaika ha piáno 2 oktáva. Emoambue peteĩteĩ sã térã emomýi opaite afinasiõ ±½ tóno.
- **Ñembohasa ñemoporãve tuichakue (algorítmo Viterbi)**: oiporavo kuã ñembohasa ndahasýiva opaite tenda jeporavopyre pukukue ojelee háicha ñe'ẽ ojehecháva rupive (LTR / RTL), oikehápe akórde ñepyrũgua.
- **Kuã guasu (`0`) sã 6-hápe**: jeporavorã (ojeipe'a'ỹre ijehegui) kuã guasu ñemoĩ mángo ári sã 6-hápe oñemohenda porã hag̃ua mbaraka 6 sãme (techapyrã `D/F#`: `6→0`, `5–4` ijurujáva, `3→1`, `2→3`, `1→2`).
- **Nóta guasu hekopete akórde slash-pe g̃uarã**: `C/G`, `D/F#`, `Am/F#`-pe, nóta guasu ojehechauka katuete ha'eha pu iguyvéva ipúva.
- **Jejevy, vólta, coda ha segno**: techaukaha vektoriál hesakã porãva (`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.S. con rep.`, `D.C.`, `D.C. con rep.`, `Fine`). Tysýi oguerekóva techaukaha yvate okakuaa ijehegui ha akórde ykeregua ohupyty pa'ũ hesakãmbaite yvate opaite akórde diagráma oguereko hag̃ua peteĩcha tuichakue.
- **Pu ñembopu ha ñeguenohẽ (Áudio rendaha)**: ombopu Excel sélda jeporavopyre (`1 sélda = 1 kompás`) omboajévo opaite jejevy ha jepo, oguereko 10 estúdio muéstra aty 48 kHz ryepypegua, tembipuru sã rehegua mbopu reko (*rrasgeádo*, *kuãme mbopu*, *peteĩ mbopu*, *arpéhio*), piáno mbopu reko (*akórde*, *arpéhio*, *akórde pehẽngue* peteĩ jey térã ojejevýva), kompás ha akórde arekue oñembohekóva, 3 muéstra pya'ekue reko, ha ñeguenohẽ internet'ỹre **WAV (16/24-bit)**, **MP3**, ha **MIDI**-pe.
- **PDF Vektoriál 100% Heta Tenda Estúdio**: jehecha pya'e kuatiarogue kuatiaroguére, 0% raster/JPEG sarambi, embojoaju **heta Excel tenda** peteĩ kuatiápe térã kuatia ambuepe, **emohenda joja tendakuéra oñondive** térã kuatiarogue rembe'y ndive, opaite ISO / US / ANSI / ARCH ysaja, kuatia tuichakue ojojava jeporavopyrére, ysaja ñemopyenda ha joajuha, 4 yke rembe'y ha sélda vórde.
- **85 ñe'ẽ ojehecháva**: omuña ijehegui **Excel ñe'ẽ**, **sistéma (OS) ñe'ẽ**, térã eiporavo **pópe** (ojevy ijehegui Ingleñe'ẽme ñe'ẽ ndojepytasóivape g̃uarã).
- **Ñembopyahu ijeheguíva**: ohecha `version.json` tapykuépe ha oipuru ñembopyahu peteĩ jopýpe (térã ohechauka mohendaha ipyahuvéva joajuha oñemoambue vove manifiésto).
- **Mboguevi (Undo) ryepypegua**: 15 jehasa rembiasakue omoĩ jeýva sélda ryepypegua, tysýi yvatekue ha pekue.

---

## Ñemohenda (Installation)

Emboguejy mohendaha ne sistémape g̃uarã [**GitHub Releases**](https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest)-gui.
Noikotevẽi Node.js, servidór upépegua, térã mburuvicha derécho.

### Windows (Excel Mesa)

1. Emboguejy **`ExcelChordDiagrams-Setup-win.exe`**.
2. Emba'apo mohendaháre (Windows SmartScreen ohechaukárõ jesarekorã kuatia heraguapy'ỹvare: *More info → Run anyway*).
3. Embojuruja jey Microsoft Excel.
4. Ejopy **Chord Diagrams** **Home** rendápe (térã *Insert → Add-ins → Developer Add-ins*).

**Mbogue**: *Windows Settings → Apps → Excel Chord Diagrams (Excel Add-in) → Uninstall*.

### macOS (Excel Mesa)

1. Emboguejy **`ExcelChordDiagrams-Installer-macos.dmg`**.
2. Embojuruja `.dmg`, ejopy akatúa **`Install Excel Chord Diagrams.app`** ári → **Open**.
3. Embojuruja jey Microsoft Excel.
4. Embojuruja **Insert → Add-ins → My Add-ins** (térã **Home → Chord Diagrams**).

**Mbogue**: embojuruja `.dmg` ha emba'apo **`Uninstall Excel Chord Diagrams.app`**-re (térã embogue `~/Library/Containers/com.microsoft.Excel/Data/Documents/wef/excel-chord-diagrams.xml`) ha embojuruja jey Excel.

### Excel Web-pe g̃uarã / Linux

1. Emboguejy **`manifest.xml`** versiõ ipyahuvévagui (térã pya'e `https://mykola-lyutenko.github.io/excel-chord-diagrams/manifest.xml`-gui).
2. Embojuruja peteĩ aranduka Excel web-pe.
3. Eho **Home → Add-ins → More Add-ins → My Add-ins → Upload My Add-in**-pe ha eiporavo `manifest.xml`.

---

## Ñepyrũ Pya'e

1. Ehai akórde térã mbojoapykue Excel séldape (peteĩ akórde térã heta kompás peteĩ séldape).
2. Embojuruja **Chord Diagrams** mba'apo tenda ha eiporavo ne tembipuru púva ha afinasiõ.
3. Eiporavo sélda térã kuatia pukukue (myakãha jepigua `INTRO` térã `VERSE`-icha ojehejarei ijehegui) ha ejopy **Emoambue jeporavopyre diagrámape**.
4. Ejopy oimeraẽ akórde sélda emoambue hag̃ua pópe ñemohenda **Sélda Mañahára**-pe, emoambue hag̃ua pu jeporavopyrépe (`-2`, `-1`, `+1`, `+2`), térã embojuruja hag̃ua **PDF Vektoriál Estúdio**.
5. Ehasa **Áudio** rendápe ehendu hag̃ua tenda jeporavopyre, eiporavo rrasgeádo, kuãme mbopu térã piáno mbojoaju, emboheko kompás ha akórde arekue peteĩteĩ séldape, ha eguenohẽ **WAV**, **MP3**, térã **MIDI**-pe.

---

## Jehai Reko

### Akórde ha Mbojoapykue

| Jehai | He'iséva |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Peteĩ akórde (Tetãita `B`/`Bb` jepigua; Európa `H`/`B` Ñembohekópe) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Akórde slash (nóta guasu iguyve katuete) |
| `Am F C G` térã `\| Am \| F \| C \| G \|` | Mbojoapykue peteĩ séldape (`\|` ohaíva kompás tysýi pehẽngue) |
| `N.C.` / `%` (térã `𝄎`) | Kirirĩ akórde'ỹre / kompás mboyvegua jejevy Áudio rendápe |

### Jejevy, Vólta, Coda ha Ñemomýi (Jehai Tetãita)

| Jehai | Techaukaha Ojehecháva |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Jejevy tysýi ñepyrũ / paha / mokõi |
| `:\| x2` / `:\| ×3` / `:\| 4x` | Jejevy paha papapy ndive |
| `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `1. Am7` | Vólta korchéte akórde ári (oikehápe heta paha ha vólta oñembohyruva) |
| `Segno` térã `𝄋` | Segno rechaukaha |
| `Coda` térã `𝄌` térã `⊕` | Coda rechaukaha téra ndive |
| `To Coda` / `al Coda` / `→ Coda` | Jepo Coda gotyo rechaukaha |
| `D.S.`, `D.S. con rep.`, `D.S. al Coda`, `D.S. al Fine` | Jejevy Segno-pe (`con rep.` ombopu jey jejevy ryepypegua ojevy vove) |
| `D.C.`, `D.C. con rep.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | Jejevy ñepyrũme (`con rep.` jejevy ndive) ha paha |

Techaukahakuéra omba'apo **akórde ykére** (`Segno |: Cmaj9 C`, `[1.] Am7`, `G/B :| x2`, `G/B (To Coda)`) ha avei **sélda ha'eñóvape** (`Coda`, `D.S. al Coda`, `|:`).

### Techapyrã Purahéi Kuatia Excel-pe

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

## Tembipuru Púva Ojepytasóva

| Ñemohenda | Tembipuru Púva |
| --- | --- |
| **Mbaraka** | Mbaraka 6 sã (Standard, Eb, D, Drop D, Double Drop D, Drop C, DADGAD, Open G/D/E), Mbaraka Klásika 7 sã (Open G), Mbaraka Eléktrika 7 sã, Mbaraka 8 sã, Guitalele |
| **Tetãygua / Michĩva** | Ukulele (High-G, Low-G, D-tuning, Baritone), Mandolína / Domra 4 sã, Banjo Tenór 4 sã / Bouzouki, Banjo 5 sã, Domra 3 sã, Balalaika 3 sã |
| **Mbaraka Guasu** | Mbaraka Guasu 4 sã, Mbaraka Guasu 5 sã |
| **Tekládo** | Piáno / Sintetisadór (tekládo 2 oktáva ovevéva oñemohendáva `C/F`-pe, pópe ñemohenda peteĩ pópe 5 nóta peve 9.ª ryepýpe, ñemoambue slash añetegua ha pu sãmbyhy) |

Emohenda peteĩteĩ sã térã emoambue opaite afinasiõ ±½ tóno mba'apo tendápe voi.

---

## PDF Vektoriál Estúdio (Heta Tenda)

Excel ryepypegua PDF ñeguenohẽ ha *Microsoft Print to PDF* omoĩ jey sélda ta'angakuéra JPEG okañývape, ojapóva mba'evai ojehecháva tysýi jerére.
**PDF Vektoriál Estúdio** ojapo **100% PDF vektoriál** pya'e SVG ypykuégui ha tai TrueType oikehágui (ndaipóri ta'anga raster, ndaipóri JPEG):

- **Heta tenda peteĩ térã heta kuatiápe**:
  - **+ Mbojoaju Jeporavopyre** ha **+ Mbojoaju Kuatia** oipyhy tenda ambuéva Excel-gui ko'ág̃agua PDF kuatiaroguépe térã peteĩ ipyahúvape.
  - Peteĩteĩ tenda oguereko iñemohenda joja, eskála, vórde, téma ha kuatiarogue reko.
- **Ñemohenda joja tendakuéra apytépe**:
  - Oĩramo 2+ tenda peteĩ kuatiaroguépe, emohenda peteĩ tenda ambue ndive: **iguýpe**, **hi'ári**, **akatúape**, **asúpe**, térã **ñemoĩ ojuehe / éhe ñemohenda**.
  - Éhe ñemohenda joja: **ñepyrũme**, **mbytépe**, **pahápe**, térã **embojoja mohendaha tuichakuére**.
  - Pa'ũ oñemoambuéva, ñemomýi porã `X / Y`, ha tembiapo pya'e: **Emoĩ yvate guive yvy gotyo**, **Ykére yke**, **Emoasãi ñembo'y / ñeno**.
- **Kuatia ysaja**:
  - **Emoĩ jeporavopyrépe** (ombyaty ijehegui opaite tenda kuatiaroguépe + rembe'y)
  - **Opaite ISO jepigua**: `A0–A10`, `B0–B10`, `C0–C10`, `RA0–RA4`, `SRA0–SRA4`
  - **US jepigua**: `US Letter`, `Legal`, `Tabloid/Ledger`, `Half Letter`, `Junior Legal`, `Executive`, `Government Letter`, `Folio`, `ANSI A–E`, `ARCH A–E / E1`
  - **Ysaja ñemopyenda ha joajuha**: `mm / cm / in / pt`, heta kuatia (`A4×3`), kuatia joajuha (`A4 + A5`), éhe jehe'a, ha ñemboheko peteĩteĩ kuatiaroguépe g̃uarã
- **Rembe'y, vórde ha ñemohenda joja**: 4 yke rembe'y, `3×3` kuatia ñemohenda joja peteĩteĩ atýpe g̃uarã, vórde (vórde'ỹre / ta'anga kangy / Excel vórde / mokõive).

---

## Pu Ñembopu ha Ñeguenohẽ (Áudio Rendaha)

**Áudio** rendaha ijeheguíva ombopu Excel sélda jeporavopyre (diagráma oñemoambuepyre oipurúva pópe ñemohenda ha afinasiõ hekopete oñeñongatúva, ha avei akórde moñe'ẽrã jepigua) ha oguenohẽ áudio aranduka internet'ỹre ha servidór'ỹre:

- **1 sélda = 1 kompás, sélda reko ñemboheko ha purahéi ysaja jepysokue**:
  - **Témpo ha Kompá Ra'ãnga** ha **Mbopu Reko** oiko Excel sélda ñembohekóicha: oñemoĩ opaite jeporavopyrére, peteĩ sélda rehe, térã oimeraẽ kompás aty rehe (Excel-pe térã ára tysýipe jopy, `Shift`, `Ctrl` térã peteĩ pehẽngue myakãha jopy rupive), ha peteĩteĩ sélda oñongatu imba'eteéva BPM, kompá ra'ãnga, akórde arekue ñemboja'o (`3 + 1`, ha mba'e) ha mbopu reko.
  - Oipyso ijehegui jejevykuéra (`|: ... :|`, `xN`), heta paha ha vólta oñembohyruva (`[1-2.]`, `[1.]`, `[2.] :|`, `[3.]`), `Segno`, `Coda`, `To Coda`, `D.S.` / `D.S. con rep.`, `D.C.` / `D.C. con rep.`, `Fine`, kirirĩ (`N.C.`), ha kompás jejevy (`%`).
  - Oipytyvõ kompás oñembohekóva (`4/4`, `3/4`, `2/4`, `6/8`, `12/8`, `5/4`, `7/8`, ñemopyenda), pya'ekue (`BPM`), metrómono, ha ohechauka umi kompás oikóva ko'ág̃aite.
- **Tembipuru sã rehegua mbopu reko**:
  - **Rrasgeádo (Strum)** — ñemboheko ryepypegua ha ta'anga jehaiha (`↓`, `↓s`, `↑`, `✕`, `B`, pu joko).
  - **Kuãme mbopu (Fingerpicking)** — sã rembiapo jehaiha (`1`, `2`, `3`, `B2`, `B`).
  - **Jopi** térã **Arpégio** — peteĩ jey akórde ñepyrũme **térã ojejevývo púvo arekue jeporavopyrépe** (`1/1`, `1/2.`, `1/2`, `1/4.`, `1/4`, `1/8.`, `1/8`, `1/8T`, `1/16`), tape ha pya'ekue oñembohekóva ndive.
- **Piáno mbopu reko**:
  - **Akórde aty**, **Arpéhio**, térã **Akórde pehẽngue** (pu ñemohendaha).
  - Peteĩteĩ reko ombopu **peteĩ jey akórde ñepyrũme** térã **ojejevy púvo arekue jeporavopyrépe** (pukukue, mbyte, irundyha, poapyha, púnto rehegua ha mbohapyha).
- **Estúdio muéstra 48 kHz ha muéstra pya'ekue oñembohekóva**:
  - 10 estúdio muéstra aty 48 kHz ryepypegua (mbaraka aséro ha nailon sã rehegua, mbaraka eléktrika, ukulele, mbaraka guasu, piáno guasu, piáno eléktriko, árpa/punteádo) + sintetisadór pytyvõrã oha'ãrõ'ỹva.
  - **3 muéstra pya'ekue reko**: **Ijeheguíva (Auto)** (`48 kHz` ojevýva ijehegui sistéma pya'ekuére), **Sistéma**, ha **Pópe** (ojevy hekoitépe sistéma pya'ekuére sistéma áudio driver nomoneĩrirõ pya'ekue ojejeruréva).
- **Áudio aranduka ñeguenohẽ internet'ỹre**:
  - Ñeguenohẽ peteĩ jopýpe **WAV** (`16-bit` / `24-bit PCM` muéstra pya'ekue jeporavokuaáva ndive), **MP3** (`128 / 192 / 256 / 320 kbps`), ha **MIDI** (`.mid`)-pe.

---

## Ñe'ẽ Ojehecháva ha Ñembopyahu Ijeheguíva

- **Ñe'ẽ ypykue** (*Ñemboheko → Ñe'ẽ Ojehecháva*):
  - **Emuña Excel ñe'ẽ** (jepigua), **Emuña sistéma (OS) ñe'ẽ**, térã **Pópe** (85 ñe'ẽ).
  - Excel/OS ñe'ẽ ndojepytasóiva ojevy ijehegui **Ingleñe'ẽme**.
  - Ojejuhúrõ Rrusiañe'ẽ Excel/OS ñe'ẽicha, peteĩ marandu oikuave'ẽ **Ucraniañe'ẽ**, **Ingleñe'ẽ**, térã **puruhára retã ñe'ẽ** (ojepytasórõ).
- **Ñembopyahu ijeheguíva** (*Ñemboheko → Ñembopyahu Ijeheguíva*):
  - Ohecha ijehegui `version.json` oñepyrũvo.
  - Oipuru web ñembopyahu hasy'ỹre (térã **Embopyahu ko'ág̃a** rupive); ohechauka joajuha mohendaha ipyahuvévape oñembopyahúvo manifiésto.

---

## Ñemotenonde Upépegua ha Ñeguenohẽ

Oikotevẽ **Node.js 20+**.

```bash
npm install
npm test              # Emba'apo opaite Vitest ñeha'ãre
npm run dev           # Servidór ñemotenonde HTTPS upépegua https://localhost:3443-pe
npm run build:pages   # Ejapo GitHub Pages aty + manifest.xml + version.json
```

### Ñeguenohẽ Pyahu Ñemyasãi

1. Emopu'ã versiõ `package.json`-pe, ejapo commit ha emondo `main`-pe — GitHub Pages oñemotenonde ijehegui.
2. Emoĩ tag ha emondo ojapo ha ombojoaju hag̃ua `ExcelChordDiagrams-Setup-win.exe`, `ExcelChordDiagrams-Installer-macos.dmg`, `manifest.xml`, ha `SHA256SUMS.txt` **GitHub Releases**-pe:

```bash
git tag v1.4.0
git push origin v1.4.0
```

---

## Lisénsia

Kódigo: [MIT License](../../LICENSE).
PDF tai oikeháva (`Liberation Sans`): [SIL Open Font License 1.1](../../assets/fonts/OFL.txt).
Estúdio áudio muéstrakuéra: CC0 1.0 Public Domain ha `jlearman.jRhodes3c` (CC BY 4.0) — ehecha [assets/samples/LICENSES.md](../../assets/samples/LICENSES.md).
