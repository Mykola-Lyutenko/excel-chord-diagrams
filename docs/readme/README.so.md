# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **[English](README.en.md)** | **Soomaali** | [Dhammaan 85-ka luqadood](../../README.md)

Kordhin Microsoft Excel ah oo qoraalka koordhyada, taxanaha koordhyada, iyo calaamadaha qaabka muusikada u beddela **jaantusyo koord oo si toos ah ugu dhex jira unugyada** — leh **Istuudiyaha 100% Vector PDF Qaybo Badan** oo madax-bannaan (wax rasterization ah ma leh, wax xumaansho JPEG ah ma leh, wax server dambe ah ma leh), **85 luqadood oo muuqaal ah**, iyo **cusboonaysiin toos ah**.

---

## Astaamaha

- **Si toos ah ugu dhex jira unugyada**: jaantusyadu waxay beddelaan qoraalka unugyada dhexdiisa (`LocalImage` / *Ku rid Unugga*) iyadoo leh hab-celin toos ah oo OOXML ah.
- **Laba-jiho Qoraal ⇄ Jaantus**: qoraalka asalka ah, qaababka qabashada la doortay, qufullada, aaladda muusikada, iyo hagaajinta codka waxaa lagu kaydiyaa `altText`-ga sawirka — ku celi qoraal, si toos ah u beddel codka jaantusyada, ama beddel qaabka qabashada waqti kasta.
- **15 aaladood oo muusiko ah + hagaajin cod oo gaar ah**: gitaarro 6/7/8-xadhig leh, guitalele, ukulele, mandolin, banjo 4/5-xadhig leh, baas 4/5-xadhig leh, domra, balalaika, iyo biyaano 2-octave ah. Wax ka beddel xadhig kasta goonidiisa ama u rari dhammaan hagaajinta codka ±½ tallaabo.
- **Hagaajinta kala guurka guud (algorithm-ka Viterbi)**: waxay doorataa taxanaha faraha ugu fudud ee taxanaha koordhyada oo dhan (unug dhexdiis iyo unugyada deriska la ah safka), oo ay ku jirto koordha furitaanka.
- **Noodka baaska ee adag ee koordhyada slash**: gudaha `C/G`, `D/F#`, `Am/F#`, noodka baaska waxaa la hubiyaa inuu yahay codka ugu hooseeya ee dhawaaqaya.
- **Calaamadaha ku-celcelinta, volta, coda, iyo segno**: calaamado vector ah oo cad (`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.C.`, `Fine`). Safafka leh calaamado sare si toos ah ayay u ballaadhaan koordhyada deriskuna waxay helaan bannaan sare oo hufan si dhammaan shabakadaha koordhyadu u yeeshaan cabbir isku mid ah.
- **Istuudiyaha 100% Vector PDF Qaybo Badan**: horudhac toos ah bog-bog, 0% buuqa raster/JPEG, ku dar **qaybo badan oo Excel ah** isla xaashida ama xaashiyo kala duwan, **u toosi qaybaha iyadoo la eegayo midba midka kale** ama geesaha bogga, dhammaan qaababka ISO / US / ANSI / ARCH, cabbirka xaashida ee ku habboon xulashada, qaababka gaarka ah iyo kuwa isku-dhafan, geesaha 4-ta dhinac, iyo xuduudaha unugyada.
- **85 luqadood oo muuqaal ah**: si toos ah u raac **luqadda Excel**, **luqadda nidaamka (OS)**, ama **gacan ku dooro** (ku noqosho toos ah Ingiriisi luqadaha aan la taageerin).
- **Cusboonaysiinta tooska ah**: waxay si qarsoon u hubisaa `version.json` waxayna ku dabaqdaa cusboonaysiinta hal gujin (ama waxay ku xidhaa rakibaha ugu dambeeyay marka manifest-ku isbeddelo).
- **Ka-noqosho ku dhex jirta**: taariikh 15-tallaabo ah oo soo celisa waxyaabaha ku jira unugga, dhererka safafka, iyo ballaca tiirarka.

---

## Rakibidda

Ka soo dejiso rakibaha nidaamkaaga hawlgalka [**GitHub Releases**](https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest).
Looma baahna Node.js, server maxalli ah, ama xuquuqda maamulaha.

### Windows (Excel-ka Desktop-ka)

1. Soo dejiso **`ExcelChordDiagrams-Setup-win.exe`**.
2. Furi rakibaha (haddii Windows SmartScreen ka digo fayl aan saxeexnayn: *Macluumaad dheeraad ah → Furi si kastaba*).
3. Dib u bilow Microsoft Excel.
4. Guji **Chord Diagrams** tab-ka **Home** (ama *Insert → Add-ins → Developer Add-ins*).

**Ka saarid**: *Windows Settings → Apps → Excel Chord Diagrams (Excel Add-in) → Uninstall*.

### macOS (Excel-ka Desktop-ka)

1. Soo dejiso **`ExcelChordDiagrams-Installer-macos.dmg`**.
2. Fur `.dmg`, midig ku guji **`Install Excel Chord Diagrams.app`** → **Open**.
3. Dib u bilow Microsoft Excel.
4. Fur **Insert → Add-ins → My Add-ins** (ama **Home → Chord Diagrams**).

**Ka saarid**: fur `.dmg` oo furi **`Uninstall Excel Chord Diagrams.app`** (ama tirtir `~/Library/Containers/com.microsoft.Excel/Data/Documents/wef/excel-chord-diagrams.xml`) ka dibna dib u bilow Excel.

### Excel-ka Webka / Linux

1. Soo dejiso **`manifest.xml`** sii-daynta ugu dambaysay (ama si toos ah uga soo dejiso `https://mykola-lyutenko.github.io/excel-chord-diagrams/manifest.xml`).
2. Ka fur buug-shaqo Excel-ka webka.
3. Tag **Home → Add-ins → More Add-ins → My Add-ins → Upload My Add-in** oo dooro `manifest.xml`.

---

## Bilowga Degdegga ah

1. Ku qor koordhyo ama taxane koordhyo ah unugyada Excel (hal koord ama dhowr bar unuggiiba).
2. Fur guddiga hawsha ee **Chord Diagrams** oo dooro aaladdaada muusikada iyo hagaajinta codka.
3. Dooro unugyada ama shaxda oo dhan (cinwaannada caadiga ah sida `INTRO` ama `VERSE` si toos ah ayaa loo iska dhaafaa) oo guji **U beddel xulashada jaantusyo**.
4. Guji unug koord kasta si aad ugu beddesho qaababka qabashada gudaha **Baaraha Unugga**, u beddesho codka xulashada (`-2`, `-1`, `+1`, `+2`), ama u furto **Istuudiyaha Vector PDF**.

---

## Qaab-qoraalka Muusikada

### Koordhyada iyo Taxanaha

| Qaab-qoraal | Macnaha |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Hal koord (Caalami `B`/`Bb` ahaan; Yurub `H`/`B` gudaha Dejinta) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Koord slash ah (noodka baaska si adag u ah kan ugu hooseeya) |
| `Am F C G` ama `\| Am \| F \| C \| G \|` | Taxane hal unug ku jira (`\|` waxay sawirtaa xariiq bar oo dhibco leh) |

### Ku-celcelinta, Volta, Coda iyo Hagidda (Qoraalka Caalamiga ah)

| Qaab-qoraal | Calaamad la Muujiyay |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Xariiqda ku-celcelinta bilowga / dhammaadka / labajibbaaran |
| `:\| x2` / `:\| ×3` / `:\| 4x` | Dhammaadka ku-celcelinta oo leh tirada ku-celcelinta |
| `[1.]`, `[2.]`, `[1-2.]`, `1. Am7` | Qaanso volta oo ka sarraysa koordha |
| `Segno` ama `𝄋` | Calaamad Segno |
| `Coda` ama `𝄌` ama `⊕` | Calaamad Coda oo leh magac |
| `To Coda` / `al Coda` / `→ Coda` | Tilmaanta booditaanka Coda |
| `D.S.`, `D.S. al Coda`, `D.S. al Fine` | Ku noqo Segno |
| `D.C.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | Ku noqo bilowga iyo dhammaadka |

Calaamaduhu waxay ka shaqeeyaan **dhinaca koordhyada** (`Segno |: Cmaj9 C`, `[1.] Am7`, `G/B :| x2`, `G/B (To Coda)`) iyo **unugyada gaarka ah** (`Coda`, `D.S. al Coda`, `|:`).

### Tusaale Xaashi Hees ah oo Excel ah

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

## Aaladaha Muusikada ee la Taageero

| Qaybta | Aaladaha |
| --- | --- |
| **Gitaarro** | Gitaar 6-Xadhig leh (Standard, Eb, D, Drop D, Double Drop D, Drop C, DADGAD, Open G/D/E), 7-Xadhig Kilaasik (Open G), 7-Xadhig Koronto, Gitaar 8-Xadhig leh, Guitalele |
| **Dhaqameed / Yar** | Ukulele (High-G, Low-G, D-tuning, Baritone), Mandolin / Domra 4-Xadhig leh, Tenor Banjo 4-Xadhig leh / Bouzouki, Banjo 5-Xadhig leh, Domra 3-Xadhig leh, Balalaika 3-Xadhig leh |
| **Baas** | Baas 4-Xadhig leh, Baas 5-Xadhig leh |
| **Kiiboodhyo** | Biyaano / Synth (kiiboodh 2-octave ah oo leh rogitaan iyo hagid cod) |

Hagaaji xadhkaha mid-mid ama u beddel dhammaan hagaajinta codka ±½ tallaabo si toos ah guddiga hawsha dhexdiisa.

---

## Istuudiyaha Vector PDF (Qaybo Badan)

Dhoofinta PDF ee ku dhex jirta Excel iyo *Microsoft Print to PDF* waxay dib u cadaadiyaan sawirrada unugyada iyagoo ka dhigaya JPEG tayo-dhicis leh, taas oo abuurta xumaansho muuqda hareeraha xariiqyada.
**Istuudiyaha Vector PDF** wuxuu soo saaraa **100% vector PDF** si toos ah uga yimaada qaybaha SVG iyo faraha TrueType ee ku dhex jira (wax sawir raster ah ma leh, wax JPEG ah ma leh):

- **Qaybo badan hal xaashi ama dhowr xaashi**:
  - **+ Ku dar Xulasho** iyo **+ Ku dar Xaashi** waxay qaybo dheeraad ah si toos ah uga qabtaan Excel iyagoo geynaya bogga hadda ama bog cusub oo PDF ah.
  - Qayb kasta waxay leedahay toosin, miisaan, xuduudo, mawduuc, iyo bog bartilmaameed oo u gaar ah.
- **Toosinta is-xidhiidhka ee u dhaxaysa qaybaha**:
  - Marka 2+ qaybood ay wadaagaan bog, ku xidh qayb kasta iyadoo la eegayo mid kale: **ka hooseeya**, **ka sarreeya**, **midigta**, **bidixda**, ama **is-dul-saarid / toosinta dhidibka**.
  - Toosinta dhidibka is-goysa: **bilowga**, **dhexda**, **dhammaadka**, ama **la sim cabbirka tixraaca**.
  - Masaafada la habayn karo, durkinta saxda ah ee `X / Y`, iyo falalka degdegga ah: **Is dul saar si taagan**, **Is dhinac dhig**, **U qaybi si taagan / si jiifa**
- **Qaababka warqadda**:
  - **Ku habboonow xulashada** (si toos ah ayuu u daboolaa dhammaan qaybaha bogga + geesaha)
  - **Dhammaan heerarka ISO**: `A0–A10`, `B0–B10`, `C0–C10`, `RA0–RA4`, `SRA0–SRA4`
  - **Heerarka US**: `US Letter`, `Legal`, `Tabloid/Ledger`, `Half Letter`, `Junior Legal`, `Executive`, `Government Letter`, `Folio`, `ANSI A–E`, `ARCH A–E / E1`
  - **Qaabab gaar ah iyo kuwo isku-dhafan**: `mm / cm / in / pt`, xaashiyo is-xiga (`A4×3`), xaashiyo la isku xidhay (`A4 + A5`), dhidibyo isku-dhafan, iyo habayn bog walba u gaar ah
- **Geesaha, xuduudaha iyo toosinta**: geesaha 4-ta dhinac, toosinta xaashida `3×3` baloog walba, xuduudo (xuduud la'aan / xariiqyada shabakadda oo khafiif ah / xuduudaha Excel / labadaba).

---

## Luqadda Muuqaalka iyo Cusboonaysiinta Tooska ah

- **Isha luqadda** (*Dejinta → Luqadda Muuqaalka*):
  - **Raac luqadda Excel** (caadiga ah), **Raac luqadda nidaamka (OS)**, ama **Gacan ku doorasho** (85 luqadood).
  - Luqadaha Excel/OS ee aan la taageerin si toos ah ayay ugu noqdaan **Ingiriisi**.
  - Marka Ruush lagu ogaado luqadda Excel/OS, fariin ayaa soo bandhigta **Yukreeniyaan**, **Ingiriisi**, ama **luqadda dalka isticmaalaha** (marka la taageero).
- **Cusboonaysiinta tooska ah** (*Dejinta → Cusboonaysiinta tooska ah*):
  - Si toos ah ayay u hubisaa `version.json` marka la bilaabo.
  - Waxay si habsami leh u dabaqdaa cusboonaysiinta webka (ama iyada oo loo marayo **Hadda cusboonaysii**); waxay si toos ah ugu xidhaa rakibaha ugu dambeeyay marka manifest-ku cusboonaado.

---

## Horumarinta Maxalliga ah iyo Sii-daynta

Waxay u baahan tahay **Node.js 20+**.

```bash
npm install
npm test              # Furi dhammaan imtixaannada Vitest
npm run dev           # Server-ka horumarinta HTTPS ee maxalliga ah ee https://localhost:3443
npm run build:pages   # Dhis xidhmada GitHub Pages + manifest.xml + version.json
```

### Daabacaadda Sii-dayn Cusub

1. Kordhi nooca gudaha `package.json`, samee commit, oo u riix `main` — GitHub Pages si toos ah ayuu u daabacaa.
2. Ku dheji calaamad (tag) oo riix si loo dhiso looguna lifaaqo `ExcelChordDiagrams-Setup-win.exe`, `ExcelChordDiagrams-Installer-macos.dmg`, `manifest.xml`, iyo `SHA256SUMS.txt` bogga **GitHub Releases**:

```bash
git tag v1.1.0
git push origin v1.1.0
```

---

## Shatiga

Koodhka: [Shatiga MIT](../../LICENSE).
Faraha PDF ee ku dhex jira (`Liberation Sans`): [SIL Open Font License 1.1](../../assets/fonts/OFL.txt).
