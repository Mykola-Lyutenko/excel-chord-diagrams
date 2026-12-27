# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **[English](README.en.md)** | **Cymraeg** | [Pob un o'r 85 iaith](../../README.md)

Ychwanegyn ar gyfer Microsoft Excel sy'n trosi nodiant cordiau, dilyniannau, a marciau ffurf cerddorol yn **ddiagramau cordiau wedi'u mewnosod yn uniongyrchol y tu mewn i gelloedd** — gyda **Stiwdio PDF Fector Aml-Ystod 100%** annibynnol (dim rastereiddio, dim arteffactau JPEG, dim ôl-ben), tab **Sain (Audio)** adeiledig ar gyfer chwarae realistig ac allforio **WAV / MP3 / MIDI**, **85 iaith rhyngwyneb**, a **diweddaru awtomatig**.

---

## Nodweddion

- **Wedi'i fewnosod yn uniongyrchol yn y celloedd**: mae diagramau yn disodli testun y tu mewn i gelloedd (`LocalImage` / *Gosod mewn Cell*) gyda dull wrth gefn OOXML awtomatig.
- **Nodiant ⇄ Diagram dwy ffordd**: mae'r testun gwreiddiol, lleisiadau a ddewiswyd, cloeon, offeryn, a thiwnio yn cael eu storio yn `altText` y ddelwedd — dychwelwch i destun, trawsgyweiriwch ddiagramau'n uniongyrchol, neu newidiwch leisiadau unrhyw bryd.
- **15 offeryn + tiwnio personol**: gitarau 6/7/8-tant, gitarlele, iwcalili, mandolin, banjo 4/5-tant, bas 4/5-tant, domra, balalaika, a phiano 2-wythfed. Golygwch unrhyw dant yn unigol neu symudwch y tiwnio cyfan o ±½ tôn.
- **Optimeiddio trawsnewidiadau byd-eang (algorithm Viterbi)**: yn dewis y dilyniant byseddu llyfnaf ar draws yr ystod gyfan a ddewiswyd yn nhrefn ddarllen iaith weithredol y rhyngwyneb (LTR / RTL), gan gynnwys y cord agoriadol.
- **Bawd (`0`) ar y 6ed tant**: gafael bawd dewisol (wedi'i alluogi yn ddiofyn) dros wddf y gitâr ar y 6ed tant ar gyfer lleisiadau ergonomig ar gitâr 6-tant (e.e. `D/F#`: `6→0`, `5–4` agored, `3→1`, `2→3`, `1→2`).
- **Nodyn bas llym ar gyfer cordiau slaes**: yn `C/G`, `D/F#`, `Am/F#`, gwarantir mai'r nodyn bas yw'r traw isaf sy'n seinio.
- **Ailadroddiadau, foltau, codas a segno**: marciau fector clir (`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.S. con rep.`, `D.C.`, `D.C. con rep.`, `Fine`). Mae rhesi gyda marciau uchaf yn ehangu'n awtomatig ac mae cordiau cyfagos yn derbyn padio uchaf tryloyw fel bod pob grid cord yr un maint.
- **Chwarae ac allforio sain (tab Audio)**: yn chwarae celloedd Excel a ddewiswyd (`1 gell = 1 bar`) gan barchu pob ailadroddiad a naid, gyda 10 banc samplau stiwdio 48 kHz adeiledig, arddulliau chwarae offerynnau â ffretiau (*strymio*, *pigo â bysedd*, *un trawiad*, *arpeggio*), arddulliau piano (*cord*, *arpeggio*, *cord toredig* unwaith neu'n ailadrodd), arwyddion amser a hyd cordiau ffurfweddadwy, 3 modd cyfradd samplu, ac allforio all-lein i **WAV (16/24-bit)**, **MP3**, a **MIDI**.
- **Stiwdio PDF Fector Aml-Ystod 100%**: rhagolwg byw tudalen wrth dudalen, 0% sŵn raster/JPEG, ychwanegwch **ystodau Excel lluosog** ar yr un ddalen neu ddalennau ar wahân, **aliniwch ystodau mewn perthynas â'i gilydd** neu ymylon y dudalen, pob fformat ISO / US / ANSI / ARCH, maint dalen ffitio i'r dewisiad, fformatau personol a chyfun, ymylon 4-ochr, a ffiniau celloedd.
- **85 iaith rhyngwyneb**: dilynwch **iaith Excel**, **iaith y system weithredu**, neu dewiswch **â llaw** (dychweliad awtomatig i'r Saesneg ar gyfer ieithoedd na chefnogir).
- **Diweddaru awtomatig**: yn gwirio `version.json` yn y cefndir ac yn cymhwyso diweddariadau ag un clic (neu'n cysylltu â'r gosodwr diweddaraf pan fydd y maniffest yn newid).
- **Dadwneud adeiledig**: hanes 15 cam sy'n adfer cynnwys celloedd, uchder rhesi, a lled colofnau.

---

## Gosod

Lawrlwythwch y gosodwr ar gyfer eich system weithredu o [**GitHub Releases**](https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest).
Nid oes angen Node.js, gweinydd lleol, na hawliau gweinyddwr.

### Windows (Excel Bwrdd Gwaith)

1. Lawrlwythwch **`ExcelChordDiagrams-Setup-win.exe`**.
2. Rhedwch y gosodwr (os bydd Windows SmartScreen yn rhybuddio am ffeil heb ei llofnodi: *Rhagor o wybodaeth → Rhedeg beth bynnag*).
3. Ailgychwynnwch Microsoft Excel.
4. Cliciwch **Chord Diagrams** ar y tab **Hafan** (neu *Mewnosod → Ychwanegion → Ychwanegion Datblygwr*).

**Dadosod**: *Gosodiadau Windows → Apiau → Excel Chord Diagrams (Excel Add-in) → Dadosod*.

### macOS (Excel Bwrdd Gwaith)

1. Lawrlwythwch **`ExcelChordDiagrams-Installer-macos.dmg`**.
2. Agorwch y `.dmg`, cliciwch ar y dde ar **`Install Excel Chord Diagrams.app`** → **Agor**.
3. Ailgychwynnwch Microsoft Excel.
4. Agorwch **Mewnosod → Ychwanegion → Fy Ychwanegion** (neu **Hafan → Chord Diagrams**).

**Dadosod**: agorwch y `.dmg` a rhedwch **`Uninstall Excel Chord Diagrams.app`** (neu dilëwch `~/Library/Containers/com.microsoft.Excel/Data/Documents/wef/excel-chord-diagrams.xml`) ac ailgychwynnwch Excel.

### Excel ar y We / Linux

1. Lawrlwythwch **`manifest.xml`** o'r fersiwn ddiweddaraf (neu'n uniongyrchol o `https://mykola-lyutenko.github.io/excel-chord-diagrams/manifest.xml`).
2. Agorwch lyfr gwaith yn Excel ar y we.
3. Ewch i **Hafan → Ychwanegion → Rhagor o Ychwanegion → Fy Ychwanegion → Uwchlwytho Fy Ychwanegyn** a dewiswch `manifest.xml`.

---

## Cychwyn Cyflym

1. Teipiwch gordiau neu ddilyniannau i gelloedd Excel (un cord neu sawl bar ym mhob cell).
2. Agorwch gwarel dasgau **Chord Diagrams** a dewiswch eich offeryn a'ch tiwnio.
3. Dewiswch y celloedd neu'r siart gyfan (anwybyddir penawdau plaen fel `INTRO` neu `VERSE` yn awtomatig) a chliciwch **Trosi'r dewisiad yn ddiagramau**.
4. Cliciwch unrhyw gell gord i newid lleisiadau yn yr **Arolygydd Cell**, trawsgyweirio'r dewisiad (`-2`, `-1`, `+1`, `+2`), neu agor **Stiwdio PDF Fector**.
5. Newidiwch i'r tab **Audio** i wrando ar yr ystod a ddewiswyd, dewis strymio, pigo â bysedd, neu gyfeiliant piano, addasu arwydd amser a hyd cordiau ym mhob cell, ac allforio i **WAV**, **MP3**, neu **MIDI**.

---

## Cystrawen Nodiant

### Cordiau a Dilyniannau

| Cystrawen | Ystyr |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Cord unigol (Rhyngwladol `B`/`Bb` yn ddiofyn; Ewropeaidd `H`/`B` yn y Gosodiadau) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Cord slaes (nodyn bas yr isaf yn llym) |
| `Am F C G` neu `\| Am \| F \| C \| G \|` | Dilyniant mewn un gell (`\|` yn tynnu llinell far doredig) |
| `N.C.` / `%` (neu `𝄎`) | Saib heb gord / ailadrodd y bar blaenorol yn y tab Audio |

### Ailadroddiadau, Foltau, Codas a Llywio (Nodiant Rhyngwladol)

| Cystrawen | Marc a Rendrir |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Llinell far ailadrodd dechrau / diwedd / dwbl |
| `:\| x2` / `:\| ×3` / `:\| 4x` | Ailadrodd diwedd gyda nifer yr ailadroddiadau |
| `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `1. Am7` | Braced folta uwchben cord (gan gynnwys foltau aml-ddiweddglo ac wedi'u nythu) |
| `Segno` neu `𝄋` | Arwydd Segno |
| `Coda` neu `𝄌` neu `⊕` | Arwydd Coda gyda label |
| `To Coda` / `al Coda` / `→ Coda` | Ciw neidio i Coda |
| `D.S.`, `D.S. con rep.`, `D.S. al Coda`, `D.S. al Fine` | Dychwelyd i Segno (`con rep.` yn ail-chwarae ailadroddiadau mewnol wrth ddychwelyd) |
| `D.C.`, `D.C. con rep.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | Dychwelyd i'r dechrau (`con rep.` gydag ailadroddiadau) a'r diweddglo |

Mae marciau'n gweithio **ochr yn ochr â chordiau** (`Segno |: Cmaj9 C`, `[1.] Am7`, `G/B :| x2`, `G/B (To Coda)`) ac mewn **celloedd annibynnol** (`Coda`, `D.S. al Coda`, `|:`).

### Enghraifft o Daflen Gân yn Excel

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

## Offerynnau a Gefnogir

| Categori | Offerynnau |
| --- | --- |
| **Gitarau** | Gitâr 6-Tant (Standard, Eb, D, Drop D, Double Drop D, Drop C, DADGAD, Open G/D/E), Gitâr Glasurol 7-Tant (Open G), Gitâr Drydan 7-Tant, Gitâr 8-Tant, Gitarlele |
| **Gwerin / Bach** | Iwcalili (High-G, Low-G, D-tuning, Baritone), Mandolin / Domra 4-Tant, Banjo Tenor 4-Tant / Bouzouki, Banjo 5-Tant, Domra 3-Tant, Balalaika 3-Tant |
| **Bas** | Bas 4-Tant, Bas 5-Tant |
| **Bysellfyrddau** | Piano / Syntheseinydd (bysellfwrdd 2-wythfed arnofiol wedi'i angori ar `C/F`, lleisiadau un llaw hyd at 5 nodyn o fewn nawfed, gwrthdroadau slaes gwirioneddol, ac arwain llais) |

Tiwniwch dannau unigol neu drawsgyweiriwch y tiwnio cyfan o ±½ tôn yn uniongyrchol yn y gwarel dasgau.

---

## Stiwdio PDF Fector (Aml-Ystod)

Mae allforio PDF adeiledig Excel a *Microsoft Print to PDF* yn ail-gywasgu delweddau celloedd i JPEG colledus, gan greu arteffactau gweladwy o amgylch llinellau.
Mae **Stiwdio PDF Fector** yn cynhyrchu **PDFau 100% fector** yn uniongyrchol o elfennau SVG a ffontiau TrueType wedi'u mewnosod (dim delweddau raster, dim JPEG):

- **Ystodau lluosog ar un neu sawl dalen**:
  - Mae **+ Ychwanegu Dewisiad** a **+ Ychwanegu Dalen** yn cipio ystodau ychwanegol yn uniongyrchol o Excel ar y dudalen PDF bresennol neu un newydd.
  - Mae gan bob ystod aliniad, graddfa, ffiniau, thema, a thudalen darged annibynnol.
- **Aliniad cymharol rhwng ystodau**:
  - Pan fydd 2+ ystod yn rhannu tudalen, angorwch unrhyw ystod mewn perthynas ag un arall: **islaw**, **uwchben**, **i'r dde**, **i'r chwith**, neu **gorgyffwrdd / aliniad echelin**.
  - Aliniad traws-echelin: **dechrau**, **canol**, **diwedd**, neu **cydweddu maint yr angor**.
  - Bwlch ffurfweddadwy, gwrthbwyso `X / Y` manwl, a chamau cyflym: **Pentyrru'n fertigol**, **Ochr yn ochr**, **Dosbarthu'n fert. / llorw.**
- **Fformatau papur**:
  - **Ffitio i'r dewisiad** (yn lapio'r holl ystodau ar y dudalen + ymylon yn awtomatig)
  - **Pob safon ISO**: `A0–A10`, `B0–B10`, `C0–C10`, `RA0–RA4`, `SRA0–SRA4`
  - **Safonau US**: `US Letter`, `Legal`, `Tabloid/Ledger`, `Half Letter`, `Junior Legal`, `Executive`, `Government Letter`, `Folio`, `ANSI A–E`, `ARCH A–E / E1`
  - **Fformatau personol a chyfun**: `mm / cm / in / pt`, dalennau teils (`A4×3`), dalennau wedi'u huno (`A4 + A5`), echelinau cymysg, a gwrthwneud fesul tudalen
- **Ymylon, ffiniau ac aliniad**: ymylon 4-ochr, aliniad dalen `3×3` fesul bloc, ffiniau (dim / llinellau grid ysgafn / ffiniau Excel / y ddau).

---

## Chwarae ac Allforio Sain (Tab Audio)

Mae'r tab **Audio** pwrpasol yn chwarae celloedd Excel a ddewiswyd (diagramau wedi'u trosi gan ddefnyddio eu lleisiadau a'u tiwnio union a storiwyd, yn ogystal â thestun cordiau plaen) ac yn allforio ffeiliau sain yn llwyr all-lein heb unrhyw ôl-ben:

- **1 gell = 1 bar, arddullio fesul cell a dadrolio ffurf gerddorol**:
  - Mae **Tempo a Llofnod Amser** ac **Arddull Chwarae** yn ymddwyn fel fformatio celloedd Excel: maent yn berthnasol i'r dewisiad cyfan, i un gell, neu i unrhyw is-set o fariau (yn Excel neu yn y llinell amser drwy glicio, `Shift`, `Ctrl`, neu glicio ar bennawd adran), ac mae pob cell yn cadw ei BPM, ei llofnod amser, ei rhaniad hyd cordiau (`3 + 1`, ayyb.), a'i harddull chwarae ei hun.
  - Yn dadrolio ailadroddiadau (`|: ... :|`, `xN`), foltau aml-ddiweddglo ac wedi'u nythu (`[1-2.]`, `[1.]`, `[2.] :|`, `[3.]`), `Segno`, `Coda`, `To Coda`, `D.S.` / `D.S. con rep.`, `D.C.` / `D.C. con rep.`, `Fine`, seibiau (`N.C.`), ac ailadroddiadau bar simile (`%`) yn awtomatig.
  - Yn cefnogi arwyddion amser ffurfweddadwy (`4/4`, `3/4`, `2/4`, `6/8`, `12/8`, `5/4`, `7/8`, personol), tempo (`BPM`), metronom, ac amlygu'r bar presennol yn fyw.
- **Arddulliau chwarae offerynnau â ffretiau**:
  - **Strymio (Strum)** — rhagosodiadau adeiledig a golygydd grid camau (`↓`, `↓s`, `↑`, `✕`, `B`, tewi).
  - **Pigo â bysedd (Fingerpicking)** — golygydd matrics rôl tannau (`1`, `2`, `3`, `B2`, `B`).
  - **Taro** neu **Arpegio** — unwaith ar ddechrau'r cord **neu'n ailadrodd yn ôl hyd rhythmig a ddewiswyd** (`1/1`, `1/2.`, `1/2`, `1/4.`, `1/4`, `1/8.`, `1/8`, `1/8T`, `1/16`), gyda chyfeiriad ac amseriad rholio ffurfweddadwy.
- **Arddulliau chwarae piano**:
  - **Cord bloc**, **Arpeggio**, neu **Cord toredig** (golygydd matrics lleisiau).
  - Mae pob modd yn chwarae naill ai **unwaith ar ddechrau pob cord** neu'n **ailadrodd yn ôl hyd rhythmig a ddewiswyd** (hyd llawn, hanner, chwarter, wythfed, dotiog, a thripledi).
- **Samplau stiwdio 48 kHz a chyfradd samplu ffurfweddadwy**:
  - 10 banc samplau stiwdio 48 kHz adeiledig (gitarau acwstig tannau dur a neilon, gitâr drydan, iwcalili, bas, piano mawr, piano trydan, telyn/offeryn plycio) + syntheseinydd wrth gefn heb oedi.
  - **3 modd cyfradd samplu byw**: **Awtomatig** (`48 kHz` gyda dychweliad awtomatig i gyfradd system gyrrwr y system weithredu), **System**, a **Llaw** (gyda dychweliad diogel i gyfradd y system os yw gyrrwr sain y system weithredu yn gwrthod y gyfradd y gofynnwyd amdani).
- **Allforio ffeiliau sain all-lein**:
  - Allforio un clic i **WAV** (`16-bit` / `24-bit PCM` gyda chyfradd samplu ddewisol), **MP3** (`128 / 192 / 256 / 320 kbps`), a **MIDI** (`.mid`).

---

## Iaith y Rhyngwyneb a Diweddaru Awtomatig

- **Ffynhonnell iaith** (*Gosodiadau → Iaith y Rhyngwyneb*):
  - **Dilyn iaith Excel** (diofyn), **Dilyn iaith y system weithredu**, neu **Â llaw** (85 iaith).
  - Mae ieithoedd Excel/system weithredu na chefnogir yn dychwelyd yn awtomatig i'r **Saesneg**.
  - Pan ganfyddir Rwsieg fel iaith Excel/system weithredu, mae neges yn cynnig **Wcreineg**, **Saesneg**, neu **iaith gwlad y defnyddiwr** (pan gefnogir).
- **Diweddaru awtomatig** (*Gosodiadau → Diweddaru Awtomatig*):
  - Yn gwirio `version.json` yn awtomatig wrth gychwyn.
  - Yn cymhwyso diweddariadau gwe yn ddi-dor (neu drwy **Diweddaru nawr**); yn cysylltu'n uniongyrchol â'r gosodwr diweddaraf pan fydd y maniffest yn diweddaru.

---

## Datblygu Lleol a Fersiynau

Yn gofyn am **Node.js 20+**.

```bash
npm install
npm test              # Rhedeg pob prawf Vitest
npm run dev           # Gweinydd datblygu HTTPS lleol yn https://localhost:3443
npm run build:pages   # Adeiladu bwndel GitHub Pages statig + manifest.xml + version.json
```

### Cyhoeddi Fersiwn Newydd

1. Codwch y fersiwn yn `package.json`, ymrwymwch, a gwthiwch i `main` — mae GitHub Pages yn cyflwyno'n awtomatig.
2. Tagiwch a gwthiwch i adeiladu ac atodi `ExcelChordDiagrams-Setup-win.exe`, `ExcelChordDiagrams-Installer-macos.dmg`, `manifest.xml`, a `SHA256SUMS.txt` i **GitHub Releases**:

```bash
git tag v1.4.0
git push origin v1.4.0
```

---

## Trwydded

Cod: [Trwydded MIT](../../LICENSE).
Ffontiau PDF wedi'u mewnosod (`Liberation Sans`): [SIL Open Font License 1.1](../../assets/fonts/OFL.txt).
Samplau sain stiwdio: CC0 1.0 Public Domain a `jlearman.jRhodes3c` (CC BY 4.0) — gweler [assets/samples/LICENSES.md](../../assets/samples/LICENSES.md).
