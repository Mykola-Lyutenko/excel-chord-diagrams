# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **[English](README.en.md)** | **Íslenska** | [Öll 85 tungumálin](../../README.md)

Viðbót fyrir Microsoft Excel sem breytir hljómatáknum, hljómagöngum og tónlistarformtáknum í **hljómagrip sem felld eru beint inn í reiti** — með sjálfstæðu **100% vektor-PDF-stúdíói fyrir mörg svæði** (engin rastrun, engin JPEG-gallaáhrif, enginn bakendi), **85 viðmótstungumálum** og **sjálfvirkum uppfærslum**.

---

## Eiginleikar

- **Fellt beint inn í reiti**: hljómagrip koma í stað texta inni í reitum (`LocalImage` / *Setja í reit*) með sjálfvirkri OOXML-varaleið.
- **Tvíhliða tákn ⇄ hljómagrip**: upprunalegur texti, valin grip, læsingar, hljóðfæri og stilling eru geymd í `altText` myndarinnar — endurheimtu texta, umritaðu tóntegund hljómagripa beint eða skiptu um grip hvenær sem er.
- **15 hljóðfæri + sérsniðnar stillingar**: 6-, 7- og 8-strengja gítarar, gítalele, úkúlele, mandólín, 4- og 5-strengja banjó, 4- og 5-strengja bassi, domra, balalaika og 2-áttunda píanó. Stilltu hvern streng fyrir sig eða færðu alla stillinguna um ±½ tón.
- **Heildarfínstilling skiptinga (Viterbi-reiknirit)**: velur mjúkustu fingrasetningaröðina yfir allan hljómaganginn (inni í reit og yfir nærliggjandi reiti í röð), þar á meðal upphafshljóminn.
- **Nákvæmur bassatónn fyrir skástrikshljóma**: í `C/G`, `D/F#`, `Am/F#` er tryggt að bassatónninn sé lægsti hljómandi tónninn.
- **Endurtekningar, húsmerki, coda og segno**: skörp vektortákn (`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.C.`, `Fine`). Raðir með efri táknum stækka sjálfkrafa og nærliggjandi hljómar fá gegnsæja efri fyllingu svo öll hljómanet haldi nákvæmlega sömu stærð.
- **100% vektor-PDF-stúdíó (mörg svæði)**: lifandi síðu-fyrir-síðu forskoðun, 0% rastra-/JPEG-suð, bættu við **mörgum Excel-svæðum** á sama blað eða aðskilin blöð, **jafnaðu svæði hvert við annað** eða við síðuspássíur, öll ISO / US / ANSI / ARCH-snið, blaðstærð löguð að vali, sérsniðin og samsett snið, 4 hliða spássíur og reitarammar.
- **85 viðmótstungumál**: fylgdu sjálfkrafa **tungumáli Excel**, **tungumáli stýrikerfis** eða veldu **handvirkt** (sjálfvirk enska sem varamál fyrir óstutt tungumál).
- **Sjálfvirkar uppfærslur**: athugar `version.json` í bakgrunni og setur upp uppfærslur með einum smelli (eða tengir á nýjasta uppsetningarforritið þegar manifest breytist).
- **Innbyggð afturköllun**: 15 skrefa saga sem endurheimtir innihald reita, raðarhæðir og dálkabreiddir.

---

## Uppsetning

Sæktu uppsetningarforritið fyrir þitt stýrikerfi frá [**GitHub Releases**](https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest).
Hvorki Node.js, staðbundinn þjónn né kerfisstjóraréttindi eru nauðsynleg.

### Windows (skrifborðs-Excel)

1. Sæktu **`ExcelChordDiagrams-Setup-win.exe`**.
2. Keyrðu uppsetningarforritið (ef Windows SmartScreen varar við óundirritaðri skrá: *Meiri upplýsingar → Keyra samt*).
3. Endurræstu Microsoft Excel.
4. Smelltu á **Chord Diagrams** á flipanum **Heim** (eða *Setja inn → Viðbætur → Forritaraviðbætur*).

**Fjarlægja**: *Stillingar Windows → Forrit → Excel Chord Diagrams (Excel Add-in) → Fjarlægja*.

### macOS (skrifborðs-Excel)

1. Sæktu **`ExcelChordDiagrams-Installer-macos.dmg`**.
2. Opnaðu `.dmg`, hægrismelltu á **`Install Excel Chord Diagrams.app`** → **Opna**.
3. Endurræstu Microsoft Excel.
4. Opnaðu **Setja inn → Viðbætur → Mínar viðbætur** (eða **Heim → Chord Diagrams**).

**Fjarlægja**: opnaðu `.dmg` og keyrðu **`Uninstall Excel Chord Diagrams.app`** (eða eyddu `~/Library/Containers/com.microsoft.Excel/Data/Documents/wef/excel-chord-diagrams.xml`) og endurræstu Excel.

### Excel á vefnum / Linux

1. Sæktu **`manifest.xml`** úr nýjustu útgáfu (eða beint frá `https://mykola-lyutenko.github.io/excel-chord-diagrams/manifest.xml`).
2. Opnaðu vinnubók í Excel á vefnum.
3. Farðu í **Heim → Viðbætur → Fleiri viðbætur → Mínar viðbætur → Hlaða upp minni viðbót** og veldu `manifest.xml`.

---

## Flýtileiðbeiningar

1. Sláðu inn hljóma eða hljómaganga í Excel-reiti (einn hljómur eða margir taktar í reit).
2. Opnaðu verkefnagluggann **Chord Diagrams** og veldu hljóðfæri og stillingu.
3. Veldu reitina eða allt lagablaðið (venjulegar fyrirsagnir eins og `INTRO` eða `VERSE` eru hunsaðar sjálfkrafa) og smelltu á **Breyta vali í hljómagrip**.
4. Smelltu á hvaða hljómreit sem er til að skipta um grip í **Reitaskoðara**, umrita tóntegund valsins (`-2`, `-1`, `+1`, `+2`) eða opna **Vektor-PDF-stúdíó**.

---

## Táknsetning

### Hljómar og hljómagangar

| Tákn | Merking |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Einn hljómur (alþjóðlegt `B`/`Bb` sjálfgefið; evrópskt `H`/`B` í Stillingum) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Skástrikshljómur (bassatónn alltaf lægstur) |
| `Am F C G` eða `\| Am \| F \| C \| G \|` | Hljómagangur í einum reit (`\|` teiknar brotna taktlínu) |

### Endurtekningar, húsmerki, coda og leiðsögn (alþjóðleg táknsetning)

| Tákn | Birt merki |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Upphafs-, loka- / tvöfalt endurtekningarmerki |
| `:\| x2` / `:\| ×3` / `:\| 4x` | Lokaendurtekning með fjölda skipta |
| `[1.]`, `[2.]`, `[1-2.]`, `1. Am7` | Húsmerki yfir hljómi |
| `Segno` eða `𝄋` | Segno-merki |
| `Coda` eða `𝄌` eða `⊕` | Coda-merki með skýringu |
| `To Coda` / `al Coda` / `→ Coda` | Stökk í Coda |
| `D.S.`, `D.S. al Coda`, `D.S. al Fine` | Aftur að Segno |
| `D.C.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | Aftur í upphaf og lok |

Táknum má bæta bæði **við hlið hljóma** (`Segno |: Cmaj9 C`, `[1.] Am7`, `G/B :| x2`, `G/B (To Coda)`) og í **sérstaka reiti** (`Coda`, `D.S. al Coda`, `|:`).

### Dæmi um lagablað í Excel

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

## Studd hljóðfæri

| Flokkur | Hljóðfæri |
| --- | --- |
| **Gítarar** | 6-strengja gítar (Standard, Eb, D, Drop D, Double Drop D, Drop C, DADGAD, Open G/D/E), 7-strengja klassískur (Open G), 7-strengja rafgítar, 8-strengja gítar, gítalele |
| **Þjóðlaga- / smáhljóðfæri** | Úkúlele (High-G, Low-G, D-stilling, barítón), mandólín / 4-strengja domra, 4-strengja tenórbanjó / búzúkí, 5-strengja banjó, 3-strengja domra, 3-strengja balalaika |
| **Bassar** | 4-strengja bassi, 5-strengja bassi |
| **Hljómborð** | Píanó / hljóðgervill (2-áttunda hljómborð með umhverfingum og raddfærslu) |

Stilltu einstaka strengi eða færðu alla stillinguna um ±½ tón beint í verkefnaglugganum.

---

## Vektor-PDF-stúdíó (mörg svæði)

Innbyggður PDF-útflutningur Excel og *Microsoft Print to PDF* endurþjappa reitamyndum í tapssamt JPEG, sem veldur sýnilegum göllum við línur.
**Vektor-PDF-stúdíó** býr til **100% vektor-PDF** beint úr SVG-grunneiningum og innfelldum TrueType-leturgerðum (engar rastramyndir, ekkert JPEG):

- **Mörg svæði á einni eða fleiri síðum**:
  - **+ Bæta við vali** og **+ Bæta við blaði** sækja fleiri svæði beint úr Excel á núverandi eða nýja PDF-síðu.
  - Hvert svæði hefur sjálfstæða jöfnun, kvarða, ramma, þema og marksíðu.
- **Hlutfallsleg jöfnun milli svæða**:
  - Þegar 2+ svæði deila síðu má festa hvert svæði miðað við annað: **fyrir neðan**, **fyrir ofan**, **hægra megin við**, **vinstra megin við** eða **skörun / ásjöfnun**.
  - Þverásjöfnun: **upphaf**, **miðja**, **endi** eða **samsvara stærð akkeris**.
  - Stillanlegt bil, nákvæm `X / Y` hliðrun og flýtiaðgerðir: **Stafla lóðrétt**, **Hlið við hlið**, **Dreifa lóðrétt / lárétt**.
- **Pappírsstærðir**:
  - **Laga að vali** (umlykur sjálfkrafa öll svæði á síðunni + spássíur)
  - **Allir ISO-staðlar**: `A0–A10`, `B0–B10`, `C0–C10`, `RA0–RA4`, `SRA0–SRA4`
  - **US-staðlar**: `US Letter`, `Legal`, `Tabloid/Ledger`, `Half Letter`, `Junior Legal`, `Executive`, `Government Letter`, `Folio`, `ANSI A–E`, `ARCH A–E / E1`
  - **Sérsniðin og samsett snið**: `mm / cm / in / pt`, margar arkir (`A4×3`), tengdar arkir (`A4 + A5`), blandaðir ásar og síðubundnar undantekningar
- **Spássíur, rammar og jöfnun**: 4 hliða spássíur, `3×3` síðujöfnun fyrir hverja blokk, rammar (engir / fínlegar reitalínur / Excel-rammar / hvort tveggja).

---

## Tungumál viðmóts og sjálfvirkar uppfærslur

- **Uppruni tungumáls** (*Stillingar → Tungumál viðmóts*):
  - **Fylgja tungumáli Excel** (sjálfgefið), **Fylgja tungumáli stýrikerfis** eða **Handvirkt** (85 tungumál).
  - Óstutt tungumál í Excel/stýrikerfi falla sjálfkrafa aftur á **ensku**.
  - Þegar rússneska greinist sem tungumál Excel/stýrikerfis býður gluggi upp á **úkraínsku**, **ensku** eða **tungumál lands notanda** (þegar stutt).
- **Sjálfvirkar uppfærslur** (*Stillingar → Sjálfvirkar uppfærslur*):
  - Athugar `version.json` sjálfkrafa við ræsingu.
  - Setur vefuppfærslur upp án truflunar (eða með **Uppfæra núna**); tengir beint á nýjasta uppsetningarforritið þegar manifest uppfærist.

---

## Staðbundin þróun og útgáfur

Krefst **Node.js 20+**.

```bash
npm install
npm test              # Keyra öll Vitest-próf
npm run dev           # Staðbundinn HTTPS-þróunarþjónn á https://localhost:3443
npm run build:pages   # Byggja stöðugan GitHub Pages-pakka + manifest.xml + version.json
```

### Birting nýrrar útgáfu

1. Hækkaðu útgáfunúmerið í `package.json`, gerðu commit og ýttu á `main` — GitHub Pages uppfærist sjálfkrafa.
2. Merktu með tagi og ýttu til að byggja og hengja `ExcelChordDiagrams-Setup-win.exe`, `ExcelChordDiagrams-Installer-macos.dmg`, `manifest.xml` og `SHA256SUMS.txt` við **GitHub Releases**:

```bash
git tag v1.1.0
git push origin v1.1.0
```

---

## Leyfi

Kóði: [MIT-leyfi](../../LICENSE).
Innfelldar PDF-leturgerðir (`Liberation Sans`): [SIL Open Font License 1.1](../../assets/fonts/OFL.txt).
