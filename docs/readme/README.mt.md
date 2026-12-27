# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **[English](README.en.md)** | **Malti** | [Il-85 lingwa kollha](../../README.md)

Add-in għal Microsoft Excel li jikkonverti n-notazzjoni tal-akkordi, il-progressjonijiet u s-sinjali tal-forma mużikali f'**dijagrammi tal-akkordi mdaħħla direttament ġewwa ċ-ċelloli** — b'**Studjo PDF Vettorjali b'Firxiet Multipli 100%** indipendenti (ebda rasterizzazzjoni, ebda artefatti JPEG, ebda backend), **tab Audio** integrat għal daqq realistiku u esportazzjoni **WAV / MP3 / MIDI**, **85 lingwa tal-interfaċċa**, u **aġġornament awtomatiku**.

---

## Karatteristiċi

- **Imdaħħla direttament ġewwa ċ-ċelloli**: id-dijagrammi jissostitwixxu t-test ġewwa ċ-ċelloli (`LocalImage` / *Poġġi fiċ-Ċellola*) b'alternattiva OOXML awtomatika.
- **Notazzjoni ⇄ Dijagramma f'żewġ direzzjonijiet**: it-test oriġinali, il-pożizzjonijiet magħżula, il-lokkijiet, l-istrument u l-intunazzjoni jinħażnu fl-attribut `altText` tal-immaġni — erġa' lura għat-test, ittrasponi d-dijagrammi direttament, jew biddel il-pożizzjonijiet fi kwalunkwe ħin.
- **15-il strument + intunazzjonijiet personalizzati**: kitarri b'6/7/8 kordi, guitalele, ukulele, mandolina, banjo b'4/5 kordi, kitarra baxxa b'4/5 kordi, domra, balalaika, u pjanu b'2 ottavi. Editja kull korda individwalment jew mexxi l-intunazzjoni kollha b'±½ ton.
- **Ottimizzazzjoni globali tat-tranżizzjonijiet (algoritmu Viterbi)**: jagħżel l-aktar sekwenza fluwida tas-swaba' tul il-firxa magħżula kollha fl-ordni tal-qari tal-lingwa attiva tal-interfaċċa (LTR / RTL), inkluż l-akkord tal-ftuħ.
- **Is-saba' l-kbir (`0`) fuq is-6 korda**: qabda fakultattiva (attivata b'mod awtomatiku) bis-saba' l-kbir fuq l-għonq għas-6 korda għal pożizzjonijiet ergonomiċi fuq kitarra b'6 kordi (eż. `D/F#`: `6→0`, `5–4` miftuħin, `3→1`, `2→3`, `1→2`).
- **Nota baxxa stretta għal akkordi slash**: f'`C/G`, `D/F#`, `Am/F#`, in-nota tal-baxx hija garantita li tkun l-aktar ħoss baxx.
- **Ripetizzjonijiet, volti, kodi u segno**: sinjali vettorjali ċari (`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.S. con rep.`, `D.C.`, `D.C. con rep.`, `Fine`). Ringieli b'sinjali ta' fuq jikbru awtomatikament u l-akkordi ta' ħdejhom jirċievu spazju trasparenti fuq sabiex il-grilji kollha tal-akkordi jżommu l-istess daqs.
- **Daqq u esportazzjoni tal-awdjo (tab Audio)**: idoqq iċ-ċelloli magħżula ta' Excel (`1 cell = 1 measure`) filwaqt li jirrispetta r-ripetizzjonijiet u l-qabżiet kollha, b'10 banek ta' kampjuni tal-istudjo ta' `48 kHz` integrati, stili ta' daqq għal strumenti bil-kordi (*strum*, *fingerpicking*, *single hit*, *arpeggio*), stili tal-pjanu (*chord*, *arpeggio*, *broken chord* darba jew ripetuti), marki tal-ħin u tulijiet tal-akkordi konfigurabbli, 3 modi ta' rata tal-kampjunar, u esportazzjoni offline għal **WAV (`16-bit` / `24-bit`)**, **MP3**, u **MIDI**.
- **Studjo PDF Vettorjali b'Firxiet Multipli 100%**: previżjoni diretta paġna b'paġna, 0% storbju raster/JPEG, żid **firxiet multipli ta' Excel** fuq l-istess folja jew folji separati, **allinja firxiet relattivament għal xulxin** jew għall-marġnijiet tal-paġna, il-formati kollha ISO / US / ANSI / ARCH, daqs tal-folja adattat għall-għażla, formati personalizzati u kkombinati, marġnijiet fuq l-4 naħat, u borduri taċ-ċelloli.
- **85 lingwa tal-interfaċċa**: segwi awtomatikament il-**lingwa ta' Excel**, il-**lingwa tas-sistema operattiva**, jew agħżel **manwalment** (ritorn awtomatiku għall-Ingliż għal lingwi mhux appoġġjati).
- **Aġġornament awtomatiku**: jiċċekkja `version.json` fl-isfond u japplika l-aġġornamenti bi klikk waħda (jew jipprovdi ħolqa għall-aħħar installatur meta jinbidel il-manifest).
- **Treġġigħ lura integrat**: storja ta' 15-il pass li tirrestawra l-kontenut taċ-ċelloli, l-għoli tar-ringieli u l-wisa' tal-kolonni.

---

## Installazzjoni

Niżżel l-installatur għas-sistema operattiva tiegħek minn [**GitHub Releases**](https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest).
Ebda Node.js, server lokali jew drittijiet ta' amministratur mhumiex meħtieġa.

### Windows (Excel tad-Desktop)

1. Niżżel **`ExcelChordDiagrams-Setup-win.exe`**.
2. Mexxi l-installatur (jekk Windows SmartScreen iwissi dwar fajl mhux iffirmat: *Aktar informazzjoni → Mexxi xorta waħda*).
3. Erġa' ibda Microsoft Excel.
4. Ikklikkja **Chord Diagrams** fit-tab **Home** (jew *Daħħal → Add-ins → Developer Add-ins*).

**Diżinstallazzjoni**: *Issettjar ta' Windows → Apps → Excel Chord Diagrams (Excel Add-in) → Iddiżinstalla*.

### macOS (Excel tad-Desktop)

1. Niżżel **`ExcelChordDiagrams-Installer-macos.dmg`**.
2. Iftaħ il-`.dmg`, ikklikkja bil-lemin fuq **`Install Excel Chord Diagrams.app`** → **Iftaħ**.
3. Erġa' ibda Microsoft Excel.
4. Iftaħ **Daħħal → Add-ins → L-Add-ins Tiegħi** (jew **Home → Chord Diagrams**).

**Diżinstallazzjoni**: iftaħ il-`.dmg` u mexxi **`Uninstall Excel Chord Diagrams.app`** (jew neħħi `~/Library/Containers/com.microsoft.Excel/Data/Documents/wef/excel-chord-diagrams.xml`) u erġa' ibda Excel.

### Excel fuq il-Web / Linux

1. Niżżel **`manifest.xml`** mill-aħħar verżjoni (jew direttament minn `https://mykola-lyutenko.github.io/excel-chord-diagrams/manifest.xml`).
2. Iftaħ workbook f'Excel fuq il-web.
3. Mur fuq **Home → Add-ins → Aktar Add-ins → L-Add-ins Tiegħi → Tella' l-Add-in Tiegħi** u agħżel `manifest.xml`.

---

## Bidu Rapidu

1. Ittajpja akkordi jew progressjonijiet fiċ-ċelloli ta' Excel (akkord wieħed jew diversi battuti għal kull ċellola).
2. Iftaħ il-pannell tal-kompiti **Chord Diagrams** u agħżel l-istrument u l-intunazzjoni tiegħek.
3. Agħżel iċ-ċelloli jew il-folja kollha (titli sempliċi bħal `INTRO` jew `VERSE` jiġu injorati awtomatikament) u kklikkja **Ikkonverti l-għażla f'dijagrammi**.
4. Ikklikkja kwalunkwe ċellola ta' akkord biex tbiddel il-pożizzjonijiet fl-**Spettur taċ-Ċellola**, tittrasponi l-għażla (`-2`, `-1`, `+1`, `+2`), jew tiftaħ l-**Studjo PDF Vettorjali**.
5. Aqleb għat-tab **Audio** biex tisma' l-firxa magħżula, tagħżel akkumpanjament bi strumming, fingerpicking jew pjanu, taġġusta l-marka tal-ħin u t-tulijiet tal-akkordi għal kull ċellola, u tesporta għal **WAV**, **MP3**, jew **MIDI**.

---

## Sintassi tan-Notazzjoni

### Akkordi u Progressjonijiet

| Sintassi | Tifsira |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Akkord wieħed (Internazzjonali `B`/`Bb` b'mod awtomatiku; Ewropea `H`/`B` fl-Issettjar) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Akkord slash (in-nota tal-baxx strettament l-aktar baxxa) |
| `Am F C G` jew `\| Am \| F \| C \| G \|` | Progressjoni f'ċellola waħda (`\|` tpinġi linja tal-battuta bit-tikek) |
| `N.C.` / `%` (jew `𝄎`) | Pawża mingħajr akkord / irrepeti l-battuta preċedenti fit-tab Audio |

### Ripetizzjonijiet, Volti, Kodi u Navigazzjoni (Notazzjoni Internazzjonali)

| Sintassi | Sinjal Riprodot |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Linja ta' ripetizzjoni fil-bidu / fit-tmiem / doppja |
| `:\| x2` / `:\| ×3` / `:\| 4x` | Tmiem ta' ripetizzjoni bin-numru ta' ripetizzjonijiet |
| `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `1. Am7` | Parentesi tal-volta fuq l-akkord (inklużi volti b'ħafna tmiem u mdaħħla f'xulxin) |
| `Segno` jew `𝄋` | Sinjal Segno |
| `Coda` jew `𝄌` jew `⊕` | Sinjal Coda b'tikketta |
| `To Coda` / `al Coda` / `→ Coda` | Indikazzjoni ta' qabża lejn il-Coda |
| `D.S.`, `D.S. con rep.`, `D.S. al Coda`, `D.S. al Fine` | Ritorn għas-Segno (`con rep.` jerġa' jdoqq ir-ripetizzjonijiet ta' ġewwa mar-ritorn) |
| `D.C.`, `D.C. con rep.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | Ritorn għall-bidu (`con rep.` bir-ripetizzjonijiet) u t-tmiem |

Is-sinjali jaħdmu kemm **flimkien mal-akkordi** (`Segno |: Cmaj9 C`, `[1.] Am7`, `G/B :| x2`, `G/B (To Coda)`) kif ukoll f'**ċelloli waħedhom** (`Coda`, `D.S. al Coda`, `|:`).

### Eżempju ta' Folja ta' Kanzunetta f'Excel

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

## Strumenti Appoġġjati

| Kategorija | Strumenti |
| --- | --- |
| **Kitarri** | Kitarra b'6 Kordi (Standard, Eb, D, Drop D, Double Drop D, Drop C, DADGAD, Open G/D/E), Klassika b'7 Kordi (Open G), Elettrika b'7 Kordi, Kitarra bi 8 Kordi, Guitalele |
| **Folk / Żgħar** | Ukulele (High-G, Low-G, D-tuning, Baritonu), Mandolina / Domra b'4 Kordi, Banjo Tenor b'4 Kordi / Bouzouki, Banjo b'5 Kordi, Domra bi 3 Kordi, Balalaika bi 3 Kordi |
| **Baxx** | Baxx b'4 Kordi, Baxx b'5 Kordi |
| **Tastieri** | Pjanu / Sintetizzatur (tastiera b'2 ottavi f'wiċċ l-ilma ankrata fuq `C/F`, pożizzjonijiet b'id waħda sa 5 noti f'firxa ta' disa', inverżjonijiet slash veri u voice leading) |

Intuna kordi individwali jew ittrasponi l-intunazzjoni kollha b'±½ ton direttament fil-pannell tal-kompiti.

---

## Studjo PDF Vettorjali (Firxiet Multipli)

L-esportazzjoni integrata tal-PDF ta' Excel u *Microsoft Print to PDF* jerġgħu jikkompressaw l-immaġnijiet taċ-ċelloli f'JPEG b'telf ta' kwalità, u joħolqu artefatti viżibbli madwar il-linji.
L-**Studjo PDF Vettorjali** jiġġenera **PDFs 100% vettorjali** direttament minn elementi SVG u fonts TrueType integrati (ebda immaġni raster, ebda JPEG):

- **Firxiet multipli fuq folja waħda jew diversi folji**:
  - **+ Żid Għażla** u **+ Żid Folja** jaqbdu firxiet addizzjonali direttament minn Excel fuq il-paġna PDF kurrenti jew waħda ġdida.
  - Kull firxa għandha allinjament, skala, borduri, tema u paġna destinatarja indipendenti.
- **Allinjament relattiv bejn firxiet**:
  - Meta 2+ firxiet jaqsmu paġna, ankra kwalunkwe firxa relattivament għal oħra: **taħt**, **fuq**, **fuq il-lemin**, **fuq ix-xellug**, jew **trikib / allinjament tal-assi**.
  - Allinjament tal-assi trasversali: **bidu**, **ċentru**, **tmiem**, jew **qabbel id-daqs tal-ankraġġ**.
  - Spazju konfigurabbli, spostament fin `X / Y`, u azzjonijiet rapidi: **Poġġi vertikalment**, **Ġenb ma' ġenb**, **Qassam vert. / orizz.**
- **Formati tal-karta**:
  - **Adatta għall-għażla** (jiġbor awtomatikament il-firxiet kollha fuq il-paġna + marġnijiet)
  - **L-istandards kollha ISO**: `A0–A10`, `B0–B10`, `C0–C10`, `RA0–RA4`, `SRA0–SRA4`
  - **Standards US**: `US Letter`, `Legal`, `Tabloid/Ledger`, `Half Letter`, `Junior Legal`, `Executive`, `Government Letter`, `Folio`, `ANSI A–E`, `ARCH A–E / E1`
  - **Formati personalizzati u kkombinati**: `mm / cm / in / pt`, folji f'madum (`A4×3`), folji magħquda (`A4 + A5`), assi mħallta, u aġġustamenti għal kull paġna
- **Marġnijiet, borduri u allinjament**: marġnijiet fuq 4 naħat, allinjament tal-folja `3×3` għal kull blokka, borduri (mingħajr / linji fini tal-grilja / borduri ta' Excel / it-tnejn).

---

## Daqq u Esportazzjoni tal-Awdjo (Tab Audio)

It-tab dedikat **Audio** jdoqq iċ-ċelloli magħżula ta' Excel (kemm dijagrammi kkonvertiti li jużaw il-pożizzjonijiet u l-intunazzjoni eżatti maħżuna tagħhom, kif ukoll test sempliċi tal-akkordi) u jesporta fajls tal-awdjo kompletament offline mingħajr ebda backend:

- **1 ċellola = 1 battuta, stil għal kull ċellola u żvolġiment tal-forma mużikali**:
  - **Tempo u Indikazzjoni tal-Ħin** u **Stil ta' Daqq** jaħdmu bħall-ifformattjar taċ-ċelloli f'Excel: japplikaw għall-għażla kollha, għal ċellola waħda, jew għal kwalunkwe subsett ta' battuti (f'Excel jew fil-kronoloġija permezz ta' klikk, `Shift`, `Ctrl`, jew klikk fuq intestatura ta' taqsima), u kull ċellola żżomm il-BPM, l-indikazzjoni tal-ħin, il-qasma tat-tul tal-akkordi (`3 + 1`, eċċ.), u l-istil ta' daqq tagħha stess.
  - Jiżvolġi awtomatikament ir-ripetizzjonijiet (`|: ... :|`, `xN`), volti b'ħafna tmiem u mdaħħla f'xulxin (`[1-2.]`, `[1.]`, `[2.] :|`, `[3.]`), `Segno`, `Coda`, `To Coda`, `D.S.` / `D.S. con rep.`, `D.C.` / `D.C. con rep.`, `Fine`, pawżi (`N.C.`), u ripetizzjonijiet tal-battuta simile (`%`).
  - Jappoġġja marki tal-ħin konfigurabbli (`4/4`, `3/4`, `2/4`, `6/8`, `12/8`, `5/4`, `7/8`, personalizzat), tempo (`BPM`), metronomu, u enfasizzar dirett tal-battuta kurrenti.
- **Stili ta' daqq għal strumenti bil-kordi**:
  - **Strum** — presets integrati u editur tal-grilja tal-passi (`↓`, `↓s`, `↑`, `✕`, `B`, sieket).
  - **Fingerpicking** — editur tal-matriċi tar-rwoli tal-kordi (`1`, `2`, `3`, `B2`, `B`).
  - **Daqqa** jew **Arpeġġju** — jindaqq darba fil-bidu tal-akkord **jew jirrepeti b'tul ritmiku magħżul** (`1/1`, `1/2.`, `1/2`, `1/4.`, `1/4`, `1/8.`, `1/8`, `1/8T`, `1/16`), b'direzzjoni u ħin tar-roll konfigurabbli.
- **Stili ta' daqq tal-pjanu**:
  - **Block chord**, **Arpeggio**, jew **Broken chord** (editur tal-matriċi tal-ilħna).
  - Kull mod jindaqq jew **darba fil-bidu ta' kull akkord** jew **jirrepeti b'tul ritmiku magħżul** (tulijiet sħaħ, nofs, kwart, tmienja, bit-tikka, u triplet).
- **Kampjuni tal-istudjo ta' `48 kHz` u rata tal-kampjunar konfigurabbli**:
  - 10 banek ta' kampjuni tal-istudjo ta' `48 kHz` integrati (kitarri akustiċi tal-azzar u tan-najlon, kitarra elettrika, ukulele, baxx, grand piano, pjanu elettriku, arpa/strumenti maqtugħa) + sintetizzatur ta' riżerva b'latenza żero.
  - **3 modi tar-rata tal-kampjunar diretta**: **Auto** (`48 kHz` b'ritorn awtomatiku għar-rata tas-sistema tad-driver tas-sistema operattiva), **System**, u **Manual** (b'ritorn sikur għar-rata tas-sistema jekk id-driver tal-awdjo tas-sistema operattiva jirrifjuta r-rata mitluba).
- **Esportazzjoni offline tal-fajls tal-awdjo**:
  - Esportazzjoni bi klikk waħda għal **WAV** (`16-bit` / `24-bit PCM` b'rata tal-kampjunar magħżula), **MP3** (`128 / 192 / 256 / 320 kbps`), u **MIDI** (`.mid`).

---

## Lingwa tal-Interfaċċa u Aġġornament Awtomatiku

- **Sors tal-lingwa** (*Issettjar → Lingwa tal-Interfaċċa*):
  - **Segwi l-lingwa ta' Excel** (awtomatiku), **Segwi l-lingwa tas-sistema**, jew **Manwali** (85 lingwa).
  - Lingwi mhux appoġġjati ta' Excel/sistema operattiva jaqilbu awtomatikament għall-**Ingliż**.
  - Meta r-Russu jiġi skopert bħala l-lingwa ta' Excel/sistema operattiva, tieqa toffri l-**Ukren**, l-**Ingliż**, jew il-**lingwa tal-pajjiż tal-utent** (meta appoġġjata).
- **Aġġornament awtomatiku** (*Issettjar → Aġġornament Awtomatiku*):
  - Jiċċekkja `version.json` awtomatikament mal-bidu.
  - Japplika aġġornamenti tal-web bla xkiel (jew permezz ta' **Aġġorna issa**); jipprovdi ħolqa diretta għall-aħħar installatur meta l-manifest jiġi aġġornat.

---

## Żvilupp Lokali u Verżjonijiet

Jeħtieġ **Node.js 20+**.

```bash
npm install
npm test              # Mexxi t-testijiet kollha ta' Vitest
npm run dev           # Server lokali HTTPS tal-iżvilupp fuq https://localhost:3443
npm run build:pages   # Ibni pakkett statiku ta' GitHub Pages + manifest.xml + version.json
```

### Pubblikazzjoni ta' Verżjoni Ġdida

1. Aġġorna l-verżjoni f'`package.json`, agħmel commit u push lejn `main` — GitHub Pages jippubblika awtomatikament.
2. Żid tag u agħmel push biex tibni u tehmeż `ExcelChordDiagrams-Setup-win.exe`, `ExcelChordDiagrams-Installer-macos.dmg`, `manifest.xml`, u `SHA256SUMS.txt` ma' **GitHub Releases**:

```bash
git tag v1.4.0
git push origin v1.4.0
```

---

## Liċenzja

Kodiċi: [Liċenzja MIT](../../LICENSE).
Fonts PDF integrati (`Liberation Sans`): [SIL Open Font License 1.1](../../assets/fonts/OFL.txt).
Kampjuni tal-awdjo tal-istudjo: CC0 1.0 Public Domain & `jlearman.jRhodes3c` (CC BY 4.0) — ara [assets/samples/LICENSES.md](../../assets/samples/LICENSES.md).
