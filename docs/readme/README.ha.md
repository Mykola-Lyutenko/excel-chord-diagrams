# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **[English](README.en.md)** | **Hausa** | [Dukkan harsuna 85](../../README.md)

Ƙarin manhajar Microsoft Excel da ke mayar da rubutun kord, jerin kord, da alamomin tsarin kiɗa zuwa **zane-zanen kord da aka saka kai tsaye a cikin sel** — tare da **Studiyo na PDF mai Bekta 100% na Yankuna da Yawa** mai zaman kansa (babu rasterization, babu gurɓacewar JPEG, babu uwar garken baya), **shafin Audio** da ke ciki don kunna sauti na zahiri da fitar da **WAV / MP3 / MIDI**, **harsunan mu'amala 85**, da **sabuntawa ta atomatik**.

---

## Fasaloli

- **An saka kai tsaye a cikin sel**: zane-zane suna maye gurbin rubutu a cikin sel (`LocalImage` / *Saka a Cikin Sel*) tare da madadin OOXML ta atomatik.
- **Hanyoyi biyu Rubutu ⇄ Zane**: asalin rubutu, salon riƙo da aka zaɓa, makullai, kayan kiɗa, da daidaita sauti ana adana su a cikin `altText` na hoto — mayar zuwa rubutu, canza sautin zane-zane kai tsaye, ko sauya salon riƙo a kowane lokaci.
- **Kayan kiɗa 15 + daidaita sauti na musamman**: gita mai igiyoyi 6/7/8, guitalele, ukulele, mandolin, banjo mai igiyoyi 4/5, gita ta bas mai igiyoyi 4/5, domra, balalaika, da fiyano mai octave 2. Gyara kowace igiya daban-daban ko motsa dukkan sautin da ±½ mataki.
- **Inganta sauye-sauye gaba ɗaya (algorithm na Viterbi)**: yana zaɓar jerin yatsu mafi sauƙi a duk faɗin yankin da aka zaɓa bisa tsarin karatun harshen mu'amala mai aiki (LTR / RTL), gami da kord na farko.
- **Babban yatsa (`0`) a igiya ta 6**: zaɓin riƙo (yana kunne ta asali) na ɗora babban yatsa a kan wuyan gita a igiya ta 6 don sauƙin riƙon gita mai igiyoyi 6 (misali `D/F#`: `6→0`, `5–4` a buɗe, `3→1`, `2→3`, `1→2`).
- **Tsayayyen sautin bas don kord mai slash**: a cikin `C/G`, `D/F#`, `Am/F#`, sautin bas tabbas ne zai zama mafi ƙasƙancin sauti mai tashi.
- **Alamomin maimaitawa, volta, coda, da segno**: alamomin bekta masu kaifi (`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.S. con rep.`, `D.C.`, `D.C. con rep.`, `Fine`). Layuka masu alamomin sama suna faɗaɗa ta atomatik kuma kord makwabta suna samun sararin sama bayyananne don dukkan grid ɗin kord su riƙe girma ɗaya.
- **Kunna sauti da fitarwa (shafin Audio)**: yana kunna sel ɗin Excel da aka zaɓa (`sel 1 = bar 1`) yana kiyaye dukkan maimaitawa da tsalle-tsalle, tare da bankunan samfurin situdiyo na 48 kHz guda 10 da ke ciki, salon kaɗa kayan kiɗa masu fret (*strum*, *fingerpicking*, *single hit*, *arpeggio*), salon fiyano (*chord*, *arpeggio*, *broken chord* sau ɗaya ko mai maimaitawa), alamomin lokaci da tsawon lokacin kord masu daidaitawa, yanayin saurin samfurori 3, da fitarwa ba tare da intanet ba zuwa **WAV (16/24-bit)**, **MP3**, da **MIDI**.
- **Studiyo na PDF mai Bekta 100% na Yankuna da Yawa**: samfoti kai tsaye shafi bayan shafi, 0% gurɓacewar raster/JPEG, ƙara **yankunan Excel da yawa** a shafi ɗaya ko shafuka daban-daban, **daidaita yankuna dangane da juna** ko gefen shafi, dukkan tsare-tsaren ISO / US / ANSI / ARCH, girman shafi daidai da zaɓi, tsare-tsare na musamman da haɗaɗɗu, gefen shafi 4, da iyakokin sel.
- **Harsunan mu'amala 85**: bi **harshen Excel**, **harshen tsarin (OS)** ta atomatik, ko zaɓi **da hannu** (komawa Ingilishi ta atomatik don harsunan da ba a tallafawa ba).
- **Sabuntawa ta atomatik**: yana bincika `version.json` a bango kuma yana aiwatar da sabuntawa da dannawa ɗaya (ko haɗi zuwa sabon mai shigarwa lokacin da manifest ya canza).
- **Janyewa da ke ciki**: tarihin matakai 15 da ke dawo da abun cikin sel, tsayin layi, da faɗin ginshiƙai.

---

## Shigarwa

Sauke mai shigarwa don tsarin aikin na'urarka daga [**GitHub Releases**](https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest).
Ba a buƙatar Node.js, uwar garken gida, ko haƙƙin mai gudanarwa.

### Windows (Excel na Kwamfuta)

1. Sauke **`ExcelChordDiagrams-Setup-win.exe`**.
2. Kunna mai shigarwa (idan Windows SmartScreen ya yi gargaɗi game da fayil marar sa hannu: *Ƙarin bayani → Kunna ko ta yaya*).
3. Sake kunna Microsoft Excel.
4. Danna **Chord Diagrams** a shafin **Home** (ko *Insert → Add-ins → Developer Add-ins*).

**Cirewa**: *Windows Settings → Apps → Excel Chord Diagrams (Excel Add-in) → Uninstall*.

### macOS (Excel na Kwamfuta)

1. Sauke **`ExcelChordDiagrams-Installer-macos.dmg`**.
2. Buɗe `.dmg`, danna dama a kan **`Install Excel Chord Diagrams.app`** → **Open**.
3. Sake kunna Microsoft Excel.
4. Buɗe **Insert → Add-ins → My Add-ins** (ko **Home → Chord Diagrams**).

**Cirewa**: buɗe `.dmg` sannan ka kunna **`Uninstall Excel Chord Diagrams.app`** (ko goge `~/Library/Containers/com.microsoft.Excel/Data/Documents/wef/excel-chord-diagrams.xml`) sannan ka sake kunna Excel.

### Excel na Yanar Gizo / Linux

1. Sauke **`manifest.xml`** daga sabon saki (ko kai tsaye daga `https://mykola-lyutenko.github.io/excel-chord-diagrams/manifest.xml`).
2. Buɗe littafin aiki a cikin Excel a kan yanar gizo.
3. Je zuwa **Home → Add-ins → More Add-ins → My Add-ins → Upload My Add-in** sannan ka zaɓi `manifest.xml`.

---

## Fara Cikin Sauri

1. Rubuta kord ko jerin kord a cikin sel ɗin Excel (kord ɗaya ko bar da yawa a kowane sel).
2. Buɗe ɓangaren aiki na **Chord Diagrams** sannan ka zaɓi kayan kiɗanka da daidaita sauti.
3. Zaɓi sel ko dukkan jadawalin (kanun labarai na yau da kullum kamar `INTRO` ko `VERSE` ana ƙyale su ta atomatik) sannan ka danna **Mayar da zaɓi zuwa zane-zane**.
4. Danna kowane sel na kord don sauya salon riƙo a cikin **Mai binciken sel**, canza sautin zaɓi (`-2`, `-1`, `+1`, `+2`), ko buɗe **Studiyo na PDF mai Bekta**.
5. Koma zuwa shafin **Audio** don jin yankin da aka zaɓa, zaɓi salon strum, fingerpicking, ko kaɗa fiyano, daidaita alamar lokaci da tsawon lokacin kord na kowane sel, sannan ka fitar zuwa **WAV**, **MP3**, ko **MIDI**.

---

## Tsarin Rubutun Kiɗa

### Kord da Jerin Kord

| Tsari | Ma'ana |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Kord ɗaya (Na ƙasa da ƙasa `B`/`Bb` na asali; Na Turai `H`/`B` a cikin Saituna) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Kord mai slash (sautin bas tabbas mafi ƙasƙanci) |
| `Am F C G` ko `\| Am \| F \| C \| G \|` | Jerin kord a sel ɗaya (`\|` tana zana layin bar mai dige-dige) |
| `N.C.` / `%` (ko `𝄎`) | Hutun rashin kord / maimaita bar na baya a shafin Audio |

### Alamomin Maimaitawa, Volta, Coda da Jagora (Rubutun Ƙasa da Ƙasa)

| Tsari | Alamar da Ake Nunawa |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Layin maimaitawa na farko / ƙarshe / ninki biyu |
| `:\| x2` / `:\| ×3` / `:\| 4x` | Ƙarshen maimaitawa tare da adadin maimaitawa |
| `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `1. Am7` | Baka na volta a saman kord (gami da ƙarshe masu yawa da volta masu shige juna) |
| `Segno` ko `𝄋` | Alamar Segno |
| `Coda` ko `𝄌` ko `⊕` | Alamar Coda tare da suna |
| `To Coda` / `al Coda` / `→ Coda` | Alamar tsallakewa zuwa Coda |
| `D.S.`, `D.S. con rep.`, `D.S. al Coda`, `D.S. al Fine` | Komawa zuwa Segno (`con rep.` yana sake kunna maimaitawar ciki yayin komawa) |
| `D.C.`, `D.C. con rep.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | Komawa zuwa farko (`con rep.` tare da maimaitawa) da ƙarshe |

Alamomin suna aiki **tare da kord** (`Segno |: Cmaj9 C`, `[1.] Am7`, `G/B :| x2`, `G/B (To Coda)`) da kuma a cikin **sel masu zaman kansu** (`Coda`, `D.S. al Coda`, `|:`).

### Misalin Shafin Waƙa a Excel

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

## Kayan Kiɗa da Ake Tallafawa

| Rukuni | Kayan Kiɗa |
| --- | --- |
| **Gita** | Gita Mai Igiyoyi 6 (Standard, Eb, D, Drop D, Double Drop D, Drop C, DADGAD, Open G/D/E), Mai Igiyoyi 7 ta Gargajiya (Open G), Mai Igiyoyi 7 ta Lantarki, Gita Mai Igiyoyi 8, Guitalele |
| **Na Gargajiya / Ƙanana** | Ukulele (High-G, Low-G, D-tuning, Baritone), Mandolin / Domra Mai Igiyoyi 4, Tenor Banjo Mai Igiyoyi 4 / Bouzouki, Banjo Mai Igiyoyi 5, Domra Mai Igiyoyi 3, Balalaika Mai Igiyoyi 3 |
| **Bas** | Bas Mai Igiyoyi 4, Bas Mai Igiyoyi 5 |
| **Kibod** | Fiyano / Synth (kibod mai octave 2 mai iyo da aka kafa kan `C/F`, riƙon hannu 1 har zuwa sauti 5 a cikin tazarar 9th, juyin slash na gaskiya, da jagorar sauti) |

Daidaita kowace igiya daban-daban ko canza dukkan sautin da ±½ mataki kai tsaye a cikin ɓangaren aiki.

---

## Studiyo na PDF mai Bekta (Yankuna da Yawa)

Fitar da PDF da ke cikin Excel da *Microsoft Print to PDF* suna sake matse hotunan sel zuwa JPEG mai rage inganci, wanda ke haifar da gurɓacewa a kusa da layuka.
**Studiyo na PDF mai Bekta** yana ƙirƙirar **PDF mai bekta 100%** kai tsaye daga sifofin SVG da haruffan TrueType da aka saka (babu hotunan raster, babu JPEG):

- **Yankuna da yawa a shafi ɗaya ko shafuka da yawa**:
  - **+ Ƙara Zaɓi** da **+ Ƙara Shafin Aiki** suna ɗaukar ƙarin yankuna kai tsaye daga Excel zuwa shafin yanzu ko sabon shafin PDF.
  - Kowanne yanki yana da nasa daidaitawa, sikeli, iyakoki, jigo, da shafin manufa.
- **Daidaita tsakanin yankuna**:
  - Lokacin da yankuna 2+ ke raba shafi, haɗa kowane yanki dangane da wani: **ƙasan**, **saman**, **daman**, **hagun**, ko **rufewa / daidaita layin axis**.
  - Daidaita layin axis mai giciye: **farko**, **tsakiya**, **ƙarshe**, ko **daidaita girman turaku**.
  - Tazara mai daidaitawa, motsawar `X / Y` mai kyau, da ayyukan gaggawa: **Jera a tsaye**, **Gefen juna**, **Rarraba a tsaye / a kwance**.
- **Girman takarda**:
  - **Daidaita da zaɓi** (yana ɗaukar dukkan yankunan da ke shafin + gefen shafi ta atomatik)
  - **Dukkan ƙa'idodin ISO**: `A0–A10`, `B0–B10`, `C0–C10`, `RA0–RA4`, `SRA0–SRA4`
  - **Ƙa'idodin US**: `US Letter`, `Legal`, `Tabloid/Ledger`, `Half Letter`, `Junior Legal`, `Executive`, `Government Letter`, `Folio`, `ANSI A–E`, `ARCH A–E / E1`
  - **Tsare-tsare na musamman da haɗaɗɗu**: `mm / cm / in / pt`, shafuka masu jeri (`A4×3`), shafuka haɗaɗɗu (`A4 + A5`), gaurayen axis, da sauye-sauyen kowane shafi
- **Gefen shafi, iyakoki da daidaitawa**: gefen shafi 4, daidaitawar shafi `3×3` ga kowane tubali, iyakoki (babu / layukan grid masu laushi / iyakokin Excel / duka biyu).

---

## Kunna Sauti da Fitarwa (Shafin Audio)

Shafin **Audio** na musamman yana kunna sel ɗin Excel da aka zaɓa (duka zane-zanen da aka juya suna amfani da ainihin salon riƙo da daidaita sautin da aka adana, da kuma rubutun kord na yau da kullum) kuma yana fitar da fayilolin sauti gaba ɗaya ba tare da intanet ba kuma ba tare da uwar garken baya ba:

- **Sel 1 = bar 1, salon kowane sel da warware tsarin kiɗa**:
  - **Sauri da Alamar Lokaci** da **Salon Kaɗawa** suna aiki kamar tsarin rubutun sel na Excel: suna shafar dukkan zaɓin, sel guda ɗaya, ko kowane ɓangare na bar (a cikin Excel ko a kan layin lokaci ta hanyar danna, `Shift`, `Ctrl`, ko danna kanun sashe), kuma kowane sel yana riƙe da nasa BPM, alamar lokaci, rarraba tsawon kord (`3 + 1`, da sauransu), da salon kaɗawa.
  - Yana warware maimaitawa (`|: ... :|`, `xN`), volta masu ƙarshe da yawa da masu shige juna (`[1-2.]`, `[1.]`, `[2.] :|`, `[3.]`), `Segno`, `Coda`, `To Coda`, `D.S.` / `D.S. con rep.`, `D.C.` / `D.C. con rep.`, `Fine`, hutu (`N.C.`), da maimaitawar bar na simile (`%`) ta atomatik.
  - Yana goyan bayan alamomin lokaci masu daidaitawa (`4/4`, `3/4`, `2/4`, `6/8`, `12/8`, `5/4`, `7/8`, na musamman), gudu (`BPM`), metronome, da haskaka bar na yanzu kai tsaye.
- **Salon kaɗa kayan kiɗa masu fret**:
  - **Strum** — saitunan da ke ciki da editan grid na matakai (`↓`, `↓s`, `↑`, `✕`, `B`, hana sauti).
  - **Fingerpicking** — editan matrix na aikin igiyoyi (`1`, `2`, `3`, `B2`, `B`).
  - **Bugu** ko **Arpeggio** — sau ɗaya a farkon kord **ko yana maimaitawa a tsawon lokacin rhythm da aka zaɓa** (`1/1`, `1/2.`, `1/2`, `1/4.`, `1/4`, `1/8.`, `1/8`, `1/8T`, `1/16`), tare da hanya da lokacin birgima masu daidaitawa.
- **Salon kaɗa fiyano**:
  - **Block chord**, **Arpeggio**, ko **Broken chord** (editan matrix na sauti).
  - Kowanne yanayi yana kunnawa ko dai **sau ɗaya a farkon kowane kord** ko **yana maimaitawa a tsawon lokacin rhythm da aka zaɓa** (duka, rabi, kwata, takwas, mai digo, da tsawon lokacin triplet).
- **Samfuran situdiyo na 48 kHz da saurin samfura mai daidaitawa**:
  - Bankunan samfurin situdiyo na 48 kHz guda 10 da ke ciki (gita ta ƙarfe da nailan, gita ta lantarki, ukulele, bas, babban fiyano, fiyano na lantarki, harp/mai tsinke) + na'urar haɗa sauti ta madadi mara jinkiri.
  - **Yanayin saurin samfurori kai tsaye guda 3**: **Auto** (`48 kHz` tare da komawa ta atomatik zuwa saurin tsarin direban OS), **System**, da **Manual** (tare da komawa cikin aminci zuwa saurin tsarin idan direban sautin OS ya ƙi saurin da aka nema).
- **Fitar da fayilolin sauti ba tare da intanet ba**:
  - Fitarwa da dannawa ɗaya zuwa **WAV** (`16-bit` / `24-bit PCM` tare da saurin samfurori mai zaɓi), **MP3** (`128 / 192 / 256 / 320 kbps`), da **MIDI** (`.mid`).

---

## Harshen Mu'amala da Sabuntawa ta Atomatik

- **Asalin harshe** (*Saituna → Harshen mu'amala*):
  - **Bi harshen Excel** (na asali), **Bi harshen tsarin (OS)**, ko **Da hannu** (harsuna 85).
  - Harsunan Excel/OS da ba a tallafawa ba suna komawa **Ingilishi** ta atomatik.
  - Lokacin da aka gano Rashanci a matsayin harshen Excel/OS, wani saƙo yana ba da zaɓin **Yukreniyanci**, **Ingilishi**, ko **harshen ƙasar mai amfani** (idan ana tallafawa).
- **Sabuntawa ta atomatik** (*Saituna → Sabuntawa ta atomatik*):
  - Yana bincika `version.json` ta atomatik yayin kunnawa.
  - Yana aiwatar da sabuntawar yanar gizo cikin sauƙi (ko ta **Sabunta yanzu**); yana haɗawa kai tsaye zuwa sabon mai shigarwa lokacin da manifest ya sabunta.

---

## Haɓakawa a Gida da Saki

Yana buƙatar **Node.js 20+**.

```bash
npm install
npm test              # Gudanar da dukkan gwaje-gwajen Vitest
npm run dev           # Uwar garken haɓakawa ta HTTPS a gida a https://localhost:3443
npm run build:pages   # Gina fakitin GitHub Pages + manifest.xml + version.json
```

### Buga Sabon Saki

1. Ƙara lambar siga a cikin `package.json`, yi commit, kuma tura zuwa `main` — GitHub Pages zai tura ta atomatik.
2. Saka alama (tag) kuma tura don gina da haɗa `ExcelChordDiagrams-Setup-win.exe`, `ExcelChordDiagrams-Installer-macos.dmg`, `manifest.xml`, da `SHA256SUMS.txt` zuwa **GitHub Releases**:

```bash
git tag v1.4.0
git push origin v1.4.0
```

---

## Lasisi

Lamba: [Lasisi na MIT](../../LICENSE).
Haruffan PDF da aka saka (`Liberation Sans`): [SIL Open Font License 1.1](../../assets/fonts/OFL.txt).
Samfuran sautin situdiyo: CC0 1.0 Public Domain & `jlearman.jRhodes3c` (CC BY 4.0) — duba [assets/samples/LICENSES.md](../../assets/samples/LICENSES.md).
