# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **[English](README.en.md)** | **Filipino** | [Lahat ng 85 wika](../../README.md)

Isang Microsoft Excel Add-in na nagko-convert ng notasyon ng chord, progresyon, at mga marka ng anyo ng musika sa mga **diagram ng chord na direktang nakabaon sa loob ng mga cell** — may hiwalay na **100% Vector Multi-Range PDF Studio** (walang rasterization, walang JPEG artifacts, walang backend), built-in na **tab na Audio** para sa makatotohanang pag-playback at pag-export sa **WAV / MP3 / MIDI**, **85 wika ng interface**, at **awtomatikong pag-update**.

---

## Mga Tampok

- **Direktang nakabaon sa loob ng mga cell**: pinapalitan ng mga diagram ang teksto sa loob ng cell (`LocalImage` / *Place in Cell*) na may awtomatikong OOXML fallback.
- **Dalawang-daan na Notasyon ⇄ Diagram**: naka-save sa `altText` ng larawan ang orihinal na teksto, napiling voicing, mga lock, instrumento, at tono — ibalik sa teksto, direktang i-transpose ang mga diagram, o magpalit ng voicing anumang oras.
- **15 instrumento + custom na tono**: 6/7/8-kwerdas na gitara, guitalele, ukulele, mandolin, 4/5-kwerdas na banjo, 4/5-kwerdas na bass, domra, balalaika, at 2-octave na piano. I-edit ang bawat kwerdas nang hiwalay o ilipat ang buong tono nang ±½ hakbang.
- **Pandaigdigang pag-optimize ng paglipat (Viterbi algorithm)**: pumipili ng pinakamadulas na pagkakasunod-sunod ng daliri sa buong napiling saklaw ayon sa direksyon ng pagbasa ng aktibong wika ng interface (LTR / RTL), kabilang ang panimulang chord.
- **Hinlalaki (`0`) sa ika-6 na kwerdas**: opsyonal (naka-enable bilang default) na paghawak ng hinlalaki sa ibabaw ng neck sa ika-6 na kwerdas para sa maginhawang voicing ng 6-kwerdas na gitara (hal. `D/F#`: `6→0`, `5–4` bukas, `3→1`, `2→3`, `1→2`).
- **Eksaktong bass note para sa mga slash chord**: sa `C/G`, `D/F#`, `Am/F#`, garantisadong pinakamababang tunog ang bass note.
- **Mga reprise, volta, coda, at segno**: malilinaw na vector na marka (`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.S. con rep.`, `D.C.`, `D.C. con rep.`, `Fine`). Awtomatikong lumalaki ang mga hilerang may marka sa itaas at binibigyan ng transparent na puwang sa itaas ang katabing chord upang manatiling magkakapareho ang laki ng lahat ng grid.
- **Pag-playback at pag-export ng audio (tab na Audio)**: pinatutugtog ang mga napiling cell sa Excel (`1 cell = 1 measure`) nang sinusunod ang lahat ng pag-uulit at pagtalon, may 10 built-in na 48 kHz studio sample bank, mga istilo ng pagtugtog para sa may fret na instrumento (*strum*, *fingerpicking*, *single hit*, *arpeggio*), mga istilo sa piano (*chord*, *arpeggio*, *broken chord* nang isang beses o paulit-ulit), naitatakdang time signature at haba ng chord, 3 sample-rate mode, at offline na pag-export sa **WAV (16/24-bit)**, **MP3**, at **MIDI**.
- **100% Vector Multi-Range PDF Studio**: live na preview bawat pahina, 0% raster/JPEG noise, magdagdag ng **maraming saklaw ng Excel** sa iisang sheet o magkahiwalay na sheet, **ihanay ang mga saklaw batay sa isa't isa** o sa mga margin ng pahina, lahat ng format na ISO / US / ANSI / ARCH, sukat na angkop sa pinili, custom at pinagsamang format, 4-panig na margin, at hangganan ng cell.
- **85 wika ng interface**: awtomatikong sumusunod sa **wika ng Excel**, **wika ng OS**, o piliin nang **manu-mano** (awtomatikong babalik sa Ingles para sa mga hindi sinusuportahang wika).
- **Awtomatikong pag-update**: sinusuri ang `version.json` sa background at inilalapat ang mga update sa isang click (o nagbibigay ng link sa pinakabagong installer kapag nagbago ang manifest).
- **Built-in na Undo**: 15-hakbang na kasaysayan na nagbabalik ng nilalaman ng cell, taas ng hilera, at lapad ng kolum.

---

## Pag-install

I-download ang installer para sa iyong OS mula sa [**GitHub Releases**](https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest).
Hindi kailangan ng Node.js, lokal na server, o karapatan ng administrator.

### Windows (Desktop Excel)

1. I-download ang **`ExcelChordDiagrams-Setup-win.exe`**.
2. Patakbuhin ang installer (kung magbabala ang Windows SmartScreen tungkol sa hindi naka-sign na file: *More info → Run anyway*).
3. I-restart ang Microsoft Excel.
4. I-click ang **Chord Diagrams** sa tab na **Home** (o *Insert → Add-ins → Developer Add-ins*).

**Pag-uninstall**: *Windows Settings → Apps → Excel Chord Diagrams (Excel Add-in) → Uninstall*.

### macOS (Desktop Excel)

1. I-download ang **`ExcelChordDiagrams-Installer-macos.dmg`**.
2. Buksan ang `.dmg`, mag-right-click sa **`Install Excel Chord Diagrams.app`** → **Open**.
3. I-restart ang Microsoft Excel.
4. Buksan ang **Insert → Add-ins → My Add-ins** (o **Home → Chord Diagrams**).

**Pag-uninstall**: buksan ang `.dmg` at patakbuhin ang **`Uninstall Excel Chord Diagrams.app`** (o alisin ang `~/Library/Containers/com.microsoft.Excel/Data/Documents/wef/excel-chord-diagrams.xml`) at i-restart ang Excel.

### Excel para sa Web / Linux

1. I-download ang **`manifest.xml`** mula sa pinakabagong release (o direkta mula sa `https://mykola-lyutenko.github.io/excel-chord-diagrams/manifest.xml`).
2. Magbukas ng workbook sa Excel sa web.
3. Pumunta sa **Home → Add-ins → More Add-ins → My Add-ins → Upload My Add-in** at piliin ang `manifest.xml`.

---

## Mabilisang Pagsisimula

1. Mag-type ng mga chord o progresyon sa mga cell ng Excel (isang chord o maraming measure bawat cell).
2. Buksan ang taskpane ng **Chord Diagrams** at piliin ang iyong instrumento at tono.
3. Piliin ang mga cell o buong tsart (awtomatikong nilalaktawan ang mga karaniwang pamagat gaya ng `INTRO` o `VERSE`) at i-click ang **I-convert ang pinili sa mga diagram**.
4. I-click ang anumang cell ng chord upang magpalit ng voicing sa **Tagasuri ng Cell**, i-transpose ang pinili (`-2`, `-1`, `+1`, `+2`), o buksan ang **Vector PDF Studio**.
5. Lumipat sa tab na **Audio** upang pakinggan ang napiling saklaw, pumili ng strumming, fingerpicking, o saliw sa piano, i-adjust ang time signature at haba ng chord sa bawat cell, at mag-export sa **WAV**, **MP3**, o **MIDI**.

---

## Sintaks ng Notasyon

### Mga Chord at Progresyon

| Sintaks | Kahulugan |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Nag-iisang chord (Internasyonal na `B`/`Bb` ang default; Europeo na `H`/`B` sa Mga Setting) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Slash chord (pinakamababa ang bass note) |
| `Am F C G` o `\| Am \| F \| C \| G \|` | Progresyon sa isang cell (ang `\|` ay gumuguhit ng putol-putol na bar line) |
| `N.C.` / `%` (o `𝄎`) | Pahingang walang chord / ulitin ang nakaraang measure sa tab na Audio |

### Mga Reprise, Volta, Coda at Nabigasyon (Notasyong Internasyonal)

| Sintaks | Ipinapakitang Marka |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Simula / wakas / dobleng repeat barline |
| `:\| x2` / `:\| ×3` / `:\| 4x` | Wakas ng pag-uulit na may bilang |
| `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `1. Am7` | Bracket ng volta sa itaas ng chord (kabilang ang maramihang katapusan at nakapaloob na volta) |
| `Segno` o `𝄋` | Tanda ng Segno |
| `Coda` o `𝄌` o `⊕` | Tanda ng Coda na may label |
| `To Coda` / `al Coda` / `→ Coda` | Hudyat ng pagtalon sa Coda |
| `D.S.`, `D.S. con rep.`, `D.S. al Coda`, `D.S. al Fine` | Pagbalik sa Segno (muling pinatutugtog ng `con rep.` ang mga panloob na pag-uulit pagbalik) |
| `D.C.`, `D.C. con rep.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | Pagbalik sa simula (`con rep.` na may mga pag-uulit) at pagtatapos |

Gumagana ang mga marka kapwa **kasama ng mga chord** (`Segno |: Cmaj9 C`, `[1.] Am7`, `G/B :| x2`, `G/B (To Coda)`) at sa **hiwalay na cell** (`Coda`, `D.S. al Coda`, `|:`).

### Halimbawang Song Sheet sa Excel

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

## Mga Sinusuportahang Instrumento

| Kategorya | Mga Instrumento |
| --- | --- |
| **Mga Gitara** | 6-String Guitar (Standard, Eb, D, Drop D, Double Drop D, Drop C, DADGAD, Open G/D/E), 7-String Classical (Open G), 7-String Electric, 8-String Guitar, Guitalele |
| **Folk / Maliit** | Ukulele (High-G, Low-G, D-tuning, Baritone), Mandolin / 4-String Domra, 4-String Tenor Banjo / Bouzouki, 5-String Banjo, 3-String Domra, 3-String Balalaika |
| **Bass** | 4-String Bass, 5-String Bass |
| **Mga Keyboard** | Piano / Synth (lumulutang na 2-octave keyboard na nakabatay sa `C/F`, mga voicing para sa isang kamay hanggang 5 nota sa loob ng 9th, tunay na slash inversion, at voice leading) |

Itakda ang tono ng bawat kwerdas o i-transpose ang buong tono nang ±½ hakbang nang direkta sa taskpane.

---

## Vector PDF Studio (Multi-Range)

Ang built-in na pag-export ng PDF ng Excel at *Microsoft Print to PDF* ay muling nagko-compress ng mga larawan ng cell sa lossy JPEG, na nagdudulot ng malinaw na artifacts sa paligid ng mga linya.
Ang **Vector PDF Studio** ay gumagawa ng **100% vector PDF** nang direkta mula sa mga SVG primitive at naka-embed na TrueType font (walang raster image, walang JPEG):

- **Maraming saklaw sa isa o higit pang sheet**:
  - Kinukuha ng **+ Magdagdag ng Pinili** at **+ Magdagdag ng Sheet** ang karagdagang saklaw nang direkta mula sa Excel papunta sa kasalukuyan o bagong pahina ng PDF.
  - May sariling pagkakahanay, sukat, hangganan, tema, at target na pahina ang bawat saklaw.
- **Relatibong pagkakahanay ng mga saklaw**:
  - Kapag may 2+ saklaw sa iisang pahina, iangkla ang anumang saklaw batay sa iba: **sa ibaba**, **sa itaas**, **sa kanan**, **sa kaliwa**, o **magpatong / pagkakahanay sa axis**.
  - Pagkakahanay sa cross-axis: **simula**, **gitna**, **dulo**, o **itugma sa laki ng batayan**.
  - Naitatakdang pagitan, eksaktong offset na `X / Y`, at mabibilis na aksyon: **Patong nang patayo**, **Magkatabi**, **Ikalat nang patayo / pahiga**.
- **Mga format ng papel**:
  - **Iangkop sa pinili** (awtomatikong sinasaklaw ang lahat ng bloke sa pahina + mga margin)
  - **Lahat ng pamantayang ISO**: `A0–A10`, `B0–B10`, `C0–C10`, `RA0–RA4`, `SRA0–SRA4`
  - **Mga pamantayang US**: `US Letter`, `Legal`, `Tabloid/Ledger`, `Half Letter`, `Junior Legal`, `Executive`, `Government Letter`, `Folio`, `ANSI A–E`, `ARCH A–E / E1`
  - **Custom at pinagsamang format**: `mm / cm / in / pt`, magkadugtong na sheet (`A4×3`), pinagsamang sheet (`A4 + A5`), pinaghalong axis, at setting bawat pahina
- **Mga margin, hangganan at pagkakahanay**: 4-panig na margin, `3×3` na pagkakahanay bawat bloke, mga hangganan (walang hangganan / banayad na gridlines / mga hangganan ng Excel / pareho).

---

## Pag-playback at Pag-export ng Audio (Tab na Audio)

Pinatutugtog ng nakalaang tab na **Audio** ang mga napiling cell ng Excel (parehong mga na-convert na diagram gamit ang eksaktong naka-save na voicing at tono, at simpleng teksto ng chord) at nag-e-export ng mga audio file nang ganap na offline at walang backend:

- **1 cell = 1 measure, bawat-cell na pag-estilo at pagbuka ng anyong pangmusika**:
  - Gumagana ang **Tempo at Time Signature** at **Istilo ng Pagtugtog** tulad ng cell formatting sa Excel: inilalapat sa buong napili, sa iisang cell, o sa anumang bahagi ng mga measure (sa Excel o sa timeline gamit ang pag-click, `Shift`, `Ctrl`, o pag-click sa pamagat ng seksyon), habang pinananatili ng bawat cell ang sarili nitong BPM, time signature, hati ng haba ng chord (`3 + 1`, atbp.), at istilo ng pagtugtog.
  - Awtomatikong binubuka ang mga pag-uulit (`|: ... :|`, `xN`), maramihang katapusan at nakapaloob na volta (`[1-2.]`, `[1.]`, `[2.] :|`, `[3.]`), `Segno`, `Coda`, `To Coda`, `D.S.` / `D.S. con rep.`, `D.C.` / `D.C. con rep.`, `Fine`, mga pahinga (`N.C.`), at pag-uulit ng simile bar (`%`).
  - Sinusuportahan ang naitatakdang time signature (`4/4`, `3/4`, `2/4`, `6/8`, `12/8`, `5/4`, `7/8`, custom), tempo (`BPM`), metronome, at live na pag-highlight sa kasalukuyang measure.
- **Mga istilo ng pagtugtog ng instrumentong may fret**:
  - **Strum** — mga built-in na preset at step-grid editor (`↓`, `↓s`, `↑`, `✕`, `B`, mute).
  - **Fingerpicking** — string-role matrix editor (`1`, `2`, `3`, `B2`, `B`).
  - **Hit** o **Arpeggio** — isang beses sa simula ng chord **o umuulit sa napiling habang pangritmo** (`1/1`, `1/2.`, `1/2`, `1/4.`, `1/4`, `1/8.`, `1/8`, `1/8T`, `1/16`), na may naitatakdang direksyon at roll timing.
- **Mga istilo ng pagtugtog ng piano**:
  - **Block chord**, **Arpeggio**, o **Broken chord** (voice-matrix editor).
  - Tumutugtog ang bawat mode nang **isang beses sa simula ng bawat chord** o **umuulit sa napiling habang pangritmo** (whole, half, quarter, eighth, dotted, at triplet na haba).
- **48 kHz na studio sample at naitatakdang sample rate**:
  - 10 built-in na 48 kHz studio sample bank (mga gitara na steel at nylon acoustic, electric guitar, ukulele, bass, grand piano, electric piano, harp/plucked) + fallback synthesizer na walang latency.
  - **3 live sample-rate mode**: **Auto** (`48 kHz` na may awtomatikong fallback sa system rate ng driver ng OS), **System**, at **Manual** (may ligtas na fallback sa system rate kung tatanggihan ng audio driver ng OS ang hiniling na rate).
- **Offline na pag-export ng audio file**:
  - Isang-click na pag-export sa **WAV** (`16-bit` / `24-bit PCM` na may napipiling sample rate), **MP3** (`128 / 192 / 256 / 320 kbps`), at **MIDI** (`.mid`).

---

## Wika ng Interface at Awtomatikong Pag-update

- **Pinagmulan ng wika** (*Mga Setting → Wika ng Interface*):
  - **Sundin ang wika ng Excel** (default), **Sundin ang wika ng OS**, o **Manu-mano** (85 wika).
  - Awtomatikong babalik sa **Ingles** ang mga hindi sinusuportahang wika ng Excel/OS.
  - Kapag natukoy ang Ruso bilang wika ng Excel/OS, mag-aalok ang prompt ng **Ukrainiano**, **Ingles**, o **wika ng bansa ng user** (kapag sinusuportahan).
- **Awtomatikong pag-update** (*Mga Setting → Awtomatikong Pag-update*):
  - Awtomatikong sinusuri ang `version.json` sa pagsisimula.
  - Maayos na inilalapat ang mga update sa web (o sa pamamagitan ng **I-update ngayon**); direktang nagli-link sa pinakabagong installer kapag nag-update ang manifest.

---

## Lokal na Pag-develop at Mga Release

Nangangailangan ng **Node.js 20+**.

```bash
npm install
npm test              # Patakbuhin ang lahat ng Vitest test
npm run dev           # Lokal na HTTPS dev server sa https://localhost:3443
npm run build:pages   # Bumuo ng static GitHub Pages bundle + manifest.xml + version.json
```

### Paglalathala ng Bagong Release

1. Itaas ang bersyon sa `package.json`, i-commit, at i-push sa `main` — awtomatikong magde-deploy ang GitHub Pages.
2. Mag-tag at mag-push upang mabuo at mailakip ang `ExcelChordDiagrams-Setup-win.exe`, `ExcelChordDiagrams-Installer-macos.dmg`, `manifest.xml`, at `SHA256SUMS.txt` sa **GitHub Releases**:

```bash
git tag v1.4.0
git push origin v1.4.0
```

---

## Lisensya

Code: [MIT License](../../LICENSE).
Mga naka-embed na font ng PDF (`Liberation Sans`): [SIL Open Font License 1.1](../../assets/fonts/OFL.txt).
Mga studio audio sample: CC0 1.0 Public Domain at `jlearman.jRhodes3c` (CC BY 4.0) — tingnan ang [assets/samples/LICENSES.md](../../assets/samples/LICENSES.md).
