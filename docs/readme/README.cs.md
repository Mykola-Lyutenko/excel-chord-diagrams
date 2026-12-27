# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **[English](README.en.md)** | **Čeština** | [Všech 85 jazyků](../../README.md)

Doplněk pro Microsoft Excel, který převádí akordové značky, akordové postupy a značky hudební formy na **akordové diagramy vložené přímo uvnitř buněk** — obsahuje nezávislé **100% Vektorové PDF Studio pro více oblastí** (bez rasterizace, bez JPEG artefaktů, bez serveru), vestavěnou kartu **Audio** pro realistické přehrávání a export do **WAV / MP3 / MIDI**, **85 jazyků rozhraní** a **automatické aktualizace**.

---

## Funkce

- **Vloženo přímo v buňkách**: diagramy nahrazují text uvnitř buněk (`LocalImage` / *Umístit do buňky*) s automatickou zálohou přes OOXML.
- **Obousměrný převod Notace ⇄ Diagram**: původní text, zvolené hmaty, zámky, nástroj a ladění jsou uloženy v atributu `altText` obrázku — kdykoli můžete obnovit text, přímo transponovat diagramy nebo změnit hmat.
- **15 nástrojů + vlastní ladění**: 6/7/8strunné kytary, guitalele, ukulele, mandolína, 4/5strunné banjo, 4/5strunná baskytara, domra, balalajka a 2oktávový klavír. Upravte libovolnou strunu zvlášť nebo posuňte celé ladění o ±½ tónu.
- **Globální optimalizace přechodů (Viterbiho algoritmus)**: vybírá nejpřirozenější sled hmatů napříč celým vybraným rozsahem ve směru čtení aktivního jazyka rozhraní (LTR / RTL), včetně úvodního akordu.
- **Palec (`0`) na 6. struně**: volitelný (ve výchozím nastavení zapnutý) přehmat palcem přes krk na 6. struně pro ergonomické hmaty na 6strunné kytaře (např. `D/F#`: `6→0`, `5–4` prázdné, `3→1`, `2→3`, `1→2`).
- **Přesný basový tón u zlomkových akordů**: u akordů jako `C/G`, `D/F#`, `Am/F#` je basový tón zaručeně nejnižším znějícím tónem.
- **Repetice, volty, cody a segno**: ostré vektorové značky (`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.S. con rep.`, `D.C.`, `D.C. con rep.`, `Fine`). Řádky s horními značkami se automaticky rozšíří a sousední akordy dostanou průhledný horní okraj, takže všechny akordové mřížky zůstanou stejně velké.
- **Přehrávání a export zvuku (karta Audio)**: přehrává vybrané buňky Excelu (`1 buňka = 1 takt`) s respektováním všech repeticí a skoků, nabízí 10 vestavěných 48 kHz studiových bank samplů, styly hry pro pražcové nástroje (*úhoz / strum*, *vybrnkávání prsty*, *jednotlivý úder*, *arpeggio*), styly pro klavír (*akord*, *arpeggio*, *rozložený akord* jednou nebo s opakováním), nastavitelné takty a délky akordů, 3 režimy vzorkovací frekvence a offline export do **WAV (16/24-bit)**, **MP3** a **MIDI**.
- **100% Vektorové PDF Studio pro více oblastí**: živý náhled po stránkách, 0 % rastrového/JPEG šumu, přidání **více oblastí z Excelu** na jeden nebo více listů, **zarovnání oblastí vůči sobě** nebo k okrajům stránky, všechny formáty ISO / US / ANSI / ARCH, přizpůsobení velikosti výběru, vlastní a kombinované formáty, okraje ze 4 stran a ohraničení buněk.
- **85 jazyků rozhraní**: automatické přebírání **jazyka Excelu**, **jazyka systému** nebo **ruční** výběr (automatický návrat k angličtině u nepodporovaných jazyků).
- **Automatické aktualizace**: na pozadí kontroluje `version.json` a aktualizace instaluje jedním kliknutím (nebo nabídne odkaz na nejnovější instalátor při změně manifestu).
- **Vestavěná historie Zpět**: 15 kroků obnovujících obsah buněk, výšky řádků i šířky sloupců.

---

## Instalace

Stáhněte si instalátor pro váš operační systém z [**GitHub Releases**](https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest).
Nevyžaduje Node.js, lokální server ani oprávnění správce.

### Windows (Desktop Excel)

1. Stáhněte **`ExcelChordDiagrams-Setup-win.exe`**.
2. Spusťte instalátor (pokud Windows SmartScreen upozorní na nepodepsaný soubor: *Další informace → Přesto spustit*).
3. Restartujte Microsoft Excel.
4. Klikněte na **Chord Diagrams** na kartě **Domů** (nebo *Vložení → Doplňky → Doplňky vývojáře*).

**Odinstalace**: *Nastavení Windows → Aplikace → Excel Chord Diagrams (Excel Add-in) → Odinstalovat*.

### macOS (Desktop Excel)

1. Stáhněte **`ExcelChordDiagrams-Installer-macos.dmg`**.
2. Otevřete `.dmg`, klikněte pravým tlačítkem na **`Install Excel Chord Diagrams.app`** → **Otevřít**.
3. Restartujte Microsoft Excel.
4. Otevřete **Vložení → Doplňky → Moje doplňky** (nebo **Domů → Chord Diagrams**).

**Odinstalace**: otevřete `.dmg` a spusťte **`Uninstall Excel Chord Diagrams.app`** (nebo smažte `~/Library/Containers/com.microsoft.Excel/Data/Documents/wef/excel-chord-diagrams.xml`) a restartujte Excel.

### Excel pro web / Linux

1. Stáhněte **`manifest.xml`** z nejnovějšího vydání (nebo přímo z `https://mykola-lyutenko.github.io/excel-chord-diagrams/manifest.xml`).
2. Otevřete sešit v Excelu pro web.
3. Přejděte na **Domů → Doplňky → Další doplňky → Moje doplňky → Nahrát můj doplněk** a vyberte `manifest.xml`.

---

## Rychlý start

1. Zapište akordy nebo akordové postupy do buněk v Excelu (jeden akord nebo více taktů v jedné buňce).
2. Otevřete podokno **Chord Diagrams** a vyberte nástroj a ladění.
3. Vyberte buňky nebo celý zápis skladby (běžné nadpisy jako `INTRO` nebo `VERSE` se automaticky ignorují) a klikněte na **Převést výběr na diagramy**.
4. Klikněte na libovolnou buňku s akordem pro přepínání hmatů v **Inspektoru buňky**, transponujte výběr (`-2`, `-1`, `+1`, `+2`) nebo otevřete **Vektorové PDF Studio**.
5. Přepněte na kartu **Audio**, kde si můžete vybranou oblast poslechnout, zvolit doprovod úhozy, vybrnkáváním nebo na klavír, upravit taktové označení i délky akordů v buňkách a exportovat do **WAV**, **MP3** nebo **MIDI**.

---

## Syntaxe notace

### Akordy a postupy

| Syntaxe | Význam |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Jednotlivý akord (výchozí mezinárodní `B`/`Bb`; evropská `H`/`B` v Nastavení) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Zlomkový akord (basový tón je přísně nejnižší) |
| `Am F C G` nebo `\| Am \| F \| C \| G \|` | Postup v jedné buňce (`\|` vykreslí přerušovanou taktovou čáru) |
| `N.C.` / `%` (nebo `𝄎`) | Pomlka bez akordu / opakování předchozího taktu na kartě Audio |

### Repetice, volty, cody a navigace (mezinárodní notace)

| Syntaxe | Vykreslená značka |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Začátek / konec / dvojitá značka repetice |
| `:\| x2` / `:\| ×3` / `:\| 4x` | Konec repetice s počtem opakování |
| `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `1. Am7` | Závorka volty nad akordem (včetně více zakončení a vnořených volt) |
| `Segno` nebo `𝄋` | Značka Segno |
| `Coda` nebo `𝄌` nebo `⊕` | Značka Coda s popiskem |
| `To Coda` / `al Coda` / `→ Coda` | Pokyn ke skoku na Codu |
| `D.S.`, `D.S. con rep.`, `D.S. al Coda`, `D.S. al Fine` | Návrat na Segno (`con rep.` při návratu znovu přehraje vnitřní repetice) |
| `D.C.`, `D.C. con rep.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | Návrat na začátek (`con rep.` s repeticemi) a závěr |

Značky fungují jak **spolu s akordy** (`Segno |: Cmaj9 C`, `[1.] Am7`, `G/B :| x2`, `G/B (To Coda)`), tak v **samostatných buňkách** (`Coda`, `D.S. al Coda`, `|:`).

### Ukázkový zápis skladby v Excelu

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

| Kategorie | Nástroje |
| --- | --- |
| **Kytary** | 6strunná kytara (Standard, Eb, D, Drop D, Double Drop D, Drop C, DADGAD, Open G/D/E), 7strunná klasická (Open G), 7strunná elektrická, 8strunná kytara, guitalele |
| **Lidové / malé** | Ukulele (High-G, Low-G, D-ladění, baryton), mandolína / 4strunná domra, 4strunné tenorové banjo / buzuki, 5strunné banjo, 3strunná domra, 3strunná balalajka |
| **Baskytary** | 4strunná baskytara, 5strunná baskytara |
| **Klávesové nástroje** | Klavír / syntezátor (plovoucí 2oktávová klaviatura ukotvená na `C/F`, hmaty jednou rukou až do 5 tónů v rozsahu nóny, skutečné basové obraty a vedení hlasů) |

Jednotlivé struny můžete přeladit nebo celé ladění transponovat o ±½ tónu přímo v podokně doplňku.

---

## Vektorové PDF Studio (více oblastí)

Vestavěný export do PDF v Excelu i *Microsoft Print to PDF* znovu komprimují obrázky v buňkách do ztrátového formátu JPEG, což vytváří viditelné artefakty kolem čar.
**Vektorové PDF Studio** generuje **100% vektorové PDF** přímo z SVG primitiv a vložených TrueType písem (žádné rastrové obrázky, žádný JPEG):

- **Více oblastí na jednom nebo více listech**:
  - **+ Přidat výběr** a **+ Přidat list** zachytí další oblasti přímo z Excelu na aktuální nebo novou stránku PDF.
  - Každá oblast má vlastní zarovnání, měřítko, ohraničení, motiv i cílovou stránku.
- **Relativní zarovnání mezi oblastmi**:
  - Pokud stránku sdílí 2 a více oblastí, ukotvěte libovolnou oblast vůči jiné: **pod oblastí**, **nad oblastí**, **vpravo od oblasti**, **vlevo od oblasti** nebo **překrytí / zarovnání podle osy**.
  - Zarovnání podle osy: **začátek**, **střed**, **konec** nebo **přizpůsobit velikosti kotvy**.
  - Nastavitelná mezera, jemný posun `X / Y` a rychlé akce: **Pod sebe**, **Vedle sebe**, **Rozložit svisle / vodorovně**.
- **Formáty papíru**:
  - **Přizpůsobit výběru** (automaticky obalí všechny oblasti na stránce + okraje)
  - **Všechny standardy ISO**: `A0–A10`, `B0–B10`, `C0–C10`, `RA0–RA4`, `SRA0–SRA4`
  - **Standardy US**: `US Letter`, `Legal`, `Tabloid/Ledger`, `Half Letter`, `Junior Legal`, `Executive`, `Government Letter`, `Folio`, `ANSI A–E`, `ARCH A–E / E1`
  - **Vlastní a kombinované formáty**: `mm / cm / in / pt`, více listů (`A4×3`), spojené listy (`A4 + A5`), smíšené osy a přepsání pro jednotlivé stránky
- **Okraje, ohraničení a zarovnání**: okraje ze 4 stran, zarovnání `3×3` na list pro každý blok, ohraničení (bez ohraničení / jemná mřížka / ohraničení Excel / obojí).

---

## Přehrávání a export zvuku (karta Audio)

Samostatná karta **Audio** přehrává vybrané buňky Excelu (jak převedené diagramy s jejich přesně uloženými hmaty a laděním, tak prostý text akordů) a exportuje zvukové soubory zcela offline bez jakéhokoli serveru:

- **1 buňka = 1 takt, stylování po buňkách a rozvinutí hudební formy**:
  - **Tempo a takt** a **Styl hry** fungují jako formátování buněk v Excelu: použijí se na celý výběr, jednotlivou buňku nebo libovolnou podmnožinu taktů (v Excelu nebo na časové ose kliknutím, pomocí `Shift`, `Ctrl` či kliknutím na záhlaví sekce) a každá buňka si zachová vlastní BPM, takt, rozdělení délek akordů (`3 + 1` atd.) a styl hry.
  - Automaticky rozvíjí repetice (`|: ... :|`, `xN`), více zakončení a vnořené volty (`[1-2.]`, `[1.]`, `[2.] :|`, `[3.]`), `Segno`, `Coda`, `To Coda`, `D.S.` / `D.S. con rep.`, `D.C.` / `D.C. con rep.`, `Fine`, pomlky (`N.C.`) i značky opakování předchozího taktu (`%`).
  - Podporuje nastavitelné takty (`4/4`, `3/4`, `2/4`, `6/8`, `12/8`, `5/4`, `7/8`, vlastní), tempo (`BPM`), metronom a živé zvýraznění aktuálního taktu.
- **Styly hry pro pražcové nástroje**:
  - **Úhoz (Strum)** — vestavěné předvolby a krokový mřížkový editor (`↓`, `↓s`, `↑`, `✕`, `B`, tlumení).
  - **Vybrnkávání prsty (Fingerpicking)** — maticový editor rolí strun (`1`, `2`, `3`, `B2`, `B`).
  - **Úhoz** nebo **Arpeggio** — jednou na začátku akordu **nebo s opakováním ve zvolené rytmické hodnotě** (`1/1`, `1/2.`, `1/2`, `1/4.`, `1/4`, `1/8.`, `1/8`, `1/8T`, `1/16`), s nastavitelným směrem a časováním rozkladu.
- **Styly hry pro klavír**:
  - **Blokový akord**, **Arpeggio** nebo **Rozložený akord** (editor matice hlasů).
  - Každý režim zní buď **jednou na začátku každého akordu**, nebo **se opakuje ve zvolené rytmické hodnotě** (celá, půlová, čtvrťová, osminová, tečkovaná a triolová délka).
- **48 kHz studiové samply a nastavitelná vzorkovací frekvence**:
  - 10 vestavěných 48 kHz studiových bank samplů (akustické kytary s kovovými a nylonovými strunami, elektrická kytara, ukulele, baskytara, koncertní křídlo, elektrické piano, harfa/drnkací nástroj) + záložní syntezátor s nulovou latencí.
  - **3 režimy živé vzorkovací frekvence**: **Automatický** (`48 kHz` s automatickým přepnutím na systémovou frekvenci ovladače OS), **Systémový** a **Ruční** (s bezpečným návratem na systémovou frekvenci, pokud zvukový ovladač OS požadovanou frekvenci odmítne).
- **Offline export zvukových souborů**:
  - Export jedním kliknutím do **WAV** (`16-bit` / `24-bit PCM` s volitelnou vzorkovací frekvencí), **MP3** (`128 / 192 / 256 / 320 kbps`) a **MIDI** (`.mid`).

---

## Jazyk rozhraní a automatické aktualizace

- **Zdroj jazyka** (*Nastavení → Jazyk rozhraní*):
  - **Podle jazyka Excel** (výchozí), **Podle jazyka systému** nebo **Ručně** (85 jazyků).
  - Nepodporované jazyky Excelu/OS se automaticky přepnou na **angličtinu**.
  - Pokud je jako jazyk Excelu/OS zjištěna ruština, zobrazí se výzva s nabídkou **ukrajinštiny**, **angličtiny** nebo **jazyka země uživatele** (pokud je podporován).
- **Automatické aktualizace** (*Nastavení → Automatické aktualizace*):
  - Při spuštění automaticky kontroluje `version.json`.
  - Webové aktualizace aplikuje plynule (nebo přes **Aktualizovat nyní**); při aktualizaci manifestu odkáže přímo na nejnovější instalátor.

---

## Lokální vývoj a vydávání verzí

Vyžaduje **Node.js 20+**.

```bash
npm install
npm test              # Spustit všechny testy Vitest
npm run dev           # Lokální HTTPS vývojový server na https://localhost:3443
npm run build:pages   # Sestavit statický balíček GitHub Pages + manifest.xml + version.json
```

### Vydání nové verze

1. Zvyšte verzi v `package.json`, udělejte commit a push do `main` — GitHub Pages se nasadí automaticky.
2. Vytvořte tag a odešlete jej, čímž se sestaví a připojí `ExcelChordDiagrams-Setup-win.exe`, `ExcelChordDiagrams-Installer-macos.dmg`, `manifest.xml` a `SHA256SUMS.txt` do **GitHub Releases**:

```bash
git tag v1.4.0
git push origin v1.4.0
```

---

## Licence

Kód: [MIT License](../../LICENSE).
Vložená PDF písma (`Liberation Sans`): [SIL Open Font License 1.1](../../assets/fonts/OFL.txt).
Studiové zvukové samply: CC0 1.0 Public Domain a `jlearman.jRhodes3c` (CC BY 4.0) — viz [assets/samples/LICENSES.md](../../assets/samples/LICENSES.md).
