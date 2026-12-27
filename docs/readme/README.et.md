# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **[English](README.en.md)** | **Eesti** | [Kõik 85 keelt](../../README.md)

Microsoft Exceli lisandmoodul, mis teisendab akorditähistused, akordijärgnevused ja muusikalised vormimärgid **otse lahtritesse manustatud akordidiagrammideks** — koos sõltumatu **100% vektor-mitmevahemikulise PDF-stuudio** (null rastreerimist, null JPEG-artefakti, ilma serverita), sisseehitatud **Audio vahekaardi** realistliku taasesituse ja **WAV / MP3 / MIDI** ekspordi, **85 liidesekeele** ning **automaatse uuendamisega**.

---

## Funktsioonid

- **Manustatud otse lahtritesse**: diagrammid asendavad lahtrites teksti (`LocalImage` / *Aseta lahtrisse*) koos automaatse OOXML-varuvariandiga.
- **Kahesuunaline tähistus ⇄ diagramm**: algne tekst, valitud akordivõtted, lukustused, instrument ja häälestus salvestatakse pildi atribuuti `altText` — taasta tekst, transponeeri diagramme otse või vaheta akordivõtteid igal ajal.
- **15 instrumenti + kohandatud häälestused**: 6-, 7- ja 8-keelsed kitarrid, kitalele, ukulele, mandoliin, 4- ja 5-keelne bandžo, 4- ja 5-keelne basskitarr, domra, balalaika ning 2-oktaaviline klaver. Muuda iga keelt eraldi või nihuta kogu häälestust ±½ tooni võrra.
- **Ülemaailmne üleminekute optimeerimine (Viterbi algoritm)**: valib kogu valitud vahemiku ulatuses kõige sujuvama sõrmestuste jada aktiivse liidesekeele lugemissuunas (LTR / RTL), sealhulgas avakordi puhul.
- **Pöial (`0`) 6. keelel**: valikuline (vaikimisi lubatud) pöidlavõte üle kaela 6. keelel ergonoomiliste 6-keelse kitarri akordivõtete jaoks (nt `D/F#`: `6→0`, `5–4` lahtised, `3→1`, `2→3`, `1→2`).
- **Range bassitoon murdakordidele**: akordides nagu `C/G`, `D/F#`, `Am/F#` on bassitoon garanteeritult kõige madalam kõlav noot.
- **Kordusmärgid, voltad, coda ja segno**: teravad vektormärgid (`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.S. con rep.`, `D.C.`, `D.C. con rep.`, `Fine`). Ülamärkidega read suurenevad automaatselt ja kõrvutised akordid saavad läbipaistva ülemise täite, et kõik akordiruudustikud jääksid ühesuuruseks.
- **Heli taasesitus ja eksport (Audio vahekaart)**: mängib valitud Exceli lahtreid (`1 cell = 1 measure`) kõiki kordusi ja hüppeid arvestades, 10 sisseehitatud 48 kHz stuudiosämplipanga, krihvidega keelpillide mängustiilide (*strum*, *fingerpicking*, *single hit*, *arpeggio*), klaveristiilide (*chord*, *arpeggio*, *broken chord* ühekordselt või korduvalt), seadistatavate taktimõõtude ja akordikestuste, 3 diskreetimissageduse režiimi ning võrguühenduseta ekspordiga vormingutesse **WAV (16/24-bit)**, **MP3** ja **MIDI**.
- **100% vektor-mitmevahemikuline PDF-stuudio**: reaalajas leheküljehaaval eelvaade, 0% rastri-/JPEG-müra, lisa **mitu Exceli vahemikku** samale või eraldi lehtedele, **joonda vahemikke üksteise suhtes** või lehe veeriste järgi, kõik ISO / US / ANSI / ARCH formaadid, valikuga sobituv lehesuurus, kohandatud ja kombineeritud formaadid, 4 külje veerised ning lahtri äärised.
- **85 liidesekeelt**: järgi automaatselt **Exceli keelt**, **OS-i keelt** või vali **käsitsi** (toetamata keelte puhul automaatne inglise keele varuvariant).
- **Automaatne uuendamine**: kontrollib taustal faili `version.json` ja rakendab uuendused ühe klõpsuga (või suunab uusima paigaldaja juurde, kui manifest muutub).
- **Sisseehitatud tagasivõtmine**: 15-sammuline ajalugu, mis taastab lahtrite sisu, ridade kõrgused ja veergude laiused.

---

## Paigaldamine

Laadi alla oma operatsioonisüsteemi paigaldaja lehelt [**GitHub Releases**](https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest).
Node.js, kohalik server ega administraatoriõigused pole vajalikud.

### Windows (töölaua Excel)

1. Laadi alla **`ExcelChordDiagrams-Setup-win.exe`**.
2. Käivita paigaldaja (kui Windows SmartScreen hoiatab allkirjastamata faili eest: *Lisateave → Käivita ikkagi*).
3. Taaskäivita Microsoft Excel.
4. Klõpsa vahekaardil **Avaleht** nuppu **Chord Diagrams** (või *Lisa → Lisandmoodulid → Arendaja lisandmoodulid*).

**Desinstallimine**: *Windowsi sätted → Rakendused → Excel Chord Diagrams (Excel Add-in) → Desinstalli*.

### macOS (töölaua Excel)

1. Laadi alla **`ExcelChordDiagrams-Installer-macos.dmg`**.
2. Ava `.dmg`, tee paremklõps failil **`Install Excel Chord Diagrams.app`** → **Ava**.
3. Taaskäivita Microsoft Excel.
4. Ava **Lisa → Lisandmoodulid → Minu lisandmoodulid** (või **Avaleht → Chord Diagrams**).

**Desinstallimine**: ava `.dmg` ja käivita **`Uninstall Excel Chord Diagrams.app`** (või kustuta `~/Library/Containers/com.microsoft.Excel/Data/Documents/wef/excel-chord-diagrams.xml`) ning taaskäivita Excel.

### Excel for the Web / Linux

1. Laadi alla **`manifest.xml`** uusimast väljalaskest (või otse aadressilt `https://mykola-lyutenko.github.io/excel-chord-diagrams/manifest.xml`).
2. Ava töövihik veebipõhises Excelis.
3. Ava **Avaleht → Lisandmoodulid → Rohkem lisandmooduleid → Minu lisandmoodulid → Laadi üles minu lisandmoodul** ja vali `manifest.xml`.

---

## Kiirjuhend

1. Sisesta akordid või akordijärgnevused Exceli lahtritesse (üks akord või mitu takti lahtri kohta).
2. Ava tööpaan **Chord Diagrams** ning vali instrument ja häälestus.
3. Vali lahtrid või kogu akordileht (tavalisi pealkirju nagu `INTRO` või `VERSE` eiratakse automaatselt) ja klõpsa **Teisenda valik diagrammideks**.
4. Klõpsa mis tahes akordilahtril, et vahetada akordivõtteid jaotises **Lahtri inspektor**, transponeerida valikut (`-2`, `-1`, `+1`, `+2`) või avada **Vektor-PDF-stuudio**.
5. Lülitu vahekaardile **Audio**, et valitud vahemikku kuulata, valida saateks rütmikitarr (strum), sõrmitsemine (fingerpicking) või klaverisaade, seadistada taktimõõtu ja lahtripõhiseid akordikestusi ning eksportida vormingutesse **WAV**, **MP3** või **MIDI**.

---

## Tähistuse süntaks

### Akordid ja järgnevused

| Süntaks | Tähendus |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Üksik akord (vaikimisi rahvusvaheline `B`/`Bb`; Euroopa `H`/`B` sätetes) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Murdakord (bassitoon rangelt madalaim noot) |
| `Am F C G` või `\| Am \| F \| C \| G \|` | Järgnevus ühes lahtris (`\|` joonistab katkendliku taktijoone) |
| `N.C.` / `%` (või `𝄎`) | Akordita paus / korda eelmist takti Audio vahekaardil |

### Kordusmärgid, voltad, coda ja navigeerimine (rahvusvaheline tähistus)

| Süntaks | Kuvatav märk |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Korduse algus-, lõpu- / topeltjoon |
| `:\| x2` / `:\| ×3` / `:\| 4x` | Korduse lõpujoon korduste arvuga |
| `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `1. Am7` | Voltaklamber akordi kohal (sh mitme lõpuga ja pesastatud voltad) |
| `Segno` või `𝄋` | Segno märk |
| `Coda` või `𝄌` või `⊕` | Coda märk koos sildiga |
| `To Coda` / `al Coda` / `→ Coda` | Hüpe Coda juurde |
| `D.S.`, `D.S. con rep.`, `D.S. al Coda`, `D.S. al Fine` | Tagasipöördumine Segno juurde (`con rep.` mängib tagasipöördumisel sisemised kordused uuesti) |
| `D.C.`, `D.C. con rep.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | Tagasipöördumine algusesse (`con rep.` kordustega) ja lõpp |

Märgid töötavad nii **koos akordidega** (`Segno |: Cmaj9 C`, `[1.] Am7`, `G/B :| x2`, `G/B (To Coda)`) kui ka **eraldi lahtrites** (`Coda`, `D.S. al Coda`, `|:`).

### Näidislaululeht Excelis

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

## Toetatud instrumendid

| Kategooria | Instrumendid |
| --- | --- |
| **Kitarrid** | 6-keelne kitarr (Standard, Eb, D, Drop D, Double Drop D, Drop C, DADGAD, Open G/D/E), 7-keelne klassikaline (Open G), 7-keelne elektrikitarr, 8-keelne kitarr, kitalele |
| **Rahvapillid / väikepillid** | Ukulele (High-G, Low-G, D-häälestus, bariton), mandoliin / 4-keelne domra, 4-keelne tenorbandžo / buzuki, 5-keelne bandžo, 3-keelne domra, 3-keelne balalaika |
| **Bass** | 4-keelne basskitarr, 5-keelne basskitarr |
| **Klahvpillid** | Klaver / süntesaator (ujuv `C/F`-ankruga 2-oktaaviline klaviatuur, ühe käe akordivõtted kuni 5 noodiga nooni piires, tõelised murdakordide pöörded ja häältejuhtimine) |

Häälesta üksikuid keeli või transponeeri kogu häälestust ±½ tooni võrra otse tööpaanil.

---

## Vektor-PDF-stuudio (mitu vahemikku)

Exceli sisseehitatud PDF-eksport ja *Microsoft Print to PDF* pakivad lahtripildid uuesti kadudega JPEG-vormingusse, tekitades joonte ümber nähtavaid artefakte.
**Vektor-PDF-stuudio** loob **100% vektor-PDF-id** otse SVG-primitiividest ja manustatud TrueType-fontidest (null rasterpilti, null JPEG-d):

- **Mitu vahemikku ühel või mitmel lehel**:
  - **+ Lisa valik** ja **+ Lisa leht** hõivavad täiendavaid vahemikke otse Excelist praegusele või uuele PDF-lehele.
  - Igal vahemikul on sõltumatu joondus, mõõtkava, äärised, teema ja sihtleht.
- **Vahemike suhteline joondamine**:
  - Kui lehel on 2+ vahemikku, ankurda mis tahes vahemik teise suhtes: **all**, **kohal**, **paremal**, **vasakul** või **kattuvus / telje joondus**.
  - Risttelje joondus: **algus**, **keskel**, **lõpp** või **sobita ankru suurusega**.
  - Seadistatav vahe, täpne `X / Y` nihe ja kiirtoimingud: **Üksteise alla**, **Kõrvuti**, **Jaota vertikaalselt / horisontaalselt**.
- **Paberiformaadid**:
  - **Sobita valikuga** (kohandub automaatselt kõigi lehel olevate vahemike ja veeristega)
  - **Kõik ISO standardid**: `A0–A10`, `B0–B10`, `C0–C10`, `RA0–RA4`, `SRA0–SRA4`
  - **US standardid**: `US Letter`, `Legal`, `Tabloid/Ledger`, `Half Letter`, `Junior Legal`, `Executive`, `Government Letter`, `Folio`, `ANSI A–E`, `ARCH A–E / E1`
  - **Kohandatud ja kombineeritud formaadid**: `mm / cm / in / pt`, paanitud lehed (`A4×3`), ühendatud lehed (`A4 + A5`), segateljed ja lehepõhised erandid
- **Veerised, äärised ja joondus**: 4 külje veerised, `3×3` lehejoondus igale plokile, äärised (puuduvad / õrnad ruudujooned / Exceli äärised / mõlemad).

---

## Heli taasesitus ja eksport (Audio vahekaart)

Spetsiaalne vahekaart **Audio** mängib valitud Exceli lahtreid (nii teisendatud diagramme nende täpsete salvestatud akordivõtete ja häälestusega kui ka tavalist akorditeksti) ning ekspordib helifaile täiesti võrguühenduseta ilma serverita:

- **1 lahter = 1 takt, lahtripõhised sätted ja muusikalise vormi lahtiharutamine**:
  - **Tempo ja taktimõõt** ning **Mängustiil** toimivad nagu Exceli lahtrivormindus: need rakenduvad kogu valikule, ühele lahtrile või mis tahes taktide alamhulgale (Excelis või ajajoonel klõpsates, klahvidega `Shift`, `Ctrl` või jaotise pealkirjal klõpsates) ning iga lahter säilitab oma BPM-i, taktimõõdu, akordide kestusjaotuse (`3 + 1` jne) ja mängustiili.
  - Harutab automaatselt lahti kordused (`|: ... :|`, `xN`), mitme lõpuga ja pesastatud voltad (`[1-2.]`, `[1.]`, `[2.] :|`, `[3.]`), `Segno`, `Coda`, `To Coda`, `D.S.` / `D.S. con rep.`, `D.C.` / `D.C. con rep.`, `Fine`, pausid (`N.C.`) ja taktikordused (`%`).
  - Toetab seadistatavaid taktimõõte (`4/4`, `3/4`, `2/4`, `6/8`, `12/8`, `5/4`, `7/8`, kohandatud), tempot (`BPM`), metronoomi ja aktiivse takti reaalajas esiletõstmist.
- **Krihvidega keelpillide mängustiilid**:
  - **Strum** (rütmimäng) — sisseehitatud eelseaded ja sammu-ruudustiku redaktor (`↓`, `↓s`, `↑`, `✕`, `B`, summutus).
  - **Fingerpicking** (sõrmitsemine) — keelerollide maatriksredaktor (`1`, `2`, `3`, `B2`, `B`).
  - **Löök** või **Arpeggio** — kõlab üks kord akordi alguses **või kordub valitud rütmilise vältusega** (`1/1`, `1/2.`, `1/2`, `1/4.`, `1/4`, `1/8.`, `1/8`, `1/8T`, `1/16`), seadistatava suuna ja veeretusajastusega.
- **Klaveri mängustiilid**:
  - **Plokkakord**, **Arpeggio** või **Murtud akord** (häältemaatriksi redaktor).
  - Iga režiim kõlab kas **ühe korra iga akordi alguses** või **kordub valitud rütmilise vältusega** (täis-, pool-, veerand-, kaheksandik-, punkteeritud ja trioolivältused).
- **48 kHz stuudiosämplid ja seadistatav diskreetimissagedus**:
  - 10 sisseehitatud 48 kHz stuudiosämplipanka (teras- ja nailonkeeltega akustilised kitarrid, elektrikitarr, ukulele, bass, kontsertklaver, elektriklaver, harf/näppepill) + nullviivitusega varusüntesaator.
  - **3 reaalajas diskreetimissageduse režiimi**: **Auto** (`48 kHz` automaatse ümberlülitusega OS-i draiveri süsteemisagedusele), **Süsteem** ja **Käsitsi** (turvalise tagasilülitusega süsteemisagedusele, kui OS-i helidraiver keeldub soovitud sagedusest).
- **Võrguühenduseta helifailide eksport**:
  - Ühe klõpsuga eksport vormingutesse **WAV** (`16-bit` / `24-bit PCM` valitava diskreetimissagedusega), **MP3** (`128 / 192 / 256 / 320 kbps`) ja **MIDI** (`.mid`).

---

## Liidese keel ja automaatne uuendamine

- **Keele allikas** (*Sätted → Liidese keel*):
  - **Järgi Exceli keelt** (vaikimisi), **Järgi OS-i keelt** või **Käsitsi** (85 keelt).
  - Toetamata Exceli/OS-i keeled langevad automaatselt tagasi **inglise keelele**.
  - Kui Exceli/OS-i keelena tuvastatakse vene keel, pakub dialoog **ukraina**, **inglise** või **kasutaja riigi keelt** (kui see on toetatud).
- **Automaatne uuendamine** (*Sätted → Automaatne uuendamine*):
  - Kontrollib käivitamisel automaatselt faili `version.json`.
  - Rakendab veebiuuendusi sujuvalt (või nupu **Uuenda kohe** kaudu); manifesti muutumisel suunab otse uusima paigaldaja juurde.

---

## Kohalik arendus ja väljalasked

Nõuab **Node.js 20+**.

```bash
npm install
npm test              # Käivita kõik Vitesti testid
npm run dev           # Kohalik HTTPS-arendusserver aadressil https://localhost:3443
npm run build:pages   # Koosta staatiline GitHub Pagesi pakett + manifest.xml + version.json
```

### Uue väljalaske avaldamine

1. Tõsta versiooni failis `package.json`, tee commit ja lükka harule `main` — GitHub Pages juurutatakse automaatselt.
2. Loo silt ja lükka see üles, et koostada ja lisada `ExcelChordDiagrams-Setup-win.exe`, `ExcelChordDiagrams-Installer-macos.dmg`, `manifest.xml` ja `SHA256SUMS.txt` lehele **GitHub Releases**:

```bash
git tag v1.4.0
git push origin v1.4.0
```

---

## Litsents

Kood: [MIT-litsents](../../LICENSE).
Manustatud PDF-fondid (`Liberation Sans`): [SIL Open Font License 1.1](../../assets/fonts/OFL.txt).
Stuudio helisämplid: CC0 1.0 Public Domain & `jlearman.jRhodes3c` (CC BY 4.0) — vaata [assets/samples/LICENSES.md](../../assets/samples/LICENSES.md).
