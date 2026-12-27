# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **[English](README.en.md)** | **Slovenčina** | [Všetkých 85 jazykov](../../README.md)

Doplnok pre Microsoft Excel, ktorý prevádza akordové značky, akordové postupy a značky hudobnej formy na **akordové diagramy vložené priamo do buniek** — obsahuje samostatné **100% Vektorové PDF štúdio pre viacero oblastí** (bez rasterizácie, bez JPEG artefaktov, bez servera), vstavanú kartu **Audio** pre realistické prehrávanie a export do **WAV / MP3 / MIDI**, **85 jazykov rozhrania** a **automatické aktualizácie**.

---

## Funkcie

- **Vložené priamo v bunkách**: diagramy nahrádzajú text v bunkách (`LocalImage` / *Umiestniť do bunky*) s automatickou zálohou cez OOXML.
- **Obojsmerný prevod Notácia ⇄ Diagram**: pôvodný text, vybrané hmaty, zámky, nástroj a ladenie sú uložené v atribúte `altText` obrázka — kedykoľvek môžete obnoviť text, priamo transponovať diagramy alebo zmeniť hmat.
- **15 nástrojov + vlastné ladenie**: 6/7/8-strunové gitary, guitalele, ukulele, mandolína, 4/5-strunové banjo, 4/5-strunová basgitara, domra, balalajka a 2-oktávový klavír. Upravte ľubovoľnú strunu samostatne alebo posuňte celé ladenie o ±½ tónu.
- **Globálna optimalizácia prechodov (Viterbiho algoritmus)**: vyberá najplynulejší sled hmatov naprieč celým vybraným rozsahom v smere čítania aktívneho jazyka rozhrania (LTR / RTL), vrátane úvodného akordu.
- **Palec (`0`) na 6. strune**: voliteľné (predvolene zapnuté) držanie palcom ponad krk na 6. strune pre ergonomické hmaty na 6-strunovej gitare (napr. `D/F#`: `6→0`, `5–4` prázdne, `3→1`, `2→3`, `1→2`).
- **Presný basový tón pri zlomkových akordoch**: v akordoch ako `C/G`, `D/F#`, `Am/F#` je basový tón zaručene najnižším znejúcim tónom.
- **Repetície, volty, cody a segno**: ostré vektorové značky (`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.S. con rep.`, `D.C.`, `D.C. con rep.`, `Fine`). Riadky s hornými značkami sa automaticky rozšíria a susedné akordy dostanú priehľadný horný okraj, takže všetky akordové mriežky zostanú rovnako veľké.
- **Prehrávanie a export zvuku (karta Audio)**: prehráva vybrané bunky v Exceli (`1 bunka = 1 takt`) s rešpektovaním všetkých opakovaní a skokov, ponúka 10 vstavaných štúdiových bánk vzoriek v kvalite 48 kHz, štýly hry pre strunové nástroje (*úder/strum*, *vybrnkávanie*, *jednotlivý úder*, *arpeggio*), klavírne štýly (*akord*, *arpeggio*, *rozložený akord* raz alebo opakovane), nastaviteľné taktové označenia a dĺžky akordov, 3 režimy vzorkovacej frekvencie a offline export do **WAV (16/24-bit)**, **MP3** a **MIDI**.
- **100% Vektorové PDF štúdio pre viacero oblastí**: živý náhľad po stranách, 0 % rastrového/JPEG šumu, pridanie **viacerých oblastí z Excelu** na jeden alebo viacero hárkov, **zarovnanie oblastí voči sebe** alebo okrajom strany, všetky formáty ISO / US / ANSI / ARCH, prispôsobenie veľkosti výberu, vlastné a kombinované formáty, okraje zo 4 strán a orámovanie buniek.
- **85 jazykov rozhrania**: automatické sledovanie **jazyka Excelu**, **jazyka systému** alebo **ručný** výber (automatický návrat k angličtine pri nepodporovaných jazykoch).
- **Automatické aktualizácie**: na pozadí kontroluje `version.json` a aktualizácie aplikuje jedným kliknutím (alebo ponúkne odkaz na najnovší inštalátor pri zmene manifestu).
- **Vstavaná história Späť**: 15 krokov obnovujúcich obsah buniek, výšky riadkov a šírky stĺpcov.

---

## Inštalácia

Stiahnite si inštalátor pre váš operačný systém z [**GitHub Releases**](https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest).
Nevyžaduje Node.js, lokálny server ani práva správcu.

### Windows (Desktop Excel)

1. Stiahnite **`ExcelChordDiagrams-Setup-win.exe`**.
2. Spustite inštalátor (ak Windows SmartScreen upozorní na nepodpísaný súbor: *Ďalšie informácie → Napriek tomu spustiť*).
3. Reštartujte Microsoft Excel.
4. Kliknite na **Chord Diagrams** na karte **Domov** (alebo *Vložiť → Doplnky → Doplnky vývojára*).

**Odinštalovanie**: *Nastavenia Windows → Aplikácie → Excel Chord Diagrams (Excel Add-in) → Odinštalovať*.

### macOS (Desktop Excel)

1. Stiahnite **`ExcelChordDiagrams-Installer-macos.dmg`**.
2. Otvorte `.dmg`, kliknite pravým tlačidlom na **`Install Excel Chord Diagrams.app`** → **Otvoriť**.
3. Reštartujte Microsoft Excel.
4. Otvorte **Vložiť → Doplnky → Moje doplnky** (alebo **Domov → Chord Diagrams**).

**Odinštalovanie**: otvorte `.dmg` a spustite **`Uninstall Excel Chord Diagrams.app`** (alebo vymažte `~/Library/Containers/com.microsoft.Excel/Data/Documents/wef/excel-chord-diagrams.xml`) a reštartujte Excel.

### Excel pre web / Linux

1. Stiahnite **`manifest.xml`** z najnovšieho vydania (alebo priamo z `https://mykola-lyutenko.github.io/excel-chord-diagrams/manifest.xml`).
2. Otvorte zošit v Exceli pre web.
3. Prejdite na **Domov → Doplnky → Ďalšie doplnky → Moje doplnky → Nahrať môj doplnok** a vyberte `manifest.xml`.

---

## Rýchly štart

1. Zapíšte akordy alebo akordové postupy do buniek v Exceli (jeden akord alebo viac taktov v bunke).
2. Otvorte panel **Chord Diagrams** a zvoľte nástroj a ladenie.
3. Vyberte bunky alebo celý zápis skladby (bežné nadpisy ako `INTRO` alebo `VERSE` sa automaticky ignorujú) a kliknite na **Previesť výber na diagramy**.
4. Kliknite na ľubovoľnú bunku s akordom pre prepínanie hmatov v **Inšpektore bunky**, transponujte výber (`-2`, `-1`, `+1`, `+2`) alebo otvorte **Vektorové PDF štúdio**.
5. Prepnite na kartu **Audio**, kde si môžete vypočuť vybraný rozsah, zvoliť rytmické brnkanie, vybrnkávanie prstami alebo klavírny sprievod, upraviť taktové označenie a dĺžky akordov v bunkách a exportovať do **WAV**, **MP3** alebo **MIDI**.

---

## Syntax notácie

### Akordy a postupy

| Syntax | Význam |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Jednotlivý akord (predvolená medzinárodná `B`/`Bb`; európska `H`/`B` v Nastaveniach) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Zlomkový akord (basový tón je prísne najnižší) |
| `Am F C G` alebo `\| Am \| F \| C \| G \|` | Postup v jednej bunke (`\|` vykreslí prerušovanú taktovú čiaru) |
| `N.C.` / `%` (alebo `𝄎`) | Pomlčka bez akordu / zopakovanie predchádzajúceho taktu na karte Audio |

### Repetície, volty, cody a navigácia (medzinárodná notácia)

| Syntax | Vykreslená značka |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Začiatok / koniec / dvojitá značka repetície |
| `:\| x2` / `:\| ×3` / `:\| 4x` | Koniec repetície s počtom opakovaní |
| `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `1. Am7` | Zátvorka volty nad akordom (vrátane viacerých koncoviek a vnorených volt) |
| `Segno` alebo `𝄋` | Značka Segno |
| `Coda` alebo `𝄌` alebo `⊕` | Značka Coda s popisom |
| `To Coda` / `al Coda` / `→ Coda` | Pokyn na skok na Codu |
| `D.S.`, `D.S. con rep.`, `D.S. al Coda`, `D.S. al Fine` | Návrat na Segno (`con rep.` pri návrate znova prehrá vnútorné repetície) |
| `D.C.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | Návrat na začiatok (`con rep.` s opakovaniami) a záver |

Značky fungujú **popri akordoch** (`Segno |: Cmaj9 C`, `[1.] Am7`, `G/B :| x2`, `G/B (To Coda)`) aj v **samostatných bunkách** (`Coda`, `D.S. al Coda`, `|:`).

### Ukážkový zápis skladby v Exceli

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

## Podporované nástroje

| Kategória | Nástroje |
| --- | --- |
| **Gitary** | 6-strunová gitara (Standard, Eb, D, Drop D, Double Drop D, Drop C, DADGAD, Open G/D/E), 7-strunová klasická (Open G), 7-strunová elektrická, 8-strunová gitara, guitalele |
| **Ľudové / malé** | Ukulele (High-G, Low-G, D-ladenie, barytón), mandolína / 4-strunová domra, 4-strunové tenorové banjo / buzuki, 5-strunové banjo, 3-strunová domra, 3-strunová balalajka |
| **Basgitary** | 4-strunová basgitara, 5-strunová basgitara |
| **Klávesové nástroje** | Klavír / syntetizátor (plávajúca 2-oktávová klaviatúra ukotvená na `C/F`, hmaty pre 1 ruku až do 5 tónov v rozsahu nóny, verné zlomkové obraty a vedenie hlasov) |

Jednotlivé struny môžete preladiť alebo celé ladenie transponovať o ±½ tónu priamo v paneli doplnku.

---

## Vektorové PDF štúdio (viacero oblastí)

Vstavaný export do PDF v Exceli aj *Microsoft Print to PDF* opätovne komprimujú obrázky v bunkách do stratového formátu JPEG, čo vytvára viditeľné artefakty okolo čiar.
**Vektorové PDF štúdio** generuje **100% vektorové PDF** priamo z SVG primitív a vložených TrueType písiem (žiadne rastrové obrázky, žiadny JPEG):

- **Viacero oblastí na jednom alebo viacerých hárkoch**:
  - **+ Pridať výber** a **+ Pridať hárok** zachytia ďalšie oblasti priamo z Excelu na aktuálnu alebo novú stranu PDF.
  - Každá oblasť má vlastné zarovnanie, mierku, orámovanie, motív aj cieľovú stranu.
- **Relatívne zarovnanie medzi oblasťami**:
  - Keď na strane zdieľajú priestor 2 a viac oblastí, ukotvite ľubovoľnú oblasť voči inej: **pod oblasťou**, **nad oblasťou**, **vpravo od oblasti**, **vľavo od oblasti** alebo **prekrytie / zarovnanie podľa osi**.
  - Zarovnanie podľa osi: **začiatok**, **stred**, **koniec** alebo **prispôsobiť veľkosti kotvy**.
  - Nastaviteľná medzera, jemný posun `X / Y` a rýchle akcie: **Pod seba**, **Vedľa seba**, **Rozložiť zvisle / vodorovne**.
- **Formáty papiera**:
  - **Prispôsobiť výberu** (automaticky obalí všetky oblasti na strane + okraje)
  - **Všetky štandardy ISO**: `A0–A10`, `B0–B10`, `C0–C10`, `RA0–RA4`, `SRA0–SRA4`
  - **Štandardy US**: `US Letter`, `Legal`, `Tabloid/Ledger`, `Half Letter`, `Junior Legal`, `Executive`, `Government Letter`, `Folio`, `ANSI A–E`, `ARCH A–E / E1`
  - **Vlastné a kombinované formáty**: `mm / cm / in / pt`, viac listov (`A4×3`), spojené listy (`A4 + A5`), zmiešané osi a prepísanie pre jednotlivé strany
- **Okraje, orámovanie a zarovnanie**: okraje zo 4 strán, zarovnanie `3×3` na hárok pre každý blok, orámovanie (bez orámovania / jemná mriežka / orámovanie Excel / oboje).

---

## Prehrávanie a export zvuku (karta Audio)

Samostatná karta **Audio** prehráva vybrané bunky Excelu (prevedené diagramy s ich presne uloženými hmatmi a ladením, aj čistý text akordov) a exportuje zvukové súbory úplne offline bez servera:

- **1 bunka = 1 takt, formátovanie jednotlivých buniek a rozvinutie hudobnej formy**:
  - **Tempo a taktové označenie** a **Štýl hry** sa správajú ako formátovanie buniek v Exceli: použijú sa na celý výber, jednu bunku alebo ľubovoľnú podmnožinu taktov (v Exceli alebo na časovej osi kliknutím, klávesmi `Shift`, `Ctrl` či kliknutím na nadpis sekcie) a každá bunka si uchová vlastné BPM, taktové označenie, rozdelenie trvania akordov (`3 + 1` atď.) a štýl hry.
  - Automaticky rozvíja repetície (`|: ... :|`, `xN`), viacnásobné a vnorené volty (`[1-2.]`, `[1.]`, `[2.] :|`, `[3.]`), `Segno`, `Coda`, `To Coda`, `D.S.` / `D.S. con rep.`, `D.C.` / `D.C. con rep.`, `Fine`, pomlčky (`N.C.`) a znaky opakovania taktu (`%`).
  - Podporuje nastaviteľné taktové označenia (`4/4`, `3/4`, `2/4`, `6/8`, `12/8`, `5/4`, `7/8`, vlastné), tempo (`BPM`), metronóm a živé zvýrazňovanie aktuálneho taktu.
- **Štýly hry pre strunové nástroje**:
  - **Brnkanie (Strum)** — vstavané predvoľby a krokový mriežkový editor (`↓`, `↓s`, `↑`, `✕`, `B`, tlmenie).
  - **Vybrnkávanie (Fingerpicking)** — maticový editor rolí strún (`1`, `2`, `3`, `B2`, `B`).
  - **Úder** alebo **Arpeggio** — zahrá buď raz na začiatku akordu, **alebo sa opakuje vo zvolenej rytmickej hodnote** (`1/1`, `1/2.`, `1/2`, `1/4.`, `1/4`, `1/8.`, `1/8`, `1/8T`, `1/16`), s nastaviteľným smerom a časovaním rozkladu.
- **Štýly hry pre klavír**:
  - **Blokový akord**, **Arpeggio** alebo **Rozložený akord** (maticový editor hlasov).
  - Každý režim hrá buď **raz na začiatku každého akordu**, alebo sa **opakuje vo zvolenej rytmickej hodnote** (celá, polová, štvrťová, osminová, bodkovaná a triolová hodnota).
- **Štúdiové vzorky 48 kHz a nastaviteľná vzorkovacia frekvencia**:
  - 10 vstavaných štúdiových bánk vzoriek 48 kHz (akustické gitary s kovovými aj nylonovými strunami, elektrická gitara, ukulele, basgitara, koncertné krídlo, elektrické piano, harfa / brnkací nástroj) + záložný syntetizátor s nulovou latenciou.
  - **3 živé režimy vzorkovacej frekvencie**: **Auto** (`48 kHz` s automatickým prepnutím na systémovú frekvenciu ovládača OS), **Systémová** a **Ručná** (s bezpečným návratom na systémovú frekvenciu, ak zvukový ovládač OS požadovanú frekvenciu odmietne).
- **Offline export zvukových súborov**:
  - Export jedným kliknutím do **WAV** (`16-bit` / `24-bit PCM` s voliteľnou vzorkovacou frekvenciou), **MP3** (`128 / 192 / 256 / 320 kbps`) a **MIDI** (`.mid`).

---

## Jazyk rozhrania a automatické aktualizácie

- **Zdroj jazyka** (*Nastavenia → Jazyk rozhrania*):
  - **Podľa jazyka Excel** (predvolené), **Podľa jazyka systému** alebo **Ručne** (85 jazykov).
  - Nepodporované jazyky Excelu/OS sa automaticky prepnú na **angličtinu**.
  - Ak je ako jazyk Excelu/OS zistená ruština, zobrazí sa výzva s ponukou **ukrajinčiny**, **angličtiny** alebo **jazyka krajiny používateľa** (ak je podporovaný).
- **Automatické aktualizácie** (*Nastavenia → Automatické aktualizácie*):
  - Pri spustení automaticky kontroluje `version.json`.
  - Webové aktualizácie aplikuje plynulo (alebo cez **Aktualizovať teraz**); pri zmene manifestu odkáže priamo na najnovší inštalátor.

---

## Lokálny vývoj a vydávanie verzií

Vyžaduje **Node.js 20+**.

```bash
npm install
npm test              # Spustiť všetky testy Vitest
npm run dev           # Lokálny HTTPS vývojový server na https://localhost:3443
npm run build:pages   # Zostaviť statický balík GitHub Pages + manifest.xml + version.json
```

### Vydanie novej verzie

1. Zvýšte verziu v `package.json`, spravte commit a push do `main` — GitHub Pages sa nasadí automaticky.
2. Vytvorte tag a odošlite ho, čím sa zostavia a pripoja `ExcelChordDiagrams-Setup-win.exe`, `ExcelChordDiagrams-Installer-macos.dmg`, `manifest.xml` a `SHA256SUMS.txt` do **GitHub Releases**:

```bash
git tag v1.4.0
git push origin v1.4.0
```

---

## Licencia

Kód: [MIT License](../../LICENSE).
Vložené PDF písma (`Liberation Sans`): [SIL Open Font License 1.1](../../assets/fonts/OFL.txt).
Štúdiové zvukové vzorky: CC0 1.0 Public Domain a `jlearman.jRhodes3c` (CC BY 4.0) — pozrite [assets/samples/LICENSES.md](../../assets/samples/LICENSES.md).
