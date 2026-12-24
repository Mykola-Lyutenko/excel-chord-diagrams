# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **[English](README.en.md)** | **isiZulu** | [Zonke izilimi ezingu-85](../../README.md)

Isengezo se-Microsoft Excel esiguqula ukubhalwa kwamakhodi, ukulandelana kwamakhodi, nezimpawu zesakhiwo somculo kube **imidwebo yamakhodi efakwe ngqo ngaphakathi kwamaseli** — esine-**Situdiyo se-PDF yeVektha esingu-100% samabanga amaningi** esizimele (ayikho irasitha, awekho amaphutha e-JPEG, akukho seva yangemuva), **izilimi zokubonakalayo ezingu-85**, kanye **nokuvuselela okuzenzakalelayo**.

---

## Izici

- **Ifakwe ngqo ngaphakathi kwamaseli**: imidwebo ithatha indawo yombhalo ngaphakathi kwamaseli (`LocalImage` / *Beka Eselini*) ngokushintshela ngokuzenzakalelayo ku-OOXML uma kudingeka.
- **Okuya emaceleni amabili Ukubhalwa ⇄ Umdwebo**: umbhalo wokuqala, ukubamba amakhodi okukhethiwe, izikhiya, insimbi yomculo, nokushuna kugcinwa ku-`altText` yesithombe — buyisela kumbhalo, guqula iphimbo lemidwebo ngqo, noma shintsha ukubamba ikhodi noma nini.
- **Izinsimbi zomculo ezingu-15 + ukushuna okuzikhethelwe**: iziginci ezinezintambo ezingu-6/7/8, i-guitalele, i-ukulele, imandolini, i-banjo yezintambo ezingu-4/5, ibhesi yezintambo ezingu-4/5, i-domra, i-balalaika, nopiyano lwama-octave ama-2. Hlela noma iyiphi intambo ngokwayo noma gudluza ukushuna konke nge-±½ isinyathelo.
- **Ukulungiselelwa kokushintsha okubanzi (i-algorithm ye-Viterbi)**: ikhetha ukulandelana okushelelayo kweminwe kulo lonke ulandelano lwamakhodi (ngaphakathi kweseli kanye nakumaseli aseduze kumugqa), kuhlanganise nekhodi yokuqala.
- **Inothi lebhesi eliqinile kumakhodi anesileshi**: ku-`C/G`, `D/F#`, `Am/F#`, inothi lebhesi liqinisekisiwe ukuba yiphimbo eliphansi kakhulu elizwakalayo.
- **Izimpawu zokuphinda, ama-volta, ama-coda, ne-segno**: izimpawu zevektha ezicacile (`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.C.`, `Fine`). Imigqa enezimpawu ezingaphezulu ikhula ngokuzenzakalelayo futhi amakhodi angomakhelwane athola isikhala esibonisa ngale phezulu ukuze wonke amagridi amakhodi agcine usayizi ofanayo.
- **Isitudiyo se-PDF yeVektha esingu-100% samabanga amaningi**: ukubuka kuqala bukhoma ikhasi ngekhasi, 0% komsindo werasitha/we-JPEG, engeza **amabanga amaningi e-Excel** eshidini elifanayo noma emashidini ahlukene, **qondanisa amabanga maqondana namanye** noma imiphetho yekhasi, zonke izakhiwo ze-ISO / US / ANSI / ARCH, usayizi weshidi olingana nokukhethiwe, izakhiwo ezizikhethelwe nezihlanganisiwe, imiphetho emaceleni ama-4, nemingcele yamaseli.
- **Izilimi zokubonakalayo ezingu-85**: landela ngokuzenzakalelayo **ulimi lwe-Excel**, **ulimi lwesistimu (OS)**, noma khetha **ngesandla** (ukushintshela ngokuzenzakalelayo esiNgisini kwezilimi ezingasekelwe).
- **Ukuvuselela okuzenzakalelayo**: ihlola i-`version.json` ngemuva bese ifaka izibuyekezo ngokuchofoza okukodwa (noma ikhombe kusifaki sakamuva lapho i-manifest ishintsha).
- **Ukuhlehlisa okwakhelwe ngaphakathi**: umlando wezinyathelo ezingu-15 obuyisela okuqukethwe kweseli, ukuphakama kwemigqa, nobubanzi bamakholomu.

---

## Ukufakwa

Landa isifaki sohlelo lwakho lokusebenza ku-[**GitHub Releases**](https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest).
Akudingeki i-Node.js, iseva yendawo, noma amalungelo omlawuli.

### I-Windows (I-Excel Yedeskithophu)

1. Landa i-**`ExcelChordDiagrams-Setup-win.exe`**.
2. Qalisa isifaki (uma i-Windows SmartScreen ikuxwayisa ngefayela elingasayiniwe: *Ulwazi olwengeziwe → Qalisa noma kunjalo*).
3. Qalisa kabusha i-Microsoft Excel.
4. Chofoza **Chord Diagrams** kuthebhu ethi **Home** (noma *Insert → Add-ins → Developer Add-ins*).

**Ukukhipha**: *Izilungiselelo ze-Windows → Izinhlelo zokusebenza → Excel Chord Diagrams (Excel Add-in) → Khipha*.

### I-macOS (I-Excel Yedeskithophu)

1. Landa i-**`ExcelChordDiagrams-Installer-macos.dmg`**.
2. Vula i-`.dmg`, chofoza kwesokudla ku-**`Install Excel Chord Diagrams.app`** → **Open**.
3. Qalisa kabusha i-Microsoft Excel.
4. Vula **Insert → Add-ins → My Add-ins** (noma **Home → Chord Diagrams**).

**Ukukhipha**: vula i-`.dmg` bese uqalisa **`Uninstall Excel Chord Diagrams.app`** (noma susa `~/Library/Containers/com.microsoft.Excel/Data/Documents/wef/excel-chord-diagrams.xml`) bese uqalisa kabusha i-Excel.

### I-Excel yeWebhu / I-Linux

1. Landa i-**`manifest.xml`** ekukhululweni kwakamuva (noma ngqo ku-`https://mykola-lyutenko.github.io/excel-chord-diagrams/manifest.xml`).
2. Vula ibhuku lomsebenzi ku-Excel kuwebhu.
3. Yiya ku-**Home → Add-ins → More Add-ins → My Add-ins → Upload My Add-in** bese ukhetha i-`manifest.xml`.

---

## Ukuqala Okusheshayo

1. Thayipha amakhodi noma ukulandelana kwamakhodi kumaseli e-Excel (ikhodi eyodwa noma izigaba eziningi eselini ngalinye).
2. Vula iphaneli yemisebenzi ye-**Chord Diagrams** bese ukhetha insimbi yakho yomculo nokushuna.
3. Khetha amaseli noma lonke ishadi (izihloko ezivamile njenge-`INTRO` noma i-`VERSE` ziyazitshwa ngokuzenzakalelayo) bese uchofoza **Guqula okukhethiwe kube imidwebo**.
4. Chofoza noma yiliphi iseli lekhodi ukuze ushintshe ukubamba ikhodi ku-**Umhloli weseli**, uguqule iphimbo lokukhethiwe (`-2`, `-1`, `+1`, `+2`), noma uvule **Isitudiyo se-PDF yeVektha**.

---

## Isintaksi Yokubhalwa Komculo

### Amakhodi Nokulandelana Kwamakhodi

| Isintaksi | Incazelo |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Ikhodi eyodwa (Kwamazwe ngamazwe `B`/`Bb` njengokujwayelekile; KwaseYurophu `H`/`B` kuZilungiselelo) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Ikhodi enesileshi (inothi lebhesi liphansi kakhulu ngokuqinile) |
| `Am F C G` noma `\| Am \| F \| C \| G \|` | Ukulandelana kwamakhodi eselini elilodwa (`\|` idweba umugqa wamabha onamachashazi) |

### Izimpawu Zokuphinda, Ama-Volta, Ama-Coda Nokuzulazula (Ukubhalwa Kwamazwe Ngamazwe)

| Isintaksi | Uphawu Oluboniswayo |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Umugqa wokuphinda wokuqala / wokuphela / ophindwe kabili |
| `:\| x2` / `:\| ×3` / `:\| 4x` | Ukuphela kokuphinda okunenombolo yokuphinda |
| `[1.]`, `[2.]`, `[1-2.]`, `1. Am7` | Ubakaki we-volta ngaphezulu kwekhodi |
| `Segno` noma `𝄋` | Uphawu lwe-Segno |
| `Coda` noma `𝄌` noma `⊕` | Uphawu lwe-Coda olunelebula |
| `To Coda` / `al Coda` / `→ Coda` | Inkomba yokweqa ku-Coda |
| `D.S.`, `D.S. al Coda`, `D.S. al Fine` | Buyela ku-Segno |
| `D.C.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | Buyela ekuqaleni nokuphela |

Izimpawu zisebenza kokubili **eceleni kwamakhodi** (`Segno |: Cmaj9 C`, `[1.] Am7`, `G/B :| x2`, `G/B (To Coda)`) kanye **namaseli azimele** (`Coda`, `D.S. al Coda`, `|:`).

### Isibonelo Seshidi Lengoma Ku-Excel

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

## Izinsimbi Zomculo Ezisekelwayo

| Isigaba | Izinsimbi Zomculo |
| --- | --- |
| **Iziginci** | Isiginci Esinezintambo Ezingu-6 (Standard, Eb, D, Drop D, Double Drop D, Drop C, DADGAD, Open G/D/E), Esinezintambo Ezingu-7 Esendabuko (Open G), Esinezintambo Ezingu-7 Sikagesi, Isiginci Esinezintambo Ezingu-8, I-Guitalele |
| **Ezendabuko / Ezincane** | I-Ukulele (High-G, Low-G, D-tuning, Baritone), IMandolini / I-Domra Yezintambo Ezingu-4, I-Tenor Banjo Yezintambo Ezingu-4 / I-Bouzouki, I-Banjo Yezintambo Ezingu-5, I-Domra Yezintambo Ezingu-3, I-Balalaika Yezintambo Ezingu-3 |
| **Ibhesi** | Ibhesi Yezintambo Ezingu-4, Ibhesi Yezintambo Ezingu-5 |
| **Amakhibhodi** | Upiyano / I-Synth (ikhibhodi yama-octave ama-2 enezinguquko zokuma nokuhola kwephimbo) |

Shuna izintambo ngazinye noma uguqule ukushuna konke nge-±½ isinyathelo ngqo kuphaneli yemisebenzi.

---

## Isitudiyo se-PDF yeVektha (Amabanga Amaningi)

Ukuthekelisa kwe-PDF okwakhelwe ku-Excel ne-*Microsoft Print to PDF* kucindezela kabusha izithombe zamaseli kube yi-JPEG elahlekelwa ikhwalithi, okudala ukungacaci okubonakalayo ezungeze imigqa.
**Isitudiyo se-PDF yeVektha** sikhiqiza **ama-PDF evektha angu-100%** ngqo kusuka ezintweni ze-SVG namafonti e-TrueType afakiwe (azikho izithombe zerasitha, ayikho i-JPEG):

- **Amabanga amaningi eshidini elilodwa noma emashidini amaningi**:
  - **+ Engeza okukhethiwe** kanye **+ Engeza ishidi** zithatha amabanga engeziwe ngqo ku-Excel ziwafake ekhasini lamanje noma ekhasini elisha le-PDF.
  - Ibanga ngalinye linokuqondanisa, isikali, imingcele, itimu, nekhasi eliqondiwe elizimele.
- **Ukuqondanisa okuhlobene phakathi kwamabanga**:
  - Lapho amabanga ama-2+ ehlanganyela ikhasi, qondanisa noma yiliphi ibanga maqondana nelinye: **ngaphansi**, **ngaphezulu**, **ngakwesokudla**, **ngakwesokunxele**, noma **ukugqagqana / ukuqondanisa kwe-eksisi**.
  - Ukuqondanisa kwe-eksisi enqamulayo: **ekuqaleni**, **phakathi nendawo**, **ekugcineni**, noma **linganisa nosayizi webanga eliyisisekelo**.
  - Isikhala esilungisekayo, ukugudluka okucolekile kwe-`X / Y`, nezenzo ezisheshayo: **Beka ngokuma mpo**, **Beka eceleni kwelinye**, **Sabala ngokuma mpo / ngokuvundlile**
- **Izakhiwo zamaphepha**:
  - **Linganisa nokukhethiwe** (ilinganisa wonke amabanga ekhasini + imiphetho ngokuzenzakalelayo)
  - **Wonke amazinga e-ISO**: `A0–A10`, `B0–B10`, `C0–C10`, `RA0–RA4`, `SRA0–SRA4`
  - **Amazinga ase-US**: `US Letter`, `Legal`, `Tabloid/Ledger`, `Half Letter`, `Junior Legal`, `Executive`, `Government Letter`, `Folio`, `ANSI A–E`, `ARCH A–E / E1`
  - **Izakhiwo ezizikhethelwe nezihlanganisiwe**: `mm / cm / in / pt`, amashidi ahlanganiswe njengamathayili (`A4×3`), amashidi ahlanganisiwe (`A4 + A5`), ama-eksisi axubile, nokushintshwa kwekhasi ngalinye
- **Imiphetho, imingcele nokuqondanisa**: imiphetho emaceleni ama-4, ukuqondanisa kweshidi okungu-`3×3` ngebhulokhi ngayinye, imingcele (ayikho / imigqa yegridi elula / imingcele ye-Excel / kokubili).

---

## Ulimi Lokubonakalayo Nokuvuselela Okuzenzakalelayo

- **Umthombo wolimi** (*Izilungiselelo → Ulimi lokubonakalayo*):
  - **Landela ulimi lwe-Excel** (okujwayelekile), **Landela ulimi lwesistimu (OS)**, noma **Ngesandla** (izilimi ezingu-85).
  - Izilimi ze-Excel/OS ezingasekelwe zishintshela ngokuzenzakalelayo **esiNgisini**.
  - Lapho kutholakala isiRashiya njengolimi lwe-Excel/OS, umyalezo unikeza **isi-Ukraine**, **isiNgisi**, noma **ulimi lwezwe lomsebenzisi** (uma lusekelwa).
- **Ukuvuselela okuzenzakalelayo** (*Izilungiselelo → Ukuvuselela okuzenzakalelayo*):
  - Ihlola i-`version.json` ngokuzenzakalelayo lapho kuqalwa.
  - Ifaka izibuyekezo zewebhu ngaphandle kokuphazamiseka (noma nge-**Buyekeza manje**); ikhomba ngqo kusifaki sakamuva lapho i-manifest ibuyekezwa.

---

## Ukuthuthukiswa Kwasendaweni Nokukhululwa

Kudinga i-**Node.js 20+**.

```bash
npm install
npm test              # Qalisa zonke izivivinyo ze-Vitest
npm run dev           # Iseva yendawo ye-HTTPS ku-https://localhost:3443
npm run build:pages   # Yakha iphakethe elimile le-GitHub Pages + manifest.xml + version.json
```

### Ukushicilela Ukukhululwa Okusha

1. Khuphula inombolo yenguqulo ku-`package.json`, yenza i-commit, bese uphusha ku-`main` — i-GitHub Pages ifaka ngokuzenzakalelayo.
2. Faka ithegi bese uphusha ukuze wakhe futhi unamathisele i-`ExcelChordDiagrams-Setup-win.exe`, `ExcelChordDiagrams-Installer-macos.dmg`, `manifest.xml`, kanye ne-`SHA256SUMS.txt` ku-**GitHub Releases**:

```bash
git tag v1.1.0
git push origin v1.1.0
```

---

## Ilayisensi

Ikhodi: [Ilayisensi ye-MIT](../../LICENSE).
Amafonti e-PDF afakiwe (`Liberation Sans`): [SIL Open Font License 1.1](../../assets/fonts/OFL.txt).
