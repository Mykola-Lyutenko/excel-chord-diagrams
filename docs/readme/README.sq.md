# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **[English](README.en.md)** | **Shqip** | [Të gjitha 85 gjuhët](../../README.md)

Një shtojcë për Microsoft Excel që konverton notacionin e akordeve, progresionet dhe shenjat e formës muzikore në **diagrame akordesh të ngulitura drejtpërdrejt brenda qelizave** — me një **Studio PDF Vektoriale 100% me shumë diapazone** të pavarur (pa rasterizim, pa artefakte JPEG, pa server), një skedë të integruar **Audio** për luajtje realiste dhe eksportim në **WAV / MP3 / MIDI**, **85 gjuhë ndërfaqeje** dhe **përditësim automatik**.

---

## Veçoritë

- **Të ngulitura drejtpërdrejt në qeliza**: diagramet zëvendësojnë tekstin brenda qelizave (`LocalImage` / *Place in Cell*) me mekanizëm automatik rezervë OOXML.
- **Dydrejtimësh Notacion ⇄ Diagram**: teksti origjinal, pozicionet e zgjedhura, kyçjet, instrumenti dhe akordimi ruhen në atributin `altText` të imazhit — kthehuni në tekst, transpozoni diagramet drejtpërdrejt ose ndryshoni pozicionet kurdoherë.
- **15 instrumente + akordime të personalizuara**: kitara me 6/7/8 tela, guitalele, ukulele, mandolinë, banxho me 4/5 tela, bas me 4/5 tela, domra, balalajkë dhe piano me 2 oktava. Ndryshoni çdo tel veçmas ose zhvendosni gjithë akordimin me ±½ ton.
- **Optimizim global i kalimeve (algoritmi Viterbi)**: zgjedh sekuencën më të rrjedhshme të gishtërimit përgjatë gjithë diapazonit të zgjedhur në rendin e leximit të gjuhës aktive të ndërfaqes (LTR / RTL), duke përfshirë akordin hapës.
- **Gishti i madh (`0`) në telin e 6-të**: kapje opsionale (e aktivizuar si parazgjedhje) me gishtin e madh mbi qafë në telin e 6-të për pozicione ergonomike në kitarën me 6 tela (p.sh. `D/F#`: `6→0`, `5–4` të hapura, `3→1`, `2→3`, `1→2`).
- **Notë basi strikte për akordet me pjerrëse (slash)**: te `C/G`, `D/F#`, `Am/F#`, nota e basit garantohet të jetë tingulli më i ulët.
- **Përsëritje, volta, Coda dhe Segno**: shenja vektoriale të mprehta (`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.S. con rep.`, `D.C.`, `D.C. con rep.`, `Fine`). Rreshtat me shenja sipër zgjerohen automatikisht dhe akordet fqinje marrin hapësirë transparente sipër, në mënyrë që të gjitha rrjetat e akordeve të ruajnë të njëjtën madhësi.
- **Luajtja dhe eksportimi i audios (skeda Audio)**: luan qelizat e zgjedhura të Excel (`1 qelizë = 1 masë`) duke respektuar të gjitha përsëritjet dhe kërcimet, me 10 banka të integruara mostrash studioje 48 kHz, stile luajtjeje për instrumentet me tela (*strum*, *fingerpicking*, *goditje e vetme*, *arpeggio*), stile pianoje (*akord*, *arpeggio*, *akord i thyer* një herë ose me përsëritje), masa kohore dhe kohëzgjatje akordesh të konfigurueshme, 3 modalitete të frekuencës së mostrimit dhe eksportim offline në **WAV (16/24-bit)**, **MP3** dhe **MIDI**.
- **Studio PDF Vektoriale 100% me shumë diapazone**: pamje paraprake faqe pas faqeje drejtpërdrejt, 0% zhurmë rasteri/JPEG, shtoni **shumë diapazone Excel** në të njëjtën fletë ose në fletë të ndara, **rreshtoni diapazonet në raport me njëri-tjetrin** ose me margjinat e faqes, të gjitha formatet ISO / US / ANSI / ARCH, madhësi flete sipas përzgjedhjes, formate të personalizuara e të kombinuara, margjina në 4 anë dhe kufij qelizash.
- **85 gjuhë ndërfaqeje**: ndjek automatikisht **gjuhën e Excel**, **gjuhën e sistemit operativ** ose zgjidhet **manualisht** (kalim automatik në anglisht për gjuhët e pambështetura).
- **Përditësim automatik**: kontrollon `version.json` në sfond dhe aplikon përditësimet me një klikim (ose lidh me instaluesin më të fundit kur ndryshon manifesti).
- **Zhbërje e integruar**: histori me 15 hapa që rikthen përmbajtjen e qelizave, lartësitë e rreshtave dhe gjerësitë e kolonave.

---

## Instalimi

Shkarkoni instaluesin për sistemin tuaj operativ nga [**GitHub Releases**](https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest).
Nuk kërkohet Node.js, server lokal apo të drejta administratori.

### Windows (Excel për desktop)

1. Shkarkoni **`ExcelChordDiagrams-Setup-win.exe`**.
2. Ekzekutoni instaluesin (nëse Windows SmartScreen paralajmëron për një skedar të panënshkruar: *Më shumë informacion → Ekzekuto gjithsesi*).
3. Rinisni Microsoft Excel.
4. Klikoni **Chord Diagrams** në skedën **Home** (ose *Insert → Add-ins → Developer Add-ins*).

**Çinstalimi**: *Windows Settings → Apps → Excel Chord Diagrams (Excel Add-in) → Uninstall*.

### macOS (Excel për desktop)

1. Shkarkoni **`ExcelChordDiagrams-Installer-macos.dmg`**.
2. Hapni `.dmg`, klikoni me të djathtën mbi **`Install Excel Chord Diagrams.app`** → **Open**.
3. Rinisni Microsoft Excel.
4. Hapni **Insert → Add-ins → My Add-ins** (ose **Home → Chord Diagrams**).

**Çinstalimi**: hapni `.dmg` dhe ekzekutoni **`Uninstall Excel Chord Diagrams.app`** (ose fshini `~/Library/Containers/com.microsoft.Excel/Data/Documents/wef/excel-chord-diagrams.xml`) dhe rinisni Excel.

### Excel për ueb / Linux

1. Shkarkoni **`manifest.xml`** nga versioni më i fundit (ose drejtpërdrejt nga `https://mykola-lyutenko.github.io/excel-chord-diagrams/manifest.xml`).
2. Hapni një libër pune në Excel në ueb.
3. Shkoni te **Home → Add-ins → More Add-ins → My Add-ins → Upload My Add-in** dhe zgjidhni `manifest.xml`.

---

## Fillimi i shpejtë

1. Shkruani akorde ose progresione në qelizat e Excel (një akord i vetëm ose disa masa në një qelizë).
2. Hapni panelin **Chord Diagrams** dhe zgjidhni instrumentin dhe akordimin.
3. Zgjidhni qelizat ose gjithë tabelën (titujt e thjeshtë si `INTRO` ose `VERSE` injorohen automatikisht) dhe klikoni **Konverto përzgjedhjen në diagrame**.
4. Klikoni çdo qelizë akordi për të ndërruar pozicionet në **Inspektorin e qelizës**, transpozoni përzgjedhjen (`-2`, `-1`, `+1`, `+2`) ose hapni **Studion PDF Vektoriale**.
5. Kaloni te skeda **Audio** për të dëgjuar diapazonin e zgjedhur, zgjidhni shoqërimin me strum, fingerpicking ose piano, rregulloni masën kohore dhe kohëzgjatjet e akordeve për qelizë, dhe eksportoni në **WAV**, **MP3** ose **MIDI**.

---

## Sintaksa e notacionit

### Akordet dhe progresionet

| Sintaksa | Kuptimi |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Akord i vetmuar (ndërkombëtar `B`/`Bb` si parazgjedhje; evropian `H`/`B` në Cilësime) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Akord me pjerrëse (nota e basit rreptësisht më e ulëta) |
| `Am F C G` ose `\| Am \| F \| C \| G \|` | Progresion në një qelizë (`\|` vizaton vijë mase të ndërprerë) |
| `N.C.` / `%` (ose `𝄎`) | Pushim pa akord / përsëritje e masës së mëparshme në skedën Audio |

### Përsëritjet, voltat, Coda dhe navigimi (notacioni ndërkombëtar)

| Sintaksa | Shenja e paraqitur |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Vijë përsëritjeje fillimi / fundi / e dyfishtë |
| `:\| x2` / `:\| ×3` / `:\| 4x` | Përsëritje fundore me numrin e përsëritjeve |
| `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `1. Am7` | Kllapë volte mbi akord (duke përfshirë funde të shumta dhe volta të ndërthurura) |
| `Segno` ose `𝄋` | Shenja Segno |
| `Coda` ose `𝄌` ose `⊕` | Shenja Coda me etiketë |
| `To Coda` / `al Coda` / `→ Coda` | Udhëzim për kërcim te Coda |
| `D.S.`, `D.S. con rep.`, `D.S. al Coda`, `D.S. al Fine` | Kthim te Segno (`con rep.` riluhet përsëritjet e brendshme gjatë kthimit) |
| `D.C.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | Kthim në fillim (`con rep.` me përsëritje) dhe përfundim |

Shenjat funksionojnë si **përkrah akordeve** (`Segno |: Cmaj9 C`, `[1.] Am7`, `G/B :| x2`, `G/B (To Coda)`) ashtu edhe në **qeliza më vete** (`Coda`, `D.S. al Coda`, `|:`).

### Shembull i një flete kënge në Excel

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

## Instrumentet e mbështetura

| Kategoria | Instrumentet |
| --- | --- |
| **Kitara** | Kitarë me 6 tela (Standard, Eb, D, Drop D, Double Drop D, Drop C, DADGAD, Open G/D/E), Klasike me 7 tela (Open G), Elektrike me 7 tela, Kitarë me 8 tela, Guitalele |
| **Folk / të vogla** | Ukulele (High-G, Low-G, akordim D, Bariton), Mandolinë / Domra me 4 tela, Banxho tenor me 4 tela / Buzuki, Banxho me 5 tela, Domra me 3 tela, Balalajkë me 3 tela |
| **Bas** | Bas me 4 tela, Bas me 5 tela |
| **Tastiera** | Piano / Sintisajzer (tastierë lundruese me 2 oktava e ankoruar në `C/F`, pozicione me 1 dorë deri në 5 nota brenda një none, përmbysje të vërteta me pjerrëse dhe udhëheqje zërash) |

Akordoni tela të veçantë ose transpozoni gjithë akordimin me ±½ ton drejtpërdrejt nga paneli.

---

## Studio PDF Vektoriale (me shumë diapazone)

Eksporti i integruar PDF i Excel dhe *Microsoft Print to PDF* rikompresojnë imazhet e qelizave në JPEG me humbje, duke krijuar artefakte të dukshme rreth vijave.
**Studio PDF Vektoriale** gjeneron **PDF 100% vektoriale** drejtpërdrejt nga primitivët SVG dhe fontet e ngulitura TrueType (zero imazhe rasteri, zero JPEG):

- **Shumë diapazone në një ose disa fletë**:
  - **+ Shto përzgjedhjen** dhe **+ Shto fletën** marrin diapazone shtesë drejtpërdrejt nga Excel në faqen aktuale ose në një faqe të re PDF.
  - Çdo diapazon ka rreshtim, shkallëzim, kufij, temë dhe faqe destinacioni të pavarur.
- **Rreshtim relativ midis diapazoneve**:
  - Kur 2+ diapazone ndajnë një faqe, ankoroni çdo diapazon në raport me një tjetër: **poshtë**, **sipër**, **djathtas**, **majtas** ose **mbivendosje / rreshtim boshti**.
  - Rreshtimi në boshtin tërthor: **fillim**, **qendër**, **fund** ose **përputh madhësinë e spirancës**.
  - Hapësirë e konfigurueshme, zhvendosje e imët `X / Y` dhe veprime të shpejta: **Radhit vertikalisht**, **Krah për krah**, **Shpërnda vert. / horiz.**
- **Formate letre**:
  - **Përshtat me përzgjedhjen** (përfshin automatikisht të gjitha diapazonet e faqes + margjinat)
  - **Të gjitha standardet ISO**: `A0–A10`, `B0–B10`, `C0–C10`, `RA0–RA4`, `SRA0–SRA4`
  - **Standardet US**: `US Letter`, `Legal`, `Tabloid/Ledger`, `Half Letter`, `Junior Legal`, `Executive`, `Government Letter`, `Folio`, `ANSI A–E`, `ARCH A–E / E1`
  - **Formate të personalizuara dhe të kombinuara**: `mm / cm / in / pt`, fletë të bashkuara në rrjet (`A4×3`), fletë të ngjitura (`A4 + A5`), boshte të përziera dhe mbishkrime për faqe
- **Margjina, kufij dhe rreshtim**: margjina në 4 anë, rreshtim `3×3` në fletë për çdo bllok, kufij (pa kufij / vija të lehta rrjete / kufijtë e Excel / të dyja).

---

## Luajtja dhe Eksportimi i Audios (Skeda Audio)

Skeda e dedikuar **Audio** luan qelizat e zgjedhura të Excel (si diagramet e konvertuara me pozicionet dhe akordimin e tyre të saktë të ruajtur, ashtu edhe tekstin e thjeshtë të akordeve) dhe eksporton skedarë audio plotësisht offline pa asnjë server:

- **1 qelizë = 1 masë, stilizim për qelizë dhe shpalosja e formës muzikore**:
  - **Tempo & Masa muzikore** dhe **Stili i luajtjes** sillen si formatimi i qelizave në Excel: zbatohen për të gjithë përzgjedhjen, një qelizë të vetme ose çdo nëngrup masash (në Excel ose në vijën kohore me klikim, `Shift`, `Ctrl` ose duke klikuar titullin e një seksioni), dhe çdo qelizë ruan BPM-në e vet, masën muzikore, ndarjen e kohëzgjatjes së akordeve (`3 + 1` etj.) dhe stilin e luajtjes.
  - Shpalos automatikisht përsëritjet (`|: ... :|`, `xN`), voltat me shumë funde dhe të ndërthurura (`[1-2.]`, `[1.]`, `[2.] :|`, `[3.]`), `Segno`, `Coda`, `To Coda`, `D.S.` / `D.S. con rep.`, `D.C.` / `D.C. con rep.`, `Fine`, pushimet (`N.C.`) dhe përsëritjet e masës (`%`).
  - Mbështet masa kohore të konfigurueshme (`4/4`, `3/4`, `2/4`, `6/8`, `12/8`, `5/4`, `7/8`, të personalizuara), tempo (`BPM`), metronom dhe theksim në kohë reale të masës aktuale.
- **Stilet e luajtjes për instrumentet me tela**:
  - **Strum** — parazgjedhje të integruara dhe editor me rrjetë hapash (`↓`, `↓s`, `↑`, `✕`, `B`, shuarje).
  - **Fingerpicking** — editor me matricë të roleve të telave (`1`, `2`, `3`, `B2`, `B`).
  - **Goditje** ose **Arpeggio** — luhet ose një herë në fillim të akordit, **ose përsëritet me një kohëzgjatje ritmike të zgjedhur** (`1/1`, `1/2.`, `1/2`, `1/4.`, `1/4`, `1/8.`, `1/8`, `1/8T`, `1/16`), me drejtim dhe kohë rrotullimi të konfigurueshme.
- **Stilet e luajtjes së pianos**:
  - **Akord i plotë (Block chord)**, **Arpeggio** ose **Akord i thyer (Broken chord)** (editor me matricë zërash).
  - Çdo modalitet luhet ose **një herë në fillim të çdo akordi** ose **përsëritet me një kohëzgjatje ritmike të zgjedhur** (notë e plotë, gjysmë, katërshe, tetëshe, me pikë dhe triole).
- **Mostra studioje 48 kHz dhe frekuencë e konfigurueshme e mostrimit**:
  - 10 banka të integruara mostrash studioje 48 kHz (kitara akustike me tela çeliku dhe najloni, kitarë elektrike, ukulele, bas, piano e madhe, piano elektrike, harpë / instrument i shkulur) + sintetizator rezervë me vonesë zero.
  - **3 modalitete të drejtpërdrejta të frekuencës së mostrimit**: **Auto** (`48 kHz` me kalim automatik te frekuenca e sistemit e drajverit të OS), **System** dhe **Manual** (me kalim të sigurt te frekuenca e sistemit nëse drajveri i audios i OS refuzon frekuencën e kërkuar).
- **Eksportim offline i skedarëve audio**:
  - Eksportim me një klikim në **WAV** (`16-bit` / `24-bit PCM` me frekuencë mostrimi të përzgjedhshme), **MP3** (`128 / 192 / 256 / 320 kbps`) dhe **MIDI** (`.mid`).

---

## Gjuha e ndërfaqes dhe përditësimi automatik

- **Burimi i gjuhës** (*Cilësimet → Gjuha e ndërfaqes*):
  - **Ndiq gjuhën e Excel** (parazgjedhje), **Ndiq gjuhën e sistemit** ose **Manualisht** (85 gjuhë).
  - Gjuhët e pambështetura të Excel/OS kthehen automatikisht në **anglisht**.
  - Kur rusishtja zbulohet si gjuhë e Excel/OS, një dritare ofron **ukrainisht**, **anglisht** ose **gjuhën e vendit të përdoruesit** (kur mbështetet).
- **Përditësim automatik** (*Cilësimet → Përditësim automatik*):
  - Kontrollon automatikisht `version.json` në nisje.
  - Aplikon përditësimet e uebit pa ndërprerje (ose përmes **Përditëso tani**); lidh drejtpërdrejt me instaluesin më të fundit kur përditësohet manifesti.

---

## Zhvillimi lokal dhe publikimet

Kërkon **Node.js 20+**.

```bash
npm install
npm test              # Ekzekuto të gjitha testet Vitest
npm run dev           # Server lokal zhvillimi HTTPS në https://localhost:3443
npm run build:pages   # Ndërto paketën statike GitHub Pages + manifest.xml + version.json
```

### Publikimi i një versioni të ri

1. Rrisni versionin në `package.json`, bëni commit dhe shtyjeni në `main` — GitHub Pages publikohet automatikisht.
2. Krijoni etiketën (tag) dhe shtyjeni për të ndërtuar dhe bashkëngjitur `ExcelChordDiagrams-Setup-win.exe`, `ExcelChordDiagrams-Installer-macos.dmg`, `manifest.xml` dhe `SHA256SUMS.txt` në **GitHub Releases**:

```bash
git tag v1.4.0
git push origin v1.4.0
```

---

## Licenca

Kodi: [MIT License](../../LICENSE).
Fontet e ngulitura PDF (`Liberation Sans`): [SIL Open Font License 1.1](../../assets/fonts/OFL.txt).
Mostrat audio të studios: CC0 1.0 Public Domain & `jlearman.jRhodes3c` (CC BY 4.0) — shihni [assets/samples/LICENSES.md](../../assets/samples/LICENSES.md).
