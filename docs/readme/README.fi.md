# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **[English](README.en.md)** | **Suomi** | [Kaikki 85 kieltä](../../README.md)

Microsoft Excel -apuohjelma, joka muuntaa sointumerkinnät, sointukulut ja musiikin rakennemerkit **suoraan soluihin upotetuiksi sointukaavioiksi** — sisältäen itsenäisen **100 % vektori-PDF-studion useille alueille** (ei rasterointia, ei JPEG-häiriöitä, ei taustapalvelinta), sisäänrakennetun **Ääni-välilehden** realistiseen toistoon ja **WAV / MP3 / MIDI** -vientiin, **85 käyttöliittymäkieltä** sekä **automaattisen päivityksen**.

---

## Ominaisuudet

- **Upotettu suoraan soluihin**: kaaviot korvaavat tekstin solujen sisällä (`LocalImage` / *Sijoita soluun*) automaattisella OOXML-vararatkaisulla.
- **Kaksisuuntainen merkintä ⇄ kaavio**: alkuperäinen teksti, valitut sointuotteet, lukitukset, soitin ja viritys tallennetaan kuvan `altText`-kenttään — palauta tekstiksi, transponoi kaavioita suoraan tai vaihda otteita milloin tahansa.
- **15 soitinta + mukautetut viritykset**: 6-, 7- ja 8-kieliset kitarat, guitalele, ukulele, mandoliini, 4- ja 5-kielinen banjo, 4- ja 5-kielinen basso, domra, balalaika sekä 2-oktaavinen piano. Muokkaa yksittäisiä kieliä tai siirrä koko viritystä ±½ askelta.
- **Globaali vaihtojen optimointi (Viterbi-algoritmi)**: valitsee sujuvimman sormitusketjun koko valitun alueen läpi aktiivisen käyttöliittymäkielen lukusuunnassa (LTR / RTL), aloitussointu mukaan lukien.
- **Peukalo (`0`) 6. kielellä**: valinnainen (oletuksena käytössä) kaulan yli ylettyvä peukalo-ote 6. kielellä ergonomisia 6-kielisen kitaran sointuotteita varten (esim. `D/F#`: `6→0`, `5–4` avoinna, `3→1`, `2→3`, `1→2`).
- **Tarkka bassosävel kauttasoinnuissa**: soinnuissa kuten `C/G`, `D/F#`, `Am/F#` bassosävel on taatusti matalin soiva sävel.
- **Kertausmerkit, maalit, coda ja segno**: terävät vektorimerkit (`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.S. con rep.`, `D.C.`, `D.C. con rep.`, `Fine`). Ylämerkkejä sisältävät rivit laajenevat automaattisesti, ja viereiset soinnut saavat läpinäkyvän ylätäytteen, jotta kaikki sointuruudukot pysyvät täsmälleen samankokoisina.
- **Äänen toisto ja vienti (Ääni-välilehti)**: toistaa valitut Excel-solut (`1 solu = 1 tahti`) noudattaen kaikkia kertauksia ja hyppyjä, mukana 10 sisäänrakennettua 48 kHz:n studionäytepankkia, kielisoittimien soittotyylit (*komppaus*, *näppäily*, *yksittäinen isku*, *arpeggio*), pianotyylit (*sointu*, *arpeggio*, *murrettu sointu* kerran tai toistuvana), muokattavat tahtilajit ja sointujen kestot, 3 näytteenottotaajuustilaa sekä verkkoyhteydetön vienti muotoihin **WAV (16/24-bit)**, **MP3** ja **MIDI**.
- **100 % vektori-PDF-studio (useat alueet)**: reaaliaikainen sivukohtainen esikatselu, 0 % rasteri-/JPEG-kohinaa, lisää **useita Excel-alueita** samalle tai eri sivuille, **tasaa alueita toisiinsa nähden** tai sivun reunuksiin, kaikki ISO / US / ANSI / ARCH -koot, valintaan sovitettu arkkikoko, mukautetut ja yhdistetyt koot, 4-sivuiset reunukset ja solujen reunaviivat.
- **85 käyttöliittymäkieltä**: seuraa automaattisesti **Excelin kieltä**, **käyttöjärjestelmän kieltä** tai valitse **manuaalisesti** (automaattinen englannin varakieli tukemattomille kielille).
- **Automaattinen päivitys**: tarkistaa `version.json`-tiedoston taustalla ja asentaa päivitykset yhdellä napsautuksella (tai tarjoaa linkin uusimpaan asennusohjelmaan manifestin muuttuessa).
- **Sisäänrakennettu kumous**: 15 askeleen historia, joka palauttaa solujen sisällön, rivikorkeudet ja sarakeleveydet.

---

## Asennus

Lataa käyttöjärjestelmäsi asennusohjelma sivulta [**GitHub Releases**](https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest).
Node.js:ää, paikallista palvelinta tai järjestelmänvalvojan oikeuksia ei tarvita.

### Windows (työpöytä-Excel)

1. Lataa **`ExcelChordDiagrams-Setup-win.exe`**.
2. Suorita asennusohjelma (jos Windows SmartScreen varoittaa allekirjoittamattomasta tiedostosta: *Lisätietoja → Suorita joka tapauksessa*).
3. Käynnistä Microsoft Excel uudelleen.
4. Napsauta **Aloitus**-välilehdellä **Chord Diagrams** (tai *Lisää → Apuohjelmat → Kehittäjän apuohjelmat*).

**Asennuksen poisto**: *Windowsin asetukset → Sovellukset → Excel Chord Diagrams (Excel Add-in) → Poista asennus*.

### macOS (työpöytä-Excel)

1. Lataa **`ExcelChordDiagrams-Installer-macos.dmg`**.
2. Avaa `.dmg`, napsauta hiiren kakkospainikkeella **`Install Excel Chord Diagrams.app`** → **Avaa**.
3. Käynnistä Microsoft Excel uudelleen.
4. Avaa **Lisää → Apuohjelmat → Omat apuohjelmat** (tai **Aloitus → Chord Diagrams**).

**Asennuksen poisto**: avaa `.dmg` ja suorita **`Uninstall Excel Chord Diagrams.app`** (tai poista `~/Library/Containers/com.microsoft.Excel/Data/Documents/wef/excel-chord-diagrams.xml`) ja käynnistä Excel uudelleen.

### Excel verkossa / Linux

1. Lataa **`manifest.xml`** uusimmasta julkaisusta (tai suoraan osoitteesta `https://mykola-lyutenko.github.io/excel-chord-diagrams/manifest.xml`).
2. Avaa työkirja verkkoselaimen Excelissä.
3. Siirry kohtaan **Aloitus → Apuohjelmat → Lisää apuohjelmia → Omat apuohjelmat → Lataa oma apuohjelma** ja valitse `manifest.xml`.

---

## Pika-aloitus

1. Kirjoita sointuja tai sointukulkuja Excelin soluihin (yksi sointu tai useita tahteja solua kohden).
2. Avaa **Chord Diagrams** -tehtäväruutu ja valitse soitin sekä viritys.
3. Valitse solut tai koko sointulappu (tavalliset otsikot, kuten `INTRO` tai `VERSE`, ohitetaan automaattisesti) ja napsauta **Muunna valinta kaavioiksi**.
4. Napsauta mitä tahansa sointusolua vaihtaaksesi otteita **Solun tarkastajassa**, transponoidaksesi valinnan (`-2`, `-1`, `+1`, `+2`) tai avataksesi **Vektori-PDF-studion**.
5. Siirry **Ääni**-välilehdelle kuunnellaksesi valitun alueen, valitaksesi komppauksen, näppäilyn tai pianosäestyksen, säätääksesi tahtilajin ja solukohtaiset sointujen kestot sekä viedäksesi muotoon **WAV**, **MP3** tai **MIDI**.

---

## Merkintäsyntaksi

### Soinnut ja sointukulut

| Syntaksi | Merkitys |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Yksittäinen sointu (oletuksena kansainvälinen `B`/`Bb`; eurooppalainen `H`/`B` asetuksissa) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Kauttasointu (bassosävel aina matalin sävel) |
| `Am F C G` tai `\| Am \| F \| C \| G \|` | Sointukulku yhdessä solussa (`\|` piirtää katkoviivatahtiviivan) |
| `N.C.` / `%` (tai `𝄎`) | Sointutauko (No-chord) / edellisen tahdin toisto Ääni-välilehdellä |

### Kertausmerkit, maalit, coda ja navigointi (kansainvälinen merkintä)

| Syntaksi | Näytettävä merkki |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Kertauksen alku-, loppu- / kaksoisviiva |
| `:\| x2` / `:\| ×3` / `:\| 4x` | Kertauksen loppu toistomäärällä |
| `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `1. Am7` | Maalikaari soinnun yläpuolella (myös monimaali- ja sisäkkäismaalit) |
| `Segno` tai `𝄋` | Segno-merkki |
| `Coda` tai `𝄌` tai `⊕` | Coda-merkki tekstillä |
| `To Coda` / `al Coda` / `→ Coda` | Siirtymä Codaan |
| `D.S.`, `D.S. con rep.`, `D.S. al Coda`, `D.S. al Fine` | Paluu Segnoon (`con rep.` soittaa sisäiset kertaukset uudelleen palattaessa) |
| `D.C.`, `D.C. con rep.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | Paluu alkuun (`con rep.` kertauksineen) ja lopetus |

Merkit toimivat sekä **sointujen yhteydessä** (`Segno |: Cmaj9 C`, `[1.] Am7`, `G/B :| x2`, `G/B (To Coda)`) että **erillisissä soluissa** (`Coda`, `D.S. al Coda`, `|:`).

### Esimerkkisointulappu Excelissä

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

## Tuetut soittimet

| Kategoria | Soittimet |
| --- | --- |
| **Kitarat** | 6-kielinen kitara (Standard, Eb, D, Drop D, Double Drop D, Drop C, DADGAD, Open G/D/E), 7-kielinen klassinen (Open G), 7-kielinen sähkökitara, 8-kielinen kitara, guitalele |
| **Kansansoittimet / pienet** | Ukulele (High-G, Low-G, D-viritys, baritoni), mandoliini / 4-kielinen domra, 4-kielinen tenoribanjo / busuki, 5-kielinen banjo, 3-kielinen domra, 3-kielinen balalaika |
| **Bassot** | 4-kielinen basso, 5-kielinen basso |
| **Kosketinsoittimet** | Piano / syntetisaattori (kelluva `C/F`-ankkuroitu 2-oktaavinen koskettimisto, yhden käden otteet enintään 5 sävelellä noonin sisällä, aidot kauttasointukäännökset ja äänenkuljetus) |

Viritä yksittäisiä kieliä tai transponoi koko viritystä ±½ askelta suoraan tehtäväruudussa.

---

## Vektori-PDF-studio (useat alueet)

Excelin sisäänrakennettu PDF-vienti ja *Microsoft Print to PDF* pakkaavat solujen kuvat uudelleen häviölliseksi JPEG:ksi, mikä aiheuttaa näkyviä häiriöitä viivojen ympärille.
**Vektori-PDF-studio** tuottaa **100 % vektori-PDF:t** suoraan SVG-primitiiveistä ja upotetuista TrueType-fonteista (ei rasterikuvia, ei JPEG:iä):

- **Useita alueita yhdelle tai useammalle sivulle**:
  - **+ Lisää valinta** ja **+ Lisää taulukko** kaappaavat lisäalueita suoraan Excelistä nykyiselle tai uudelle PDF-sivulle.
  - Jokaisella alueella on oma tasaus, mittakaava, reunaviivat, teema ja kohdesivu.
- **Alueiden suhteellinen tasaus**:
  - Kun samalla sivulla on vähintään 2 aluetta, ankkuroi mikä tahansa alue toiseen nähden: **alapuolella**, **yläpuolella**, **oikealla**, **vasemmalla** tai **päällekkäisyys / akselitasaus**.
  - Poikkiakselin tasaus: **alkuun**, **keskelle**, **loppuun** tai **sovita ankkurin kokoon**.
  - Säädettävä väli, tarkka `X / Y` -siirtymä ja pikatoiminnot: **Pinoa pystysuunnassa**, **Vierekkäin**, **Jaa pystysuunnassa / vaakasuunnassa**.
- **Paperikoot**:
  - **Sovita valintaan** (mukautuu automaattisesti sivun kaikkien alueiden ja reunusten mukaan)
  - **Kaikki ISO-standardit**: `A0–A10`, `B0–B10`, `C0–C10`, `RA0–RA4`, `SRA0–SRA4`
  - **US-standardit**: `US Letter`, `Legal`, `Tabloid/Ledger`, `Half Letter`, `Junior Legal`, `Executive`, `Government Letter`, `Folio`, `ANSI A–E`, `ARCH A–E / E1`
  - **Mukautetut ja yhdistetyt koot**: `mm / cm / in / pt`, usean arkin ruudukot (`A4×3`), liitetyt arkit (`A4 + A5`), seka-akselit ja sivukohtaiset poikkeukset
- **Reunukset, reunaviivat ja tasaus**: 4-sivuiset reunukset, `3×3`-sivutasaus lohkokohtaisesti, reunaviivat (ei mitään / hienovaraiset ruudukkoviivat / Excelin reunaviivat / molemmat).

---

## Äänen toisto ja vienti (Ääni-välilehti)

Erillinen **Ääni**-välilehti toistaa valitut Excel-solut (sekä muunnetut kaaviot tarkkoine tallennettuine otteineen ja virityksineen että tavallisen sointutekstin) ja vie äänitiedostoja täysin ilman verkkoyhteyttä tai taustapalvelinta:

- **1 solu = 1 tahti, solukohtainen muotoilu ja musiikillisen muodon aukaisu**:
  - **Tempo ja tahtilaji** sekä **Soittotyyli** toimivat Excelin solumuotoilun tavoin: ne kohdistuvat koko valintaan, yksittäiseen soluun tai mihin tahansa tahtien osajoukkoon (Excelissä tai aikajanalla napsauttamalla, `Shift`- tai `Ctrl`-näppäimellä tai osion otsikkoa napsauttamalla), ja jokainen solu säilyttää oman BPM-arvonsa, tahtilajinsa, sointujen kestojaon (`3 + 1` jne.) ja soittotyylinsä.
  - Aukaisee automaattisesti kertaukset (`|: ... :|`, `xN`), monimaali- ja sisäkkäismaalit (`[1-2.]`, `[1.]`, `[2.] :|`, `[3.]`), `Segno`, `Coda`, `To Coda`, `D.S.` / `D.S. con rep.`, `D.C.` / `D.C. con rep.`, `Fine`, tauot (`N.C.`) sekä edellisen tahdin toistot (`%`).
  - Tukee muokattavia tahtilajeja (`4/4`, `3/4`, `2/4`, `6/8`, `12/8`, `5/4`, `7/8`, mukautettu), tempoa (`BPM`), metronomia ja reaaliaikaista nykyisen tahdin korostusta.
- **Kielisoittimien soittotyylit**:
  - **Komppaus** — sisäänrakennetut esiasetukset ja askelruudukkoeditori (`↓`, `↓s`, `↑`, `✕`, `B`, mykistys).
  - **Näppäily** — kieliroolimatriisieditori (`1`, `2`, `3`, `B2`, `B`).
  - **Isku** tai **Arpeggio** — kerran soinnun alussa **tai toistuen valitulla rytmikestolla** (`1/1`, `1/2.`, `1/2`, `1/4.`, `1/4`, `1/8.`, `1/8`, `1/8T`, `1/16`), säädettävällä suunnalla ja vyörytysajoituksella.
- **Pianon soittotyylit**:
  - **Blokkisointu**, **Arpeggio** tai **Murrettu sointu** (äänimatriisieditori).
  - Jokainen tila soittaa joko **kerran kunkin soinnun alussa** tai **toistuu valitulla rytmikestolla** (kokonuotti, puolinuotti, neljäsosanuotti, kahdeksasosanuotti, pisteellinen ja triolikesto).
- **48 kHz:n studionäytteet ja muokattava näytteenottotaajuus**:
  - 10 sisäänrakennettua 48 kHz:n studionäytepankkia (teräs- ja nailonkielinen akustinen kitara, sähkökitara, ukulele, basso, flyygeli, sähköpiano, harppu/näppäily) + viiveetön varasyntetisaattori.
  - **3 reaaliaikaista näytteenottotaajuustilaa**: **Automaattinen** (`48 kHz` automaattisella paluulla käyttöjärjestelmän ajurin järjestelmätaajuuteen), **Järjestelmä** ja **Manuaalinen** (turvallisella paluulla järjestelmätaajuuteen, jos käyttöjärjestelmän ääniajuri hylkää pyydetyn taajuuden).
- **Äänitiedostojen verkkoyhteydetön vienti**:
  - Yhden napsautuksen vienti muotoihin **WAV** (`16-bit` / `24-bit PCM` valittavalla näytteenottotaajuudella), **MP3** (`128 / 192 / 256 / 320 kbps`) ja **MIDI** (`.mid`).

---

## Käyttöliittymän kieli ja automaattinen päivitys

- **Kielen lähde** (*Asetukset → Käyttöliittymän kieli*):
  - **Seuraa Excelin kieltä** (oletus), **Seuraa käyttöjärjestelmän kieltä** tai **Manuaalinen** (85 kieltä).
  - Tukemattomat Excel-/käyttöjärjestelmäkielet palautuvat automaattisesti **englantiin**.
  - Jos Excelin/käyttöjärjestelmän kieleksi havaitaan venäjä, valintaikkuna tarjoaa **ukrainan**, **englannin** tai **käyttäjän maan kielen** (kun tuettu).
- **Automaattinen päivitys** (*Asetukset → Automaattinen päivitys*):
  - Tarkistaa `version.json`-tiedoston automaattisesti käynnistyksessä.
  - Asentaa verkkopäivitykset saumattomasti (tai **Päivitä nyt** -painikkeella); linkittää suoraan uusimpaan asennusohjelmaan manifestin päivittyessä.

---

## Paikallinen kehitys ja julkaisut

Vaatii **Node.js 20+**.

```bash
npm install
npm test              # Suorita kaikki Vitest-testit
npm run dev           # Paikallinen HTTPS-kehityspalvelin osoitteessa https://localhost:3443
npm run build:pages   # Käännä staattinen GitHub Pages -paketti + manifest.xml + version.json
```

### Uuden julkaisun tekeminen

1. Korota versio `package.json`-tiedostossa, tee commit ja puske `main`-haaraan — GitHub Pages julkaistaan automaattisesti.
2. Luo tunniste ja puske se rakentaaksesi ja liittääksesi tiedostot `ExcelChordDiagrams-Setup-win.exe`, `ExcelChordDiagrams-Installer-macos.dmg`, `manifest.xml` ja `SHA256SUMS.txt` **GitHub Releases** -sivulle:

```bash
git tag v1.4.0
git push origin v1.4.0
```

---

## Lisenssi

Koodi: [MIT-lisenssi](../../LICENSE).
Upotetut PDF-fontit (`Liberation Sans`): [SIL Open Font License 1.1](../../assets/fonts/OFL.txt).
Studion ääninäytteet: CC0 1.0 Public Domain & `jlearman.jRhodes3c` (CC BY 4.0) — katso [assets/samples/LICENSES.md](../../assets/samples/LICENSES.md).
