# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **[English](README.en.md)** | **Kiswahili** | [Lugha zote 85](../../README.md)

Nyongeza ya Microsoft Excel inayogeuza alama za kodi, mfuatano wa kodi, na alama za muundo wa muziki kuwa **michoro ya kodi iliyopachikwa moja kwa moja ndani ya seli** — ikiwa na **Studio huru ya PDF ya Vekta 100% ya Masafa Mengi** (bila kubadilisha kuwa picha ya rasta, bila uharibifu wa JPEG, bila seva ya nyuma), kichupo kilichojengwa ndani cha **Sauti (Audio)** kwa uchezaji halisi na uhamishaji wa **WAV / MP3 / MIDI**, **lugha 85 za kiolesura**, na **usasishaji otomatiki**.

---

## Vipengele

- **Imepachikwa moja kwa moja ndani ya seli**: michoro huchukua nafasi ya maandishi ndani ya seli (`LocalImage` / *Place in Cell*) ikiwa na njia mbadala ya OOXML kiotomatiki.
- **Ugeuzaji wa pande mbili Alama ⇄ Mchoro**: maandishi halisi, mipangilio ya vidole iliyochaguliwa, kufuli, ala, na urekebishaji huhifadhiwa kwenye `altText` ya picha — rejesha kuwa maandishi, hamisha ufunguo wa michoro moja kwa moja, au badilisha mpangilio wa kodi wakati wowote.
- **Ala 15 + urekebishaji maalum**: gitaa za nyuzi 6/7/8, guitalele, ukulele, mandolin, banjo ya nyuzi 4/5, besi ya nyuzi 4/5, domra, balalaika, na piano ya oktava 2. Hariri uzi wowote mmoja mmoja au sogeza urekebishaji wote kwa ±½ hatua.
- **Uboreshaji wa jumla wa mpito (algoriti ya Viterbi)**: huchagua mfuatano laini zaidi wa vidole katika masafa yote yaliyochaguliwa kwa mpangilio wa kusoma wa lugha ya kiolesura inayotumika (LTR / RTL), ikijumuisha kodi ya kwanza.
- **Kidole gumba (`0`) kwenye uzi wa 6**: mshiko wa hiari (umewashwa kwa chaguomsingi) wa kidole gumba juu ya shingo kwenye uzi wa 6 kwa mipangilio rahisi ya gitaa la nyuzi 6 (k.m. `D/F#`: `6→0`, `5–4` wazi, `3→1`, `2→3`, `1→2`).
- **Noti sahihi ya besi kwa slash chords**: katika `C/G`, `D/F#`, `Am/F#`, noti ya besi inahakikishwa kuwa sauti ya chini kabisa.
- **Marudio, volta, coda na segno**: alama safi za vekta (`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.S. con rep.`, `D.C.`, `D.C. con rep.`, `Fine`). Safu zenye alama za juu hupanuka kiotomatiki na kodi jirani hupata nafasi wazi ya juu ili gridi zote za kodi zibaki na ukubwa sawa.
- **Uchezaji wa sauti na uhamishaji (kichupo cha Audio)**: hucheza seli za Excel zilizochaguliwa (`1 cell = 1 measure`) kwa kufuata marudio na miruko yote, ikiwa na benki 10 za sampuli za studio za `48 kHz` zilizojengwa ndani, mitindo ya uchezaji wa ala zenye nyuzi (*kupiga nyuzi / strum*, *kunyanyua nyuzi kwa vidole / fingerpicking*, *mpigo mmoja*, *arpeggio*), mitindo ya piano (*kodi*, *arpeggio*, *kodi iliyovunjwa* mara moja au inayojirudia), saini za muda na muda wa kodi zinazoweza kurekebishwa, hali 3 za kiwango cha sampuli, na uhamishaji bila mtandao hadi **WAV (16/24-bit)**, **MP3**, na **MIDI**.
- **Studio ya PDF ya Vekta 100% ya Masafa Mengi**: onyesho la moja kwa moja ukurasa kwa ukurasa, 0% uchafu wa rasta/JPEG, ongeza **masafa mengi ya Excel** kwenye ukurasa mmoja au kurasa tofauti, **linganisha masafa kulingana na mengine** au pambizo za ukurasa, miundo yote ya ISO / US / ANSI / ARCH, ukubwa unaolingana na uteuzi, miundo maalum na mchanganyiko, pambizo za pande 4, na mipaka ya seli.
- **Lugha 85 za kiolesura**: fuata kiotomatiki **lugha ya Excel**, **lugha ya mfumo (OS)**, au chagua **kwa mkono** (lugha zisizotumika hurejea Kiingereza kiotomatiki).
- **Usasishaji otomatiki**: hukagua `version.json` nyuma ya pazia na kutumia masasisho kwa kubofya mara moja (au kutoa kiungo cha kisakinishi cha hivi punde manifest inapobadilika).
- **Tendua (Undo) iliyojengwa ndani**: historia ya hatua 15 inayorejesha yaliyomo kwenye seli, urefu wa safu mlalo, na upana wa safu wima.

---

## Usakinishaji

Pakua kisakinishi cha mfumo wako wa uendeshaji kutoka [**GitHub Releases**](https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest).
Hakuna Node.js, seva ya ndani, wala ruhusa za msimamizi zinazohitajika.

### Windows (Excel ya Kompyuta)

1. Pakua **`ExcelChordDiagrams-Setup-win.exe`**.
2. Endesha kisakinishi (ikiwa Windows SmartScreen itaonya kuhusu faili isiyotiwa saini: *More info → Run anyway*).
3. Anzisha upya Microsoft Excel.
4. Bofya **Chord Diagrams** kwenye kichupo cha **Home** (au *Insert → Add-ins → Developer Add-ins*).

**Kuondoa**: *Windows Settings → Apps → Excel Chord Diagrams (Excel Add-in) → Uninstall*.

### macOS (Excel ya Kompyuta)

1. Pakua **`ExcelChordDiagrams-Installer-macos.dmg`**.
2. Fungua `.dmg`, bofya kulia **`Install Excel Chord Diagrams.app`** → **Open**.
3. Anzisha upya Microsoft Excel.
4. Fungua **Insert → Add-ins → My Add-ins** (au **Home → Chord Diagrams**).

**Kuondoa**: fungua `.dmg` na uendeshe **`Uninstall Excel Chord Diagrams.app`** (au futa `~/Library/Containers/com.microsoft.Excel/Data/Documents/wef/excel-chord-diagrams.xml`) kisha uanzishe upya Excel.

### Excel kwa Wavuti / Linux

1. Pakua **`manifest.xml`** kutoka toleo la hivi punde (au moja kwa moja kutoka `https://mykola-lyutenko.github.io/excel-chord-diagrams/manifest.xml`).
2. Fungua kitabu cha kazi katika Excel kwenye wavuti.
3. Nenda **Home → Add-ins → More Add-ins → My Add-ins → Upload My Add-in** na uchague `manifest.xml`.

---

## Mwanzo wa Haraka

1. Andika kodi au mfuatano wa kodi kwenye seli za Excel (kodi moja au mipigo kadhaa katika seli moja).
2. Fungua kidirisha cha kazi cha **Chord Diagrams** na uchague ala na urekebishaji wako.
3. Chagua seli au chati nzima (vichwa vya kawaida kama `INTRO` au `VERSE` hupuuzwa kiotomatiki) na ubofye **Geuza uteuzi kuwa michoro**.
4. Bofya seli yoyote ya kodi kubadilisha mpangilio wa vidole katika **Mkaguzi wa Seli**, hamisha ufunguo wa uteuzi (`-2`, `-1`, `+1`, `+2`), au fungua **Studio ya PDF ya Vekta**.
5. Badili hadi kichupo cha **Audio** ili kusikiliza masafa yaliyochaguliwa, kuchagua mtindo wa kupiga nyuzi, kunyanyua nyuzi, au uambatanisho wa piano, kurekebisha saini ya muda na muda wa kodi kwa kila seli, na kuhamisha hadi **WAV**, **MP3**, au **MIDI**.

---

## Sintaksia ya Alama za Muziki

### Kodi na Mfuatano

| Sintaksia | Maana |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Kodi moja (Kimataifa `B`/`Bb` kwa chaguomsingi; Ulaya `H`/`B` katika Mipangilio) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Slash chord (noti ya besi chini kabisa) |
| `Am F C G` au `\| Am \| F \| C \| G \|` | Mfuatano katika seli moja (`\|` huchora mstari wa kipimo wenye nukta) |
| `N.C.` / `%` (au `𝄎`) | Mapumziko bila kodi / rudia kipimo kilichotangulia kwenye kichupo cha Audio |

### Marudio, Volta, Coda na Alama za Mwelekeo (Mfumo wa Kimataifa)

| Sintaksia | Alama Inayoonyeshwa |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Mstari wa kuanza / kumaliza / kurudia pande mbili |
| `:\| x2` / `:\| ×3` / `:\| 4x` | Mwisho wa marudio wenye idadi ya marudio |
| `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `1. Am7` | Mabano ya volta juu ya kodi (ikijumuisha volta za miisho mingi na zilizofungamana) |
| `Segno` au `𝄋` | Alama ya Segno |
| `Coda` au `𝄌` au `⊕` | Alama ya Coda yenye lebo |
| `To Coda` / `al Coda` / `→ Coda` | Elekeza kuruka hadi Coda |
| `D.S.`, `D.S. con rep.`, `D.S. al Coda`, `D.S. al Fine` | Rudi kwenye Segno (`con rep.` hurudia marudio ya ndani wakati wa kurudi) |
| `D.C.`, `D.C. con rep.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | Rudi mwanzo (`con rep.` pamoja na marudio) na mwisho |

Alama hufanya kazi **pamoja na kodi** (`Segno |: Cmaj9 C`, `[1.] Am7`, `G/B :| x2`, `G/B (To Coda)`) na pia katika **seli zinazojitegemea** (`Coda`, `D.S. al Coda`, `|:`).

### Mfano wa Karatasi ya Wimbo katika Excel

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

## Ala Zinazotumika

| Kategoria | Ala |
| --- | --- |
| **Gitaa** | Gitaa la Nyuzi 6 (Standard, Eb, D, Drop D, Double Drop D, Drop C, DADGAD, Open G/D/E), Gitaa la Klasiki la Nyuzi 7 (Open G), Gitaa la Umeme la Nyuzi 7, Gitaa la Nyuzi 8, Guitalele |
| **Jadi / Ndogo** | Ukulele (High-G, Low-G, D-tuning, Baritone), Mandolin / Domra ya Nyuzi 4, Tenor Banjo ya Nyuzi 4 / Bouzouki, Banjo ya Nyuzi 5, Domra ya Nyuzi 3, Balalaika ya Nyuzi 3 |
| **Besi** | Besi ya Nyuzi 4, Besi ya Nyuzi 5 |
| **Kinanda** | Piano / Synth (kinanda cha oktava 2 kinachoelea chenye nanga ya `C/F`, mipangilio ya mkono 1 hadi noti 5 ndani ya 9th, migeuzo halisi ya slash, na voice leading) |

Rekebisha nyuzi moja moja au sogeza urekebishaji wote kwa ±½ hatua moja kwa moja kwenye kidirisha cha kazi.

---

## Studio ya PDF ya Vekta (Masafa Mengi)

Uhamishaji wa PDF uliojengwa ndani ya Excel na *Microsoft Print to PDF* hubana tena picha za seli kuwa JPEG yenye upotevu, na kutengeneza ukungu kuzunguka mistari.
**Studio ya PDF ya Vekta** hutengeneza **PDF ya vekta 100%** moja kwa moja kutoka kwa maumbo ya SVG na fonti zilizopachikwa za TrueType (hakuna picha za rasta, hakuna JPEG):

- **Masafa mengi kwenye ukurasa mmoja au kurasa kadhaa**:
  - **+ Ongeza Uteuzi** na **+ Ongeza Laha** hunasa masafa ya ziada moja kwa moja kutoka Excel hadi ukurasa wa sasa au ukurasa mpya wa PDF.
  - Kila masafa yana ulinganishaji, kipimo, mipaka, mandhari, na ukurasa lengwa unaojitegemea.
- **Ulinganishaji wa masafa kulingana na mengine**:
  - Masafa 2 au zaidi yanaposhiriki ukurasa, funga masafa yoyote kulingana na mengine: **chini**, **juu**, **kulia**, **kushoto**, au **funika / linganisha mhimili**.
  - Ulinganishaji wa mhimili mtambuka: **mwanzo**, **katikati**, **mwisho**, au **lingana na ukubwa wa nanga**.
  - Pengo linaloweza kurekebishwa, msogeo sahihi wa `X / Y`, na vitendo vya haraka: **Panga wima**, **Kando kwa kando**, **Gawanya wima / mlalo**.
- **Miundo ya karatasi**:
  - **Lingana na uteuzi** (hufunga kiotomatiki masafa yote kwenye ukurasa + pambizo)
  - **Viwango vyote vya ISO**: `A0–A10`, `B0–B10`, `C0–C10`, `RA0–RA4`, `SRA0–SRA4`
  - **Viwango vya US**: `US Letter`, `Legal`, `Tabloid/Ledger`, `Half Letter`, `Junior Legal`, `Executive`, `Government Letter`, `Folio`, `ANSI A–E`, `ARCH A–E / E1`
  - **Miundo maalum na mchanganyiko**: `mm / cm / in / pt`, karatasi zilizounganishwa (`A4×3`), miundo iliyounganishwa (`A4 + A5`), mihimili mchanganyiko, na mipangilio maalum ya kila ukurasa
- **Pambizo, mipaka na ulinganishaji**: pambizo za pande 4, ulinganishaji wa `3×3` kwa kila kizuizi, mipaka (hakuna / mistari hafifu ya gridi / mipaka ya Excel / vyote viwili).

---

## Uchezaji wa Sauti na Uhamishaji (Kichupo cha Audio)

Kichupo maalum cha **Audio** hucheza seli za Excel zilizochaguliwa (michoro iliyogeuzwa kwa kutumia mipangilio halisi ya vidole na urekebishaji iliyohifadhiwa, pamoja na maandishi ya kawaida ya kodi) na huhamisha faili za sauti bila mtandao kabisa na bila seva ya nyuma:

- **Seli 1 = kipimo 1, mitindo ya kila seli na ufunguaji wa muundo wa muziki**:
  - **Kasi na Saini ya Muda** na **Mtindo wa Uchezaji** hufanya kazi kama uumbizaji wa seli za Excel: hutumika kwa uteuzi mzima, seli moja, au sehemu yoyote ya vipimo (ndani ya Excel au kwenye mstari wa muda kwa kubofya, `Shift`, `Ctrl`, au kubofya kichwa cha sehemu), na kila seli huhifadhi BPM yake, saini ya muda, mgawanyo wa muda wa kodi (`3 + 1`, n.k.), na mtindo wa uchezaji.
  - Hufungua kiotomatiki marudio (`|: ... :|`, `xN`), volta za miisho mingi na zilizofungamana (`[1-2.]`, `[1.]`, `[2.] :|`, `[3.]`), `Segno`, `Coda`, `To Coda`, `D.S.` / `D.S. con rep.`, `D.C.` / `D.C. con rep.`, `Fine`, mapumziko (`N.C.`), na marudio ya kipimo ya simile (`%`).
  - Inasaidia saini za muda zinazoweza kurekebishwa (`4/4`, `3/4`, `2/4`, `6/8`, `12/8`, `5/4`, `7/8`, maalum), kasi (`BPM`), metronomu, na uangaziaji wa moja kwa moja wa kipimo kinachochezwa.
- **Mitindo ya uchezaji wa ala zenye nyuzi**:
  - **Strum (kupiga nyuzi)** — mipangilio iliyojengwa ndani na kihariri cha gridi ya hatua (`↓`, `↓s`, `↑`, `✕`, `B`, nyamazisha).
  - **Fingerpicking (kunyanyua nyuzi)** — kihariri cha jedwali la majukumu ya nyuzi (`1`, `2`, `3`, `B2`, `B`).
  - **Mpigo** au **Arpeggio** — mara moja mwanzoni mwa kodi **au hujirudia kwa muda wa mdundo uliochaguliwa** (`1/1`, `1/2.`, `1/2`, `1/4.`, `1/4`, `1/8.`, `1/8`, `1/8T`, `1/16`), pamoja na mwelekeo na muda wa mviringo unaoweza kurekebishwa.
- **Mitindo ya uchezaji wa piano**:
  - **Kodi ya pamoja**, **Arpeggio**, au **Kodi iliyovunjwa** (kihariri cha jedwali la sauti).
  - Kila hali hucheza **mara moja mwanzoni mwa kila kodi** au **hujirudia kwa muda wa mdundo uliochaguliwa** (noti nzima, nusu, robo, thumni, yenye nukta, na triplet).
- **Sampuli za studio za `48 kHz` na kiwango cha sampuli kinachoweza kurekebishwa**:
  - Benki 10 za sampuli za studio za `48 kHz` zilizojengwa ndani (gitaa za akustika zenye nyuzi za chuma na nailoni, gitaa la umeme, ukulele, besi, piano kuu, piano ya umeme, kinubi/nyuzi za kunyanyua) + sanisi mbadala isiyo na ucheleweshaji.
  - **Hali 3 za kiwango cha sampuli moja kwa moja**: **Otomatiki (Auto)** (`48 kHz` ikiwa na urejeaji otomatiki kwa kiwango cha mfumo cha kiendeshi cha OS), **Mfumo (System)**, na **Kwa mkono (Manual)** (ikiwa na urejeaji salama kwa kiwango cha mfumo iwapo kiendeshi cha sauti cha OS kitakataa kiwango kilichoombwa).
- **Uhamishaji wa faili za sauti bila mtandao**:
  - Uhamishaji wa kubofya mara moja hadi **WAV** (`16-bit` / `24-bit PCM` yenye kiwango cha sampuli kinachochaguliwa), **MP3** (`128 / 192 / 256 / 320 kbps`), na **MIDI** (`.mid`).

---

## Lugha ya Kiolesura na Usasishaji Otomatiki

- **Chanzo cha lugha** (*Mipangilio → Lugha ya Kiolesura*):
  - **Fuata lugha ya Excel** (chaguomsingi), **Fuata lugha ya mfumo (OS)**, au **Kwa mkono** (lugha 85).
  - Lugha za Excel/OS zisizotumika hurejea **Kiingereza** kiotomatiki.
  - Kirusi kinapogunduliwa kama lugha ya Excel/OS, kidirisha hutoa chaguo la **Kiukreni**, **Kiingereza**, au **lugha ya nchi ya mtumiaji** (inapotumika).
- **Usasishaji otomatiki** (*Mipangilio → Usasishaji Otomatiki*):
  - Hukagua `version.json` kiotomatiki programu inapoanza.
  - Hutumia masasisho ya wavuti bila usumbufu (au kupitia **Sasisha sasa**); hutoa kiungo cha moja kwa moja cha kisakinishi cha hivi punde manifest inaposasishwa.

---

## Uendelezaji wa Ndani na Matoleo

Inahitaji **Node.js 20+**.

```bash
npm install
npm test              # Endesha majaribio yote ya Vitest
npm run dev           # Seva ya ndani ya HTTPS ya uendelezaji kwenye https://localhost:3443
npm run build:pages   # Jenga kifurushi tuli cha GitHub Pages + manifest.xml + version.json
```

### Kuchapisha Toleo Jipya

1. Pandisha namba ya toleo katika `package.json`, fanya commit, na utume (push) kwenye `main` — GitHub Pages itasambaza kiotomatiki.
2. Weka tag na utume ili kujenga na kuambatanisha `ExcelChordDiagrams-Setup-win.exe`, `ExcelChordDiagrams-Installer-macos.dmg`, `manifest.xml`, na `SHA256SUMS.txt` kwenye **GitHub Releases**:

```bash
git tag v1.4.0
git push origin v1.4.0
```

---

## Leseni

Msimbo: [MIT License](../../LICENSE).
Fonti za PDF zilizopachikwa (`Liberation Sans`): [SIL Open Font License 1.1](../../assets/fonts/OFL.txt).
Sampuli za sauti za studio: CC0 1.0 Public Domain & `jlearman.jRhodes3c` (CC BY 4.0) — tazama [assets/samples/LICENSES.md](../../assets/samples/LICENSES.md).
