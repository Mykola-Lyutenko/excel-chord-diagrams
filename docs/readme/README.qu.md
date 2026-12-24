# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **[English](README.en.md)** | **Runasimi** | [Llapa 85 simikuna](../../README.md)

Huk Microsoft Excel yapaymi akordi qillqayta, qatipaykunata, taki rikch'ay chimpukunatapas **sildakuna ukhupi chiqaqta churasqa akordi siq'ikunaman** t'ikran — sapaq **100% Wikturyal Achka Suyu PDF Istuyuyuq** (mana rastirisasyun, mana JPEG pantaykuna, mana sirwidur munasqa), **85 rikch'ay simikunayuq**, **kikinmanta musuqyachiyniyuq** ima.

---

## Ruway Atiykuna

- **Sildakuna ukhupi chiqaqta churasqa**: siq'ikunaqa sildakuna ukhupi qillqata rantin (`LocalImage` / *Place in Cell*) kikinmanta OOXML yanapakuyniyuq.
- **Iskay ñanniyuq Qillqay ⇄ Siq'i**: qallariy qillqa, akllasqa ruk'ana churaykuna, wichq'aykuna, waqachina, t'uqyay allichaypas siq'ip `altText` nisqanpi waqaychasqam — hayk'aqpas qillqaman kutichiy, siq'ikunata chiqaqta tunu t'ikray utaq ruk'ana churaykunata tikray.
- **15 waqachinakuna + munasqa t'uqyay allichaykuna**: 6/7/8 watuyuq kitarakuna, guitalele, ukulele, mandulina, 4/5 watuyuq banjo, 4/5 watuyuq bahu, domra, balalaika, 2 uktawayuq piyanu ima. Sapa watuta sapallan allichay utaq llapa t'uqyay allichayta ±½ tunu kuyuchiy.
- **Tukuy t'ikray allinchay (Viterbi alquritmu)**: huk qatipaypi aswan llamp'u ruk'ana qatipayta akllan (huk silda ukhupi hinallataq siq'ipi qaylla sildakunapipas), qallariy akorditapas churaspa.
- **Slash akordikunapaq chiqa bahu nuta**: `C/G`, `D/F#`, `Am/F#` nisqakunapi bahu nutaqa chiqapuni aswan ura waqaq t'uqyaymi.
- **Kutipakuykuna, voltakuna, codakuna, segno ima**: sut'i wikturyal chimpukuna (`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.C.`, `Fine`). Hawa chimpuyuq siq'ikunaqa kikinmanta hatunyanku, qaylla akordikunataq ch'uya hawa k'itita chaskinku, llapa akordi siq'ikuna kaqlla sayayniyuq kananpaq.
- **100% Wikturyal Achka Suyu PDF Istuyu**: raphimanta raphiman kawsaq qhawariy, 0% rastir/JPEG q'upa, **achka Excel suyukunata** huk raphiman utaq sapaq raphikunaman yapay, **suyukunata huknin hukninman hina chiqanchay** utaq raphi patakunaman, llapa ISO / US / ANSI / ARCH rikch'aykuna, akllasqaman tupachisqa raphi sayay, munasqa chaqrusqa rikch'aykuna, 4 lawniyuq patakuna, silda saywakunapas.
- **85 rikch'ay simikuna**: kikinmanta **Excel simita**, **sistima (OS) simita** qatin, utaq **makiwan** akllay (mana yanapasqa simikunapaqqa kikinmanta Inlis simiman kutin).
- **Kikinmanta musuqyachiy**: qhipapi `version.json` qhawaspa huk ñit'iyllawan musuqyachiykunata churan (utaq manifiestu tikrakuptin qhipa churaqman t'inkita qun).
- **Ukhupi Qhipaman Kutiy (Undo)**: 15 thatki ñawpaq willay sildakunap ukhunta, siq'i sayayninta, sayasqa siq'i kinraynintapas kutichiq.

---

## Churay (Installation)

Sistimaykipaq churaqta uraykachiy [**GitHub Releases**](https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest) nisqamanta.
Mana Node.js, llaqta sirwidur, nitaq kamachiq hayñikuna munasqachu.

### Windows (Hamp'ara Excel)

1. **`ExcelChordDiagrams-Setup-win.exe`** nisqata uraykachiy.
2. Churaqta purichiy (sichus Windows SmartScreen mana qillqasqa willañiqimanta yuyaychaptin: *More info → Run anyway*).
3. Microsoft Excel nisqata musuqmanta kichariy.
4. **Home** t'aqapi **Chord Diagrams** ñit'iy (utaq *Insert → Add-ins → Developer Add-ins*).

**Hurquy**: *Windows Settings → Apps → Excel Chord Diagrams (Excel Add-in) → Uninstall*.

### macOS (Hamp'ara Excel)

1. **`ExcelChordDiagrams-Installer-macos.dmg`** nisqata uraykachiy.
2. `.dmg` kicharispa, **`Install Excel Chord Diagrams.app`** hawapi paña ñit'iy → **Open**.
3. Microsoft Excel nisqata musuqmanta kichariy.
4. **Insert → Add-ins → My Add-ins** (utaq **Home → Chord Diagrams**) kichariy.

**Hurquy**: `.dmg` kicharispa **`Uninstall Excel Chord Diagrams.app`** purichiy (utaq `~/Library/Containers/com.microsoft.Excel/Data/Documents/wef/excel-chord-diagrams.xml` qulluy) hinaspa Excel musuqmanta kichariy.

### Webpaq Excel / Linux

1. Qhipa lluqsichisqamanta **`manifest.xml`** uraykachiy (utaq chiqaqta `https://mykola-lyutenko.github.io/excel-chord-diagrams/manifest.xml` nisqamanta).
2. Web Excel nisqapi huk llamk'ana mayt'uta kichariy.
3. **Home → Add-ins → More Add-ins → My Add-ins → Upload My Add-in** rispa `manifest.xml` akllay.

---

## Utqaylla Qallariy

1. Excel sildakunapi akordikunata utaq qatipaykunata qillqay (sapa sildapi huk akordi utaq achka kumpas).
2. **Chord Diagrams** llamk'ana t'aqata kicharispa waqachinaykita t'uqyay allichaynitapas akllay.
3. Sildakunata utaq llapa qillqata akllay (`INTRO`, `VERSE` hina sapsi umalliqkunaqa kikinmanta saqisqam) hinaspa **Akllasqata siq'ikunaman t'ikray** ñit'iy.
4. Mayqin akordi sildatapas ñit'iy **Silda Qhawaq** nisqapi ruk'ana churaykunata tikranaykipaq, akllasqata tunu t'ikranaykipaq (`-2`, `-1`, `+1`, `+2`), utaq **Wikturyal PDF Istuyu** kicharinaykipaq.

---

## Qillqay Kamachiykuna

### Akordikunawan Qatipaykunawan

| Qillqay | Imayna kasqan |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Huklla akordi (Tiqsimuyuntin `B`/`Bb` sapsim; Iwrupa `H`/`B` Allichaykunapi) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Slash akordi (bahu nutaqa chiqapuni aswan ura) |
| `Am F C G` utaq `\| Am \| F \| C \| G \|` | Huk sildapi qatipay (`\|` p'akisqa kumpas siq'ita siq'in) |

### Kutipakuykuna, Voltakuna, Codakuna, Pusaypas (Tiqsimuyuntin Qillqay)

| Qillqay | Rikuchisqa Chimpu |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Qallariy / tukukuy / iskay kutipakuy siq'i |
| `:\| x2` / `:\| ×3` / `:\| 4x` | Kutipakuy tukukuy yupayniyuq |
| `[1.]`, `[2.]`, `[1-2.]`, `1. Am7` | Akordi hawapi volta k'aspicha |
| `Segno` utaq `𝄋` | Segno chimpu |
| `Coda` utaq `𝄌` utaq `⊕` | Sutiyuq Coda chimpu |
| `To Coda` / `al Coda` / `→ Coda` | Codaman p'itay willay |
| `D.S.`, `D.S. al Coda`, `D.S. al Fine` | Segnoman kutiy |
| `D.C.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | Qallariyman kutiy tukukuyninpas |

Chimpukunaqa **akordikunawan kuska** (`Segno |: Cmaj9 C`, `[1.] Am7`, `G/B :| x2`, `G/B (To Coda)`) hinallataq **sapallan sildakunapipas** (`Coda`, `D.S. al Coda`, `|:`) llamk'anku.

### Excel nisqapi Taki Raphi Qhawarichiy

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

## Yanapasqa Waqachinakuna

| T'aqa | Waqachinakuna |
| --- | --- |
| **Kitarakuna** | 6 Watuyuq Kitara (Standard, Eb, D, Drop D, Double Drop D, Drop C, DADGAD, Open G/D/E), 7 Watuyuq Klasika (Open G), 7 Watuyuq Iliktrika, 8 Watuyuq Kitara, Guitalele |
| **Llaqta / Huch'uy** | Ukulele (High-G, Low-G, D-tuning, Baritone), Mandulina / 4 Watuyuq Domra, 4 Watuyuq Tenor Banjo / Bouzouki, 5 Watuyuq Banjo, 3 Watuyuq Domra, 3 Watuyuq Balalaika |
| **Bahu** | 4 Watuyuq Bahu, 5 Watuyuq Bahu |
| **Tikladukuna** | Piyanu / Sintitisadur (2 uktawayuq tikladu t'ikraykunawan kunka pusaywan) |

Llamk'ana t'aqapipuni sapa watuta allichay utaq llapa t'uqyay allichayta ±½ tunu t'ikray.

---

## Wikturyal PDF Istuyu (Achka Suyu)

Excel ukhupi PDF hurquyqa hinallataq *Microsoft Print to PDF* silda siq'ikunata chinkachiyniyuq JPEG nisqaman ñit'in, siq'ikuna muyuriqpi q'upa rikuchispa.
**Wikturyal PDF Istuyu** nisqaqa **100% wikturyal PDF** ruran chiqaqta SVG qallariy siq'ikunamanta churasqa TrueType qillqakunamantapas (mana rastir siq'ikuna, mana JPEG):

- **Huk utaq achka raphikunapi achka suyukuna**:
  - **+ Akllasqata Yapay** hinallataq **+ Raphita Yapay** Excel nisqamanta astawan suyukunata kunan PDF raphiman utaq musuq raphiman hap'in.
  - Sapa suyuqa sapaq chiqanchayniyuq, iskalayuq, saywayuq, rikch'ayniyuq, chayana raphiyuq ima.
- **Suyukuna pura tupasqa chiqanchay**:
  - 2+ suyukuna huk raphipi kaptin, huk suyuta hukman takyachiy: **urapi**, **hawapi**, **pañapi**, **lluq'ipi**, utaq **hawanakuy / sunqu siq'i chiqanchay**.
  - Chimpa sunqu siq'i chiqanchay: **qallariy**, **chawpi**, **tukukuy**, utaq **takyachina sayaywan tupachiy**.
  - Allichana chawpi k'iti, chiqa `X / Y` kuyuy, utqaylla ruwaykuna ima: **Sayasqata tawqay**, **Qayllanakuypi**, **Sayasqata / Chutasqata rakiy**.
- **Raphi rikch'aykuna**:
  - **Akllasqaman tupachiy** (raphipi llapa suyukunata + patakunata kikinmanta mayt'un)
  - **Llapa ISO sapsikuna**: `A0–A10`, `B0–B10`, `C0–C10`, `RA0–RA4`, `SRA0–SRA4`
  - **US sapsikuna**: `US Letter`, `Legal`, `Tabloid/Ledger`, `Half Letter`, `Junior Legal`, `Executive`, `Government Letter`, `Folio`, `ANSI A–E`, `ARCH A–E / E1`
  - **Munasqa chaqrusqa rikch'aykuna**: `mm / cm / in / pt`, achka raphikuna (`A4×3`), hukllachasqa raphikuna (`A4 + A5`), chaqrusqa sunqu siq'ikuna, sapa raphipaq allichaykunapas
- **Patakuna, saywakuna, chiqanchaypas**: 4 lawniyuq patakuna, sapa t'aqapaq `3×3` raphi chiqanchay, saywakuna (mana saywayuq / ñañu silda siq'ikuna / Excel saywakuna / iskaynin).

---

## Rikch'ay Simiwan Kikinmanta Musuqyachiywan

- **Simi paqariynin** (*Allichaykuna → Rikch'ay Simi*):
  - **Excel simita qatiy** (sapsi), **Sistima (OS) simita qatiy**, utaq **Makiwan** (85 simikuna).
  - Mana yanapasqa Excel/OS simikunaqa kikinmanta **Inlis simiman** kutin.
  - Excel/OS simi hina Rusu simi tarisqa kaptin, huk tapuyqa **Ukranyanu**, **Inlis**, utaq **llamk'achiqpa llaqtan simita** (yanapasqa kaptin) qun.
- **Kikinmanta musuqyachiy** (*Allichaykuna → Kikinmanta Musuqyachiy*):
  - Qallariypi `version.json` kikinmanta qhawan.
  - Web musuqyachiykunata hawka churan (utaq **Kunan musuqyachiy** ñit'ispa); manifiestu musuqyakuptin qhipa churaqman chiqaqta t'inkin.

---

## Llaqtapi Wiñachiywan Lluqsichiykunawan

**Node.js 20+** munasqam.

```bash
npm install
npm test              # Llapa Vitest qhawaykunata purichiy
npm run dev           # Llaqta HTTPS wiñachiy sirwidur https://localhost:3443 nisqapi
npm run build:pages   # GitHub Pages mayt'uta + manifest.xml + version.json ruray
```

### Musuq Lluqsichiyta Hurquy

1. `package.json` nisqapi wirsiyunta wicharichiy, commit ruraspa `main` nisqaman tanqay — GitHub Pages kikinmanta churan.
2. Tag churaspa tanqay `ExcelChordDiagrams-Setup-win.exe`, `ExcelChordDiagrams-Installer-macos.dmg`, `manifest.xml`, `SHA256SUMS.txt` nisqakunata **GitHub Releases** nisqapi ruraspa yapaykunanpaq:

```bash
git tag v1.1.0
git push origin v1.1.0
```

---

## Lisinsya

Kudigu: [MIT License](../../LICENSE).
PDF ukhupi qillqakuna (`Liberation Sans`): [SIL Open Font License 1.1](../../assets/fonts/OFL.txt).
