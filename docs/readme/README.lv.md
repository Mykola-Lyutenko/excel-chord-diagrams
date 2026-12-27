# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **[English](README.en.md)** | **Latviešu** | [Visas 85 valodas](../../README.md)

Microsoft Excel pievienojumprogramma, kas pārvērš akordu pierakstus, secības un muzikālās formas zīmes **akordu diagrammās, kas iegultas tieši šūnās** — ar neatkarīgu **100% vektoru vairāku diapazonu PDF studiju** (bez rastrēšanas, bez JPEG artefaktiem, bez servera), iebūvētu **Audio cilni** reālistiskai atskaņošanai un eksportam uz **WAV / MP3 / MIDI**, **85 saskarnes valodām** un **automātisko atjaunināšanu**.

---

## Funkcijas

- **Iegultas tieši šūnās**: diagrammas aizvieto tekstu pašās šūnās (`LocalImage` / *Place in Cell*) ar automātisku OOXML rezerves režīmu.
- **Divvirzienu Pieraksts ⇄ Diagramma**: sākotnējais teksts, atlasītās pozīcijas, bloķējumi, instruments un skaņojums tiek saglabāti attēla `altText` laukā — jebkurā brīdī atgrieziet tekstu, transponējiet diagrammas tieši vai mainiet pozīcijas.
- **15 instrumenti + pielāgoti skaņojumi**: 6/7/8 stīgu ģitāras, gitalele, ukulele, mandolīna, 4/5 stīgu bandžo, 4/5 stīgu bass, domra, balalaika un 2 oktāvu klavieres. Pielāgojiet jebkuru stīgu atsevišķi vai pārbīdiet visu skaņojumu par ±½ toni.
- **Globālā pāreju optimizācija (Viterbi algoritms)**: izvēlas plūstošāko aplikatūru secību visā atlasītajā diapazonā aktīvās saskarnes valodas lasīšanas virzienā (LTR / RTL), ieskaitot pirmo akordu.
- **Īkšķis (`0`) uz 6. stīgas**: izvēles (pēc noklusējuma ieslēgts) īkšķa satvēriens pār grifu uz 6. stīgas ergonomiskām 6 stīgu ģitāras pozīcijām (piem., `D/F#`: `6→0`, `5–4` vaļējas, `3→1`, `2→3`, `1→2`).
- **Stingrs basa tonis slīpsvītras (slash) akordiem**: akordos `C/G`, `D/F#`, `Am/F#` basa tonis garantēti ir viszemākā skanošā skaņa.
- **Reprizes, voltas, Coda un Segno**: asas vektoru zīmes (`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.S. con rep.`, `D.C.`, `D.C. con rep.`, `Fine`). Rindas ar augšējām zīmēm automātiski palielinās, un blakus esošie akordi saņem caurspīdīgu augšējo atkāpi, lai visi akordu režģi saglabātu vienādu izmēru.
- **Audio atskaņošana un eksports (Audio cilne)**: atskaņo atlasītās Excel šūnas (`1 šūna = 1 takts`), ievērojot visus atkārtojumus un lēcienus, ar 10 iebūvētām `48 kHz` studijas semplu bankām, strinkšķināmo instrumentu spēles stiliem (*akordu sišana*, *pirkstu tehnika*, *viens sitiens*, *arpedžio*), klavieru stiliem (*akords*, *arpedžio*, *dalīts akords* vienreiz vai atkārtoti), konfigurējamiem taktsmēriem un akordu ilgumiem, 3 diskretizācijas frekvences režīmiem un eksportu bezsaistē uz **WAV (`16-bit`/`24-bit`)**, **MP3** un **MIDI**.
- **100% vektoru vairāku diapazonu PDF studija**: tiešraides priekšskatījums lapu pa lapai, 0% rastra/JPEG trokšņa, pievienojiet **vairākus Excel diapazonus** vienā vai atsevišķās lapās, **līdziniet diapazonus vienu attiecībā pret otru** vai pret lapas piemalēm, visi ISO / US / ANSI / ARCH formāti, lapas izmērs pēc atlases, pielāgoti un kombinēti formāti, 4 malu piemales un šūnu apmales.
- **85 saskarnes valodas**: automātiski seko **Excel valodai**, **OS valodai** vai **manuālai** izvēlei (neatbalstītām valodām automātiski tiek izmantota angļu valoda).
- **Automātiskā atjaunināšana**: fonā pārbauda `version.json` un lieto atjauninājumus ar vienu klikšķi (vai norāda saiti uz jaunāko instalētāju, kad mainās manifests).
- **Iebūvēta atsaukšana**: 15 soļu vēsture, kas atjauno šūnu saturu, rindu augstumus un kolonnu platumus.

---

## Instalēšana

Lejupielādējiet savas OS instalētāju no [**GitHub Releases**](https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest).
Nav nepieciešams Node.js, vietējais serveris vai administratora tiesības.

### Windows (darbvirsmas Excel)

1. Lejupielādējiet **`ExcelChordDiagrams-Setup-win.exe`**.
2. Palaidiet instalētāju (ja Windows SmartScreen brīdina par neparakstītu failu: *Papildinformācija → Palaist tik un tā*).
3. Restartējiet Microsoft Excel.
4. Cilnē **Sākums** noklikšķiniet uz **Chord Diagrams** (vai *Ievietošana → Pievienojumprogrammas → Izstrādātāju pievienojumprogrammas*).

**Atinstalēšana**: *Windows iestatījumi → Programmas → Excel Chord Diagrams (Excel Add-in) → Atinstalēt*.

### macOS (darbvirsmas Excel)

1. Lejupielādējiet **`ExcelChordDiagrams-Installer-macos.dmg`**.
2. Atveriet `.dmg`, ar peles labo pogu noklikšķiniet uz **`Install Excel Chord Diagrams.app`** → **Atvērt**.
3. Restartējiet Microsoft Excel.
4. Atveriet **Ievietošana → Pievienojumprogrammas → Manas pievienojumprogrammas** (vai **Sākums → Chord Diagrams**).

**Atinstalēšana**: atveriet `.dmg` un palaidiet **`Uninstall Excel Chord Diagrams.app`** (vai dzēsiet `~/Library/Containers/com.microsoft.Excel/Data/Documents/wef/excel-chord-diagrams.xml`) un restartējiet Excel.

### Excel tīmeklim / Linux

1. Lejupielādējiet **`manifest.xml`** no jaunākā laidiena (vai tieši no `https://mykola-lyutenko.github.io/excel-chord-diagrams/manifest.xml`).
2. Atveriet darbgrāmatu Excel tīmekļa versijā.
3. Dodieties uz **Sākums → Pievienojumprogrammas → Citas pievienojumprogrammas → Manas pievienojumprogrammas → Augšupielādēt manu pievienojumprogrammu** un atlasiet `manifest.xml`.

---

## Ātrais sākums

1. Ierakstiet akordus vai akordu secības Excel šūnās (vienu akordu vai vairākas taktis vienā šūnā).
2. Atveriet **Chord Diagrams** uzdevumu rūti un izvēlieties instrumentu un skaņojumu.
3. Atlasiet šūnas vai visu dziesmas shēmu (parasti virsraksti, piemēram, `INTRO` vai `VERSE`, tiek automātiski ignorēti) un noklikšķiniet uz **Pārvērst atlasi diagrammās**.
4. Noklikšķiniet uz jebkuras akorda šūnas, lai mainītu pozīcijas **Šūnas inspektorā**, transponējiet atlasi (`-2`, `-1`, `+1`, `+2`) vai atveriet **Vektoru PDF studiju**.
5. Pārslēdzieties uz cilni **Audio**, lai noklausītos atlasīto diapazonu, izvēlētos akordu sišanu, pirkstu tehniku vai klavieru pavadījumu, pielāgotu taktsmēru un katras šūnas akordu ilgumu un eksportētu uz **WAV**, **MP3** vai **MIDI**.

---

## Notācijas sintakse

### Akordi un secības

| Sintakse | Nozīme |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Atsevišķs akords (pēc noklusējuma starptautiskā `B`/`Bb`; Eiropas `H`/`B` Iestatījumos) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Slīpsvītras akords (basa tonis stingri zemākais) |
| `Am F C G` vai `\| Am \| F \| C \| G \|` | Secība vienā šūnā (`\|` zīmē pārtrauktu takts svītru) |
| `N.C.` / `%` (vai `𝄎`) | Pauze bez akorda / iepriekšējās takts atkārtojums Audio cilnē |

### Reprizes, voltas, Coda un navigācija (starptautiskā notācija)

| Sintakse | Attēlotā zīme |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Sākuma / beigu / dubultā atkārtojuma takts svītra |
| `:\| x2` / `:\| ×3` / `:\| 4x` | Beigu reprize ar atkārtojumu skaitu |
| `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `1. Am7` | Voltas skava virs akorda (ieskaitot vairāku nobeigumu un ligzdotās voltas) |
| `Segno` vai `𝄋` | Segno zīme |
| `Coda` vai `𝄌` vai `⊕` | Coda zīme ar uzrakstu |
| `To Coda` / `al Coda` / `→ Coda` | Norāde pāriet uz Coda |
| `D.S.`, `D.S. con rep.`, `D.S. al Coda`, `D.S. al Fine` | Atgriešanās pie Segno (`con rep.` atgriežoties atkārto iekšējās reprizes) |
| `D.C.`, `D.C. con rep.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | Atgriešanās sākumā (`con rep.` ar atkārtojumiem) un beigas |

Zīmes darbojas gan **līdzās akordiem** (`Segno |: Cmaj9 C`, `[1.] Am7`, `G/B :| x2`, `G/B (To Coda)`), gan **atsevišķās šūnās** (`Coda`, `D.S. al Coda`, `|:`).

### Dziesmas akordu lapas piemērs Excel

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

## Atbalstītie instrumenti

| Kategorija | Instrumenti |
| --- | --- |
| **Ģitāras** | 6 stīgu ģitāra (Standard, Eb, D, Drop D, Double Drop D, Drop C, DADGAD, Open G/D/E), 7 stīgu klasiskā (Open G), 7 stīgu elektriskā, 8 stīgu ģitāra, Gitalele |
| **Tautas / mažie** | Ukulele (High-G, Low-G, D skaņojums, Baritons), Mandolīna / 4 stīgu domra, 4 stīgu tenora bandžo / buzuki, 5 stīgu bandžo, 3 stīgu domra, 3 stīgu balalaika |
| **Bass** | 4 stīgu bass, 5 stīgu bass |
| **Taustiņinstrumenti** | Klavieres / sintezators (peldoša pie `C/F` piesaistīta 2 oktāvu klaviatūra, vienas rokas pozīcijas līdz 5 notīm nonas diapazonā, īsti basa apvērsumi un balss virzība) |

Noskaņojiet atsevišķas stīgas vai transponējiet visu skaņojumu par ±½ toni tieši uzdevumu rūtī.

---

## Vektoru PDF studija (vairāku diapazonu)

Excel iebūvētais PDF eksports un *Microsoft Print to PDF* atkārtoti saspiež šūnu attēlus zudumradošā JPEG formātā, radot redzamus artefaktus ap līnijām.
**Vektoru PDF studija** ģenerē **100% vektoru PDF** tieši no SVG primitīviem un iegultiem TrueType fontiem (nulle rastra attēlu, nulle JPEG):

- **Vairāki diapazoni vienā vai vairākās lapās**:
  - **+ Pievienot atlasi** un **+ Pievienot lapu** tver papildu diapazonus tieši no Excel pašreizējā vai jaunā PDF lapā.
  - Katram diapazonam ir neatkarīga līdzināšana, mērogs, apmales, motīvs un mērķa lapa.
- **Relatīvā līdzināšana starp diapazoniem**:
  - Ja lapā ir 2+ diapazoni, piesaistiet jebkuru diapazonu citam: **zem**, **virs**, **pa labi no**, **pa kreisi no** vai **pārklāšanās / ass līdzināšana**.
  - Šķērsass līdzināšana: **sākums**, **centrs**, **beigas** vai **pielāgot enkura izmēram**.
  - Regulējama atstarpe, precīza `X / Y` nobīde un ātrās darbības: **Kārtot vertikāli**, **Blakus**, **Izkārtot vert. / horiz.**
- **Papīra formāti**:
  - **Pielāgot atlasei** (automātiski aptver visus lapas diapazonus + piemales)
  - **Visi ISO standarti**: `A0–A10`, `B0–B10`, `C0–C10`, `RA0–RA4`, `SRA0–SRA4`
  - **US standarti**: `US Letter`, `Legal`, `Tabloid/Ledger`, `Half Letter`, `Junior Legal`, `Executive`, `Government Letter`, `Folio`, `ANSI A–E`, `ARCH A–E / E1`
  - **Pielāgoti un kombinēti formāti**: `mm / cm / in / pt`, savietotas loksnes (`A4×3`), savienotas loksnes (`A4 + A5`), jauktas asis un atsevišķu lapu pārrakstīšana
- **Piemales, apmales un līdzināšana**: 4 malu piemales, `3×3` lapas līdzināšana katram blokam, apmales (bez / smalkas režģlīnijas / Excel apmales / abas).

---

## Audio atskaņošana un eksports (Audio cilne)

Atsevišķā **Audio** cilne atskaņo atlasītās Excel šūnas (gan pārveidotās diagrammas, izmantojot to precīzās saglabātās pozīcijas un skaņojumu, gan parastu akordu tekstu) un eksportē audio failus pilnīgi bezsaistē bez servera:

- **1 šūna = 1 takts, katras šūnas noformējums un muzikālās formas atritināšana**:
  - **Temps un taktsmērs** un **Spēles stils** darbojas kā Excel šūnu formatēšana: tie tiek piemēroti visai atlasei, vienai šūnai vai jebkurai taktu apakškopai (programmā Excel vai laika skalā, noklikšķinot, turot `Shift`, `Ctrl` vai noklikšķinot uz sadaļas virsraksta), un katra šūna saglabā savu BPM, taktsmēru, akordu ilguma sadalījumu (`3 + 1` u. c.) un spēles stilu.
  - Automātiski atritina atkārtojumus (`|: ... :|`, `xN`), vairāku nobeigumu un ligzdotās voltas (`[1-2.]`, `[1.]`, `[2.] :|`, `[3.]`), `Segno`, `Coda`, `To Coda`, `D.S.` / `D.S. con rep.`, `D.C.` / `D.C. con rep.`, `Fine`, pauzes (`N.C.`) un takts atkārtošanas zīmes (`%`).
  - Atbalsta konfigurējamus taktsmērus (`4/4`, `3/4`, `2/4`, `6/8`, `12/8`, `5/4`, `7/8`, pielāgotu), tempu (`BPM`), metronomu un pašreizējās takts izcelšanu tiešraidē.
- **Strinkšķināmo instrumentu spēles stili**:
  - **Akordu sišana (Strum)** — iebūvēti sagatavojumi un soļu režģa redaktors (`↓`, `↓s`, `↑`, `✕`, `B`, apslāpēšana).
  - **Pirkstu tehnika (Fingerpicking)** — stīgu lomu matricas redaktors (`1`, `2`, `3`, `B2`, `B`).
  - **Sitiens** vai **Arpedžio** — skan vienreiz akorda sākumā **vai atkārtojas izvēlētajā ritmiskajā ilgumā** (`1/1`, `1/2.`, `1/2`, `1/4.`, `1/4`, `1/8.`, `1/8`, `1/8T`, `1/16`) ar pielāgojamu virzienu un pārvilkšanas laiku.
- **Klavieru spēles stili**:
  - **Bloka akords**, **Arpedžio** vai **Dalīts akords** (balsu matricas redaktors).
  - Katrs režīms skan vai nu **vienreiz katra akorda sākumā**, vai **atkārtojas izvēlētajā ritmiskajā ilgumā** (vesela, pusnots, ceturtdaļnots, astotdaļnots, punktētie un triolu ilgumi).
- **48 kHz studijas sempli un konfigurējama diskretizācijas frekvence**:
  - 10 iebūvētas `48 kHz` studijas semplu bankas (tērauda un neilona stīgu akustiskās ģitāras, elektriskā ģitāra, ukulele, bass, koncertflīģelis, elektriskās klavieres, arfa / strinkšķināmie) + nulles aiztures rezerves sintezators.
  - **3 tiešraides diskretizācijas frekvences režīmi**: **Automātisks** (`48 kHz` ar automātisku pāreju uz OS draivera sistēmas frekvenci), **Sistēmas** un **Manuāls** (ar drošu atgriešanos pie sistēmas frekvences, ja OS audio draiveris noraida pieprasīto frekvenci).
- **Audio failu eksports bezsaistē**:
  - Eksports ar vienu klikšķi uz **WAV** (`16-bit` / `24-bit PCM` ar izvēlamu diskretizācijas frekvenci), **MP3** (`128 / 192 / 256 / 320 kbps`) un **MIDI** (`.mid`).

---

## Saskarnes valoda un automātiskā atjaunināšana

- **Valodas avots** (*Iestatījumi → Saskarnes valoda*):
  - **Sekot Excel valodai** (pēc noklusējuma), **Sekot sistēmas valodai** vai **Manuāli** (85 valodas).
  - Neatbalstītās Excel/OS valodas automātiski pāriet uz **angļu valodu**.
  - Ja kā Excel/OS valoda tiek noteikta krievu valoda, logs piedāvā **ukraiņu**, **angļu** vai **lietotāja valsts valodu** (ja tā tiek atbalstīta).
- **Automātiskā atjaunināšana** (*Iestatījumi → Automātiskā atjaunināšana*):
  - Startējot automātiski pārbauda `version.json`.
  - Nemanāmi lieto tīmekļa atjauninājumus (vai izmantojot **Atjaunināt tagad**); ja manifests mainās, sniedz tiešu saiti uz jaunāko instalētāju.

---

## Vietējā izstrāde un laidieni

Nepieciešams **Node.js 20+**.

```bash
npm install
npm test              # Palaist visus Vitest testus
npm run dev           # Vietējais HTTPS izstrādes serveris adresē https://localhost:3443
npm run build:pages   # Izveidot statisko GitHub Pages pakotni + manifest.xml + version.json
```

### Jauna laidiena publicēšana

1. Palieliniet versiju failā `package.json`, izveidojiet commit un nosūtiet uz `main` — GitHub Pages tiek izvietots automātiski.
2. Izveidojiet tagu un nosūtiet to, lai uzbūvētu un pievienotu `ExcelChordDiagrams-Setup-win.exe`, `ExcelChordDiagrams-Installer-macos.dmg`, `manifest.xml` un `SHA256SUMS.txt` vietnē **GitHub Releases**:

```bash
git tag v1.4.0
git push origin v1.4.0
```

---

## Licence

Kods: [MIT License](../../LICENSE).
Iegultie PDF fonti (`Liberation Sans`): [SIL Open Font License 1.1](../../assets/fonts/OFL.txt).
Studijas audio sempli: CC0 1.0 Public Domain un `jlearman.jRhodes3c` (CC BY 4.0) — skatīt [assets/samples/LICENSES.md](../../assets/samples/LICENSES.md).
