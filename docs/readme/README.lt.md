# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **[English](README.en.md)** | **Lietuvių** | [Visos 85 kalbos](../../README.md)

„Microsoft Excel“ papildinys, paverčiantis akordų žymėjimą, sekas ir muzikinės formos ženklus **akordų diagramomis, įterptomis tiesiai į langelius** — su savarankiška **100 % vektorine kelių sričių PDF studija** (jokio rastravimo, jokių JPEG artefaktų, be serverio), integruotu **Garso skirtuku** tikroviškam atkūrimui ir eksportui į **WAV / MP3 / MIDI**, **85 sąsajos kalbomis** ir **automatiniu naujinimu**.

---

## Galimybės

- **Įterptos tiesiai į langelius**: diagramos pakeičia tekstą langeliuose (`LocalImage` / *Place in Cell*) su automatiniu OOXML atsarginiu mechanizmu.
- **Dvipusis Notacija ⇄ Diagrama**: pradinis tekstas, pasirinktos pozicijos, užraktai, instrumentas ir derinimas saugomi paveikslėlio `altText` atribute — bet kada grąžinkite tekstą, transponuokite diagramas tiesiogiai arba pakeiskite poziciją.
- **15 instrumentų + pasirinktiniai derinimai**: 6/7/8 stygų gitaros, gitarlelė, ukulėlė, mandolina, 4/5 stygų bandža, 4/5 stygų bosas, domra, balalaika ir 2 oktavų pianinas. Keiskite kiekvieną stygą atskirai arba paslinkite visą derinimą per ±½ tono.
- **Globalus perėjimų optimizavimas (Viterbi algoritmas)**: parenka sklandžiausią pirštuočių seką per visą pažymėtą sritį aktyvios sąsajos kalbos skaitymo kryptimi (LTR / RTL), įskaitant pradinį akordą.
- **Nykštys (`0`) ant 6-osios stygos**: pasirenkamas (pagal numatytuosius nustatymus įjungtas) nykščio uždėjimo per grifą ant 6-osios stygos būdas ergonomiškoms 6 stygų gitaros pozicijoms (pvz., `D/F#`: `6→0`, `5–4` atviros, `3→1`, `2→3`, `1→2`).
- **Griežtas bosinis garsas akordams su bosu (slash)**: akorduose `C/G`, `D/F#`, `Am/F#` bosinis garsas garantuotai yra žemiausias skambantis tonas.
- **Reprizos, voltos, Coda ir Segno**: ryškūs vektoriniai ženklai (`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.S. con rep.`, `D.C.`, `D.C. con rep.`, `Fine`). Eilutės su viršutiniais ženklais automatiškai padidinamos, o gretimi akordai gauna skaidrų viršutinį tarpą, kad visi akordų tinkleliai išliktų vienodo dydžio.
- **Garso atkūrimas ir eksportas (Garso skirtukas)**: atkuria pažymėtus Excel langelius (`1 langelis = 1 taktas`), laikantis visų kartojimų ir šuolių, su 10 integruotų `48 kHz` studijinių semplų bankų, gnaibomųjų instrumentų grojimo stiliais (*braukimas*, *pirštų technika*, *vienas smūgis*, *arpedžio*), pianino stiliais (*akordas*, *arpedžio*, *išskaidytas akordas* vieną kartą arba kartojant), konfigūruojamais metrais ir akordų trukmėmis, 3 diskretizavimo dažnio režimais bei eksportu neprisijungus į **WAV (`16-bit`/`24-bit`)**, **MP3** ir **MIDI**.
- **100 % vektorinė kelių sričių PDF studija**: tiesioginė peržiūra puslapis po puslapio, 0 % rastrinio/JPEG triukšmo, pridėkite **kelias Excel sritis** į tą patį ar atskirus lapus, **lygiuokite sritis vieną kitos atžvilgiu** arba pagal puslapio paraštes, visi ISO / US / ANSI / ARCH formatai, lapo dydis pagal pažymėtą sritį, pasirinktiniai ir kombinuoti formatai, 4 kraštų paraštės bei langelių kraštinės.
- **85 sąsajos kalbos**: automatiškai seka **Excel kalbą**, **OS kalbą** arba pasirenkama **rankiniu būdu** (nepalaikomoms kalboms automatiškai naudojama anglų kalba).
- **Automatinis naujinimas**: fone tikrina `version.json` ir įdiegia naujinimus vienu paspaudimu (arba nukreipia į naujausią diegimo programą pasikeitus manifestui).
- **Integruotas Atšaukimas**: 15 žingsnių istorija, atkurianti langelių turinį, eilučių aukštį ir stulpelių plotį.

---

## Diegimas

Atsisiųskite savo OS diegimo programą iš [**GitHub Releases**](https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest).
Nereikia Node.js, vietinio serverio ar administratoriaus teisių.

### Windows (darbalaukio Excel)

1. Atsisiųskite **`ExcelChordDiagrams-Setup-win.exe`**.
2. Paleiskite diegimo programą (jei „Windows SmartScreen“ įspėja apie nepasirašytą failą: *Daugiau informacijos → Vis tiek vykdyti*).
3. Iš naujo paleiskite „Microsoft Excel“.
4. Skirtuke **Pagrindinis** spustelėkite **Chord Diagrams** (arba *Įterpimas → Papildiniai → Kūrėjo papildiniai*).

**Pašalinimas**: *Windows nustatymai → Programos → Excel Chord Diagrams (Excel Add-in) → Pašalinti*.

### macOS (darbalaukio Excel)

1. Atsisiųskite **`ExcelChordDiagrams-Installer-macos.dmg`**.
2. Atidarykite `.dmg`, dešiniuoju pelės mygtuku spustelėkite **`Install Excel Chord Diagrams.app`** → **Atidaryti**.
3. Iš naujo paleiskite „Microsoft Excel“.
4. Atverkite **Įterpimas → Papildiniai → Mano papildiniai** (arba **Pagrindinis → Chord Diagrams**).

**Pašalinimas**: atidarykite `.dmg` ir paleiskite **`Uninstall Excel Chord Diagrams.app`** (arba pašalinkite `~/Library/Containers/com.microsoft.Excel/Data/Documents/wef/excel-chord-diagrams.xml`) bei iš naujo paleiskite Excel.

### Žiniatinklio Excel / Linux

1. Atsisiųskite **`manifest.xml`** iš naujausios laidos (arba tiesiogiai iš `https://mykola-lyutenko.github.io/excel-chord-diagrams/manifest.xml`).
2. Atverkite darbaknygę žiniatinklio Excel versijoje.
3. Eikite į **Pagrindinis → Papildiniai → Daugiau papildinių → Mano papildiniai → Įkelti mano papildinį** ir pasirinkite `manifest.xml`.

---

## Greita pradžia

1. Įveskite akordus arba jų sekas į Excel langelius (vieną akordą arba kelis taktus viename langelyje).
2. Atverkite **Chord Diagrams** užduočių sritį ir pasirinkite instrumentą bei derinimą.
3. Pažymėkite langelius arba visą schemą (įprastos antraštės, pvz., `INTRO` ar `VERSE`, ignoruojamos automatiškai) ir spustelėkite **Konvertuoti pažymėtą sritį į diagramas**.
4. Spustelėkite bet kurį akordo langelį, kad pakeistumėte poziciją **Langelio inspektoriuje**, transponuokite pažymėtą sritį (`-2`, `-1`, `+1`, `+2`) arba atverkite **Vektorinę PDF studiją**.
5. Perjunkite į skirtuką **Garso atkūrimas** (Audio), kad perklausytumėte pažymėtą sritį, pasirinktumėte braukimą, pirštų techniką ar pianino akompanimentą, sureguliuotumėte metrą ir akordų trukmes kiekviename langelyje bei eksportuotumėte į **WAV**, **MP3** arba **MIDI**.

---

## Notacijos sintaksė

### Akordai ir sekos

| Sintaksė | Reikšmė |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Pavienis akordas (numatytoji tarptautinė `B`/`Bb`; europietiška `H`/`B` Nustatymuose) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Akordas su bosu (bosinis garsas griežtai žemiausias) |
| `Am F C G` arba `\| Am \| F \| C \| G \|` | Seka viename langelyje (`\|` brėžia punktyrinę takto brūkšnį) |
| `N.C.` / `%` (arba `𝄎`) | Pauzė be akordo / ankstesnio takto kartojimas Garso skirtuke |

### Reprizos, voltos, Coda ir navigacija (tarptautinė notacija)

| Sintaksė | Vaizduojamas ženklas |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Pradžios / pabaigos / dvigubos kartojimo brūkšnys |
| `:\| x2` / `:\| ×3` / `:\| 4x` | Pabaigos repriza su kartojimų skaičiumi |
| `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `1. Am7` | Voltos skliaustas virš akordo (įskaitant kelių pabaigų ir įdėtąsias voltas) |
| `Segno` arba `𝄋` | Segno ženklas |
| `Coda` arba `𝄌` arba `⊕` | Coda ženklas su užrašu |
| `To Coda` / `al Coda` / `→ Coda` | Nuoroda pereiti į Coda |
| `D.S.`, `D.S. con rep.`, `D.S. al Coda`, `D.S. al Fine` | Grįžimas prie Segno (`con rep.` grįžus pakartoja vidines reprizas) |
| `D.C.`, `D.C. con rep.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | Grįžimas į pradžią (`con rep.` su kartojimais) ir pabaiga |

Ženklai veikia tiek **šalia akordų** (`Segno |: Cmaj9 C`, `[1.] Am7`, `G/B :| x2`, `G/B (To Coda)`), tiek **atskiruose langeliuose** (`Coda`, `D.S. al Coda`, `|:`).

### Dainos akordų lapo pavyzdys Excel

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

## Palaikomi instrumentai

| Kategorija | Instrumentai |
| --- | --- |
| **Gitaros** | 6 stygų gitara (Standard, Eb, D, Drop D, Double Drop D, Drop C, DADGAD, Open G/D/E), 7 stygų klasikinė (Open G), 7 stygų elektrinė, 8 stygų gitara, Gitarlelė |
| **Liaudies / mažieji** | Ukulėlė (High-G, Low-G, D derinimas, Baritonas), Mandolina / 4 stygų domra, 4 stygų tenorinė bandža / buzukis, 5 stygų bandža, 3 stygų domra, 3 stygų balalaika |
| **Bosas** | 4 stygų bosas, 5 stygų bosas |
| **Klavišiniai** | Pianinas / sintezatorius (slankiojanti ties `C/F` pririšta 2 oktavų klaviatūra, vienos rankos pozicijos iki 5 natų nonos ribose, tikri bosiniai apvertimai ir balsų vedimas) |

Derinkite atskiras stygas arba transponuokite visą derinimą per ±½ tono tiesiai užduočių srityje.

---

## Vektorinė PDF studija (kelių sričių)

Integruotas Excel PDF eksportas ir *Microsoft Print to PDF* iš naujo suglaudina langelių vaizdus į nuostolingą JPEG formatą, sukuriant matomus artefaktus aplink linijas.
**Vektorinė PDF studija** kuria **100 % vektorinius PDF** tiesiai iš SVG primityvų ir įterptų TrueType šriftų (jokių rastrinių vaizdų, jokio JPEG):

- **Kelios sritys viename ar keliuose lapuose**:
  - **+ Pridėti pažymėtą sritį** ir **+ Pridėti lapą** paima papildomas sritis tiesiai iš Excel į dabartinį arba naują PDF puslapį.
  - Kiekviena sritis turi nepriklausomą lygiavimą, mastelį, kraštines, temą ir tikslinį puslapį.
- **Santykinis sričių lygiavimas**:
  - Kai puslapyje yra 2+ sritys, pririškite bet kurią sritį prie kitos: **po**, **virš**, **dešiniau nuo**, **kairiau nuo** arba **persidengimas / ašies lygiavimas**.
  - Skersinės ašies lygiavimas: **pradžia**, **centras**, **pabaiga** arba **priderinti prie atskaitos dydžio**.
  - Reguliuojamas tarpas, tikslus `X / Y` poslinkis ir greiti veiksmai: **Sudėti vertikaliai**, **Šalia vienas kito**, **Paskirstyti vert. / horiz.**
- **Popieriaus formatai**:
  - **Pagal pažymėtą sritį** (automatiškai apima visas puslapio sritis + paraštes)
  - **Visi ISO standartai**: `A0–A10`, `B0–B10`, `C0–C10`, `RA0–RA4`, `SRA0–SRA4`
  - **US standartai**: `US Letter`, `Legal`, `Tabloid/Ledger`, `Half Letter`, `Junior Legal`, `Executive`, `Government Letter`, `Folio`, `ANSI A–E`, `ARCH A–E / E1`
  - **Pasirinktiniai ir kombinuoti formatai**: `mm / cm / in / pt`, iškloti lapai (`A4×3`), sujungti lapai (`A4 + A5`), mišrios ašys ir atskirų puslapių nustatymai
- **Paraštės, kraštinės ir lygiavimas**: 4 kraštų paraštės, `3×3` lapo lygiavimas kiekvienam blokui, kraštinės (be / subtilios tinklelio linijos / Excel kraštinės / abidvi).

---

## Garso atkūrimas ir eksportas (Garso skirtukas)

Specialus **Garso** (Audio) skirtukas atkuria pažymėtus Excel langelius (tiek konvertuotas diagramas naudojant tikslias jų išsaugotas pozicijas bei derinimą, tiek paprastą akordų tekstą) ir eksportuoja garso failus visiškai neprisijungus be jokio serverio:

- **1 langelis = 1 taktas, kiekvieno langelio stilius ir muzikinės formos išskleidimas**:
  - **Tempas ir metras** bei **Grojimo stilius** veikia kaip „Excel“ langelių formatavimas: jie taikomi visai pažymėtai sričiai, vienam langeliui arba bet kuriam taktų poaibiui („Excel“ programoje arba laiko juostoje spustelint, su `Shift`, `Ctrl` arba spustelint sekcijos antraštę), o kiekvienas langelis išsaugo savo BPM, metrą, akordų trukmės padalijimą (`3 + 1` ir pan.) ir grojimo stilių.
  - Automatiškai išskleidžia kartojimus (`|: ... :|`, `xN`), kelių pabaigų ir įdėtąsias voltas (`[1-2.]`, `[1.]`, `[2.] :|`, `[3.]`), `Segno`, `Coda`, `To Coda`, `D.S.` / `D.S. con rep.`, `D.C.` / `D.C. con rep.`, `Fine`, pauzes (`N.C.`) ir takto kartojimo ženklus (`%`).
  - Palaiko konfigūruojamus metrus (`4/4`, `3/4`, `2/4`, `6/8`, `12/8`, `5/4`, `7/8`, pasirinktinį), tempą (`BPM`), metronomą ir tiesioginį einamojo takto paryškinimą.
- **Gnaibomųjų instrumentų grojimo stiliai**:
  - **Braukimas** — integruoti šablonai ir žingsnių tinklelio rengyklė (`↓`, `↓s`, `↑`, `✕`, `B`, slopinimas).
  - **Pirštų technika (Fingerpicking)** — stygų vaidmenų matricos rengyklė (`1`, `2`, `3`, `B2`, `B`).
  - **Smūgis** arba **Arpedžio** — skamba vieną kartą akordo pradžioje **arba kartojasi pasirinkta ritmine trukme** (`1/1`, `1/2.`, `1/2`, `1/4.`, `1/4`, `1/8.`, `1/8`, `1/8T`, `1/16`), su reguliuojama kryptimi ir išskleidimo laiku.
- **Pianino grojimo stiliai**:
  - **Blokinis akordas**, **Arpedžio** arba **Išskaidytas akordas** (balsų matricos rengyklė).
  - Kiekvienas režimas skamba arba **vieną kartą akordo pradžioje**, arba **kartojasi pasirinkta ritmine trukme** (pilnosios, pusinės, ketvirtinės, aštuntinės, su tašku ir triolių trukmės).
- **48 kHz studijiniai semplai ir konfigūruojamas diskretizavimo dažnis**:
  - 10 integruotų `48 kHz` studijinių semplų bankų (akustinės gitaros metalinėmis ir nailoninėmis stygomis, elektrinė gitara, ukulėlė, bosas, koncertinis fortepijonas, elektrinis pianinas, arfa / gnaibomieji) + nulinės delsos atsarginis sintezatorius.
  - **3 tiesioginio diskretizavimo dažnio režimai**: **Automatinis** (`48 kHz` su automatiniu perėjimu prie OS tvarkyklės sistemos dažnio), **Sistemos** ir **Rankinis** (su saugiu grįžimu prie sistemos dažnio, jei OS garso tvarkyklė atmeta pasirinktą dažnį).
- **Garso failų eksportas neprisijungus**:
  - Eksportavimas vienu paspaudimu į **WAV** (`16-bit` / `24-bit PCM` su pasirenkamu diskretizavimo dažniu), **MP3** (`128 / 192 / 256 / 320 kbps`) ir **MIDI** (`.mid`).

---

## Sąsajos kalba ir automatinis naujinimas

- **Kalbos šaltinis** (*Nustatymai → Sąsajos kalba*):
  - **Pagal Excel kalbą** (numatyta), **Pagal sistemos kalbą** arba **Rankiniu būdu** (85 kalbos).
  - Nepalaikomos Excel/OS kalbos automatiškai keičiamos į **anglų**.
  - Kai kaip Excel/OS kalba aptinkama rusų kalba, užklausa siūlo **ukrainiečių**, **anglų** arba **naudotojo šalies kalbą** (jei palaikoma).
- **Automatinis naujinimas** (*Nustatymai → Automatinis naujinimas*):
  - Paleidžiant automatiškai tikrina `version.json`.
  - Sklandžiai pritaiko žiniatinklio naujinimus (arba per **Atnaujinti dabar**); atsinaujinus manifestui, nukreipia tiesiai į naujausią diegimo programą.

---

## Vietinis kūrimas ir laidos

Reikalinga **Node.js 20+**.

```bash
npm install
npm test              # Paleisti visus Vitest testus
npm run dev           # Vietinis HTTPS kūrimo serveris adresu https://localhost:3443
npm run build:pages   # Sukurti statinį GitHub Pages paketą + manifest.xml + version.json
```

### Naujos laidos publikavimas

1. Padidinkite versiją faile `package.json`, atlikite commit ir nusiųskite į `main` — „GitHub Pages“ įdiegiama automatiškai.
2. Pažymėkite žyma (tag) ir nusiųskite, kad būtų sukurti ir prie **GitHub Releases** pridėti `ExcelChordDiagrams-Setup-win.exe`, `ExcelChordDiagrams-Installer-macos.dmg`, `manifest.xml` ir `SHA256SUMS.txt`:

```bash
git tag v1.4.0
git push origin v1.4.0
```

---

## Licencija

Kodas: [MIT License](../../LICENSE).
Įterptieji PDF šriftai (`Liberation Sans`): [SIL Open Font License 1.1](../../assets/fonts/OFL.txt).
Studijiniai garso semplai: CC0 1.0 Public Domain ir `jlearman.jRhodes3c` (CC BY 4.0) — žr. [assets/samples/LICENSES.md](../../assets/samples/LICENSES.md).
