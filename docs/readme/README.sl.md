# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **[English](README.en.md)** | **Slovenščina** | [Vseh 85 jezikov](../../README.md)

Dodatek za Microsoft Excel, ki zapise akordov, progresije in oznake glasbene oblike pretvori v **akordne diagrame, vdelane neposredno v celice** — z neodvisnim **100 % vektorskim PDF Studiom za več obsegov** (brez rastriranja, brez JPEG artefaktov, brez strežniškega zaledja), vgrajenim zavihkom **Audio** za realistično predvajanje in izvoz v **WAV / MP3 / MIDI**, **85 jeziki vmesnika** ter **samodejnimi posodobitvami**.

---

## Zmogljivosti

- **Vdelani neposredno v celice**: diagrami nadomestijo besedilo znotraj celic (`LocalImage` / *Place in Cell*) s samodejno rezervo OOXML.
- **Dvosmerno Zapis ⇄ Diagram**: izvirno besedilo, izbrani prijemi, zaklepi, instrument in uglasitev so shranjeni v atributu `altText` slike — kadarkoli lahko povrnete besedilo, neposredno transponirate diagrame ali zamenjate prijem.
- **15 instrumentov + uglasitve po meri**: 6/7/8-strunske kitare, guitalele, ukulele, mandolina, 4/5-strunski bendžo, 4/5-strunski bas, domra, balalajka in 2-oktavni klavir. Uredite posamezno struno ali premaknite celotno uglasitev za ±½ tona.
- **Globalna optimizacija prehodov (Viterbijev algoritem)**: izbere najbolj tekoče zaporedje prijemov skozi celoten izbrani obseg v smeri branja aktivnega jezika vmesnika (LTR / RTL), vključno z začetnim akordom.
- **Palec (`0`) na 6. struni**: izbirni (privzeto omogočen) prijem s palcem čez vrat na 6. struni za ergonomske prijeme na 6-strunski kitari (npr. `D/F#`: `6→0`, `5–4` prazni, `3→1`, `2→3`, `1→2`).
- **Strog basovski ton pri lomljenih akordih**: pri `C/G`, `D/F#`, `Am/F#` je basovski ton zagotovo najnižji zveneči ton.
- **Reprize, volte, Coda in Segno**: ostre vektorske oznake (`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.S. con rep.`, `D.C.`, `D.C. con rep.`, `Fine`). Vrstice z zgornjimi oznakami se samodejno razširijo, sosednji akordi pa dobijo prosojen zgornji odmik, da vse akordne mreže ohranijo enako velikost.
- **Predvajanje in izvoz zvoka (zavihek Audio)**: predvaja izbrane celice programa Excel (`1 celica = 1 takt`) ob upoštevanju vseh ponovitev in skokov, z 10 vgrajenimi 48 kHz studijskimi bankami vzorcev, slogi igranja za brenkala (*brenkanje/strum*, *prstno ubiranje*, *enkratni udarec*, *arpeggio*), klavirskimi slogi (*akord*, *arpeggio*, *razloženi akord* enkrat ali ponavljajoče), nastavljivimi takti in trajanji akordov, 3 načini frekvence vzorčenja ter izvozom brez povezave v **WAV (16/24-bit)**, **MP3** in **MIDI**.
- **100 % Vektorski PDF Studio za več obsegov**: predogled po straneh v živo, 0 % rastrskega/JPEG šuma, dodajanje **več obsegov Excel** na isto ali ločene strani, **poravnava obsegov glede na drug obseg** ali robove strani, vsi formati ISO / US / ANSI / ARCH, prilagoditev velikosti strani izboru, formati po meri in kombinirani formati, robovi na vseh 4 straneh in obrobe celic.
- **85 jezikov vmesnika**: samodejno sledi **jeziku Excel**, **jeziku operacijskega sistema** ali **ročni** izbiri (samodejni preklop na angleščino za nepodprte jezike).
- **Samodejne posodobitve**: v ozadju preverja `version.json` in namesti posodobitve z enim klikom (ali ponudi povezavo do najnovejšega namestitvenega programa ob spremembi manifesta).
- **Vgrajeno Razveljavi**: 15-stopenjska zgodovina za obnovitev vsebine celic, višin vrstic in širin stolpcev.

---

## Namestitev

Prenesite namestitveni program za svoj operacijski sistem z [**GitHub Releases**](https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest).
Node.js, lokalni strežnik ali skrbniške pravice niso potrebni.

### Windows (namizni Excel)

1. Prenesite **`ExcelChordDiagrams-Setup-win.exe`**.
2. Zaženite namestitveni program (če Windows SmartScreen opozori na nepodpisano datoteko: *Več informacij → Vseeno zaženi*).
3. Znova zaženite Microsoft Excel.
4. Na zavihku **Osnovno** kliknite **Chord Diagrams** (ali *Vstavljanje → Dodatki → Dodatki za razvijalce*).

**Odstranitev**: *Nastavitve sistema Windows → Aplikacije → Excel Chord Diagrams (Excel Add-in) → Odstrani*.

### macOS (namizni Excel)

1. Prenesite **`ExcelChordDiagrams-Installer-macos.dmg`**.
2. Odprite `.dmg`, z desnim klikom kliknite **`Install Excel Chord Diagrams.app`** → **Odpri**.
3. Znova zaženite Microsoft Excel.
4. Odprite **Vstavljanje → Dodatki → Moji dodatki** (ali **Osnovno → Chord Diagrams**).

**Odstranitev**: odprite `.dmg` in zaženite **`Uninstall Excel Chord Diagrams.app`** (ali izbrišite `~/Library/Containers/com.microsoft.Excel/Data/Documents/wef/excel-chord-diagrams.xml`) ter znova zaženite Excel.

### Excel za splet / Linux

1. Prenesite **`manifest.xml`** iz najnovejše izdaje (ali neposredno s `https://mykola-lyutenko.github.io/excel-chord-diagrams/manifest.xml`).
2. Odprite delovni zvezek v Excelu za splet.
3. Pojdite v **Osnovno → Dodatki → Več dodatkov → Moji dodatki → Naloži moj dodatek** in izberite `manifest.xml`.

---

## Hitri začetek

1. Vnesite akorde ali progresije v celice programa Excel (en akord ali več taktov v eni celici).
2. Odprite podokno opravil **Chord Diagrams** ter izberite instrument in uglasitev.
3. Izberite celice ali celotno tabelo (navadni naslovi, kot sta `INTRO` ali `VERSE`, so samodejno prezrti) in kliknite **Pretvori izbor v diagrame**.
4. Kliknite katerokoli akordno celico za menjavo prijemov v **Pregledovalniku celice**, transponirajte izbor (`-2`, `-1`, `+1`, `+2`) ali odprite **Vektorski PDF Studio**.
5. Preklopite na zavihek **Audio**, da poslušate izbrani obseg, izberete brenkanje, prstno ubiranje ali klavirsko spremljavo, prilagodite taktovski način in trajanja akordov po celicah ter izvozite v **WAV**, **MP3** ali **MIDI**.

---

## Sintaksa notacije

### Akordi in progresije

| Sintaksa | Pomen |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Posamezen akord (privzeto mednarodna `B`/`Bb`; evropska `H`/`B` v Nastavitvah) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Lomljeni akord (basovski ton je strogo najnižji) |
| `Am F C G` ali `\| Am \| F \| C \| G \|` | Progresija v eni celici (`\|` nariše črtkano taktno črto) |
| `N.C.` / `%` (ali `𝄎`) | Pavza brez akorda / ponovitev prejšnjega takta na zavihku Audio |

### Reprize, volte, Coda in navigacija (mednarodna notacija)

| Sintaksa | Izrisana oznaka |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Začetna / končna / dvojna ponavljalna taktna črta |
| `:\| x2` / `:\| ×3` / `:\| 4x` | Končna repriza s številom ponovitev |
| `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `1. Am7` | Oklepaj volte nad akordom (vključno z več zaključki in gnezdenimi voltami) |
| `Segno` ali `𝄋` | Znak Segno |
| `Coda` ali `𝄌` ali `⊕` | Znak Coda z napisom |
| `To Coda` / `al Coda` / `→ Coda` | Oznaka za skok na Codo |
| `D.S.`, `D.S. con rep.`, `D.S. al Coda`, `D.S. al Fine` | Vrnitev na Segno (`con rep.` ob vrnitvi znova predvaja notranje ponovitve) |
| `D.C.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | Vrnitev na začetek (`con rep.` s ponovitvami) in zaključek |

Oznake delujejo tako **ob akordih** (`Segno |: Cmaj9 C`, `[1.] Am7`, `G/B :| x2`, `G/B (To Coda)`) kot v **samostojnih celicah** (`Coda`, `D.S. al Coda`, `|:`).

### Primer akordne predloge v Excelu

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

## Podprti instrumenti

| Kategorija | Instrumenti |
| --- | --- |
| **Kitare** | 6-strunska kitara (Standard, Eb, D, Drop D, Double Drop D, Drop C, DADGAD, Open G/D/E), 7-strunska klasična (Open G), 7-strunska električna, 8-strunska kitara, Guitalele |
| **Ljudska / manjša** | Ukulele (High-G, Low-G, D-uglasitev, Bariton), mandolina / 4-strunska domra, 4-strunski tenorski bendžo / buzuki, 5-strunski bendžo, 3-strunska domra, 3-strunska balalajka |
| **Bas** | 4-strunski bas, 5-strunski bas |
| **Klaviature** | Klavir / sintetizator (plavajoča 2-oktavna klaviatura s sidriščem `C/F`, prijemi za 1 roko do 5 tonov znotraj none, pravi lomljeni obrati in vodenje glasov) |

Posamezne strune lahko uglasite ali celotno uglasitev transponirate za ±½ tona neposredno v podoknu opravil.

---

## Vektorski PDF Studio (več obsegov)

Vgrajeni izvoz PDF v Excelu in *Microsoft Print to PDF* slike v celicah znova stisneta z izgubnim algoritmom JPEG, kar povzroči vidne artefakte okoli črt.
**Vektorski PDF Studio** ustvari **100 % vektorske datoteke PDF** neposredno iz primitivov SVG in vdelanih pisav TrueType (brez rastrskih slik, brez JPEG):

- **Več obsegov na enem ali več listih**:
  - **+ Dodaj izbor** in **+ Dodaj list** zajameta dodatne obsege neposredno iz Excela na trenutno ali novo stran PDF.
  - Vsak obseg ima neodvisno poravnavo, merilo, obrobe, temo in ciljno stran.
- **Relativna poravnava med obsegi**:
  - Kadar si 2 ali več obsegov deli stran, lahko katerikoli obseg zasidrate glede na drugega: **pod**, **nad**, **desno od**, **levo od** ali **prekrivanje / osna poravnava**.
  - Prečna osna poravnava: **začetek**, **sredina**, **konec** ali **prilagodi velikosti sidra**.
  - Nastavljiv razmik, natančen odmik `X / Y` in hitri ukazi: **Zloži navpično**, **Vzporedno**, **Razporedi navp. / vod.**
- **Formati papirja**:
  - **Prilagodi izboru** (samodejno obda vse obsege na strani + robove)
  - **Vsi standardi ISO**: `A0–A10`, `B0–B10`, `C0–C10`, `RA0–RA4`, `SRA0–SRA4`
  - **Standardi US**: `US Letter`, `Legal`, `Tabloid/Ledger`, `Half Letter`, `Junior Legal`, `Executive`, `Government Letter`, `Folio`, `ANSI A–E`, `ARCH A–E / E1`
  - **Formati po meri in kombinirani formati**: `mm / cm / in / pt`, zloženi listi (`A4×3`), združeni listi (`A4 + A5`), mešane osi in preglasitve za posamezne strani
- **Robovi, obrobe in poravnava**: robovi na vseh 4 straneh, poravnava `3×3` na list za vsak blok, obrobe (brez / nežne mrežne črte / obrobe Excel / oboje).

---

## Predvajanje in izvoz zvoka (zavihek Audio)

Namenski zavihek **Audio** predvaja izbrane celice Excela (tako pretvorjene diagrame z njihovimi natančnimi shranjenimi prijemi in uglasitvijo kot navadno besedilo akordov) ter izvozi zvočne datoteke popolnoma brez povezave in brez strežnika:

- **1 celica = 1 takt, oblikovanje po celicah in razvijanje glasbene oblike**:
  - **Tempo in taktovski način** ter **Način igranja** se vedeta kot oblikovanje celic v Excelu: uporabita se za celoten izbor, posamezno celico ali katerikoli podnabor taktov (v Excelu ali na časovnici s klikom, tipkama `Shift`, `Ctrl` ali klikom na naslov odseka), vsaka celica pa ohrani svoj BPM, taktovski način, porazdelitev trajanja akordov (`3 + 1` itd.) in način igranja.
  - Samodejno razvije ponovitve (`|: ... :|`, `xN`), večkratne in gnezdene volte (`[1-2.]`, `[1.]`, `[2.] :|`, `[3.]`), `Segno`, `Coda`, `To Coda`, `D.S.` / `D.S. con rep.`, `D.C.` / `D.C. con rep.`, `Fine`, pavze (`N.C.`) ter znake za ponovitev prejšnjega takta (`%`).
  - Podpira nastavljive taktovske načine (`4/4`, `3/4`, `2/4`, `6/8`, `12/8`, `5/4`, `7/8`, po meri), tempo (`BPM`), metronom in sprotno označevanje trenutnega takta.
- **Slogi igranja za brenkala**:
  - **Brenkanje (Strum)** — vgrajene prednastavitve in urejevalnik koračne mreže (`↓`, `↓s`, `↑`, `✕`, `B`, dušenje).
  - **Prstno ubiranje (Fingerpicking)** — matrični urejevalnik vlog strun (`1`, `2`, `3`, `B2`, `B`).
  - **Udarec** ali **Arpeggio** — zaigra bodisi enkrat ob nastopu akorda **bodisi se ponavlja v izbrani ritmični vrednosti** (`1/1`, `1/2.`, `1/2`, `1/4.`, `1/4`, `1/8.`, `1/8`, `1/8T`, `1/16`), z nastavljivo smerjo in časom zamika.
- **Klavirski slogi igranja**:
  - **Akord (Block chord)**, **Arpeggio** ali **Razloženi akord (Broken chord)** (matrični urejevalnik glasov).
  - Vsak način se predvaja bodisi **enkrat na začetku vsakega akorda** bodisi **ponavljajoče v izbrani ritmični vrednosti** (cela, polovinka, četrtinka, osminka, punktirana in triolska vrednost).
- **48 kHz studijski vzorci in nastavljiva frekvenca vzorčenja**:
  - 10 vgrajenih 48 kHz studijskih bank vzorcev (akustične kitare z jeklenimi in najlonskimi strunami, električna kitara, ukulele, bas, koncertni klavir, električni klavir, harfa / brenkalo) + rezervni sintetizator z ničelno zakasnitvijo.
  - **3 načini frekvence vzorčenja v živo**: **Samodejno (Auto)** (`48 kHz` s samodejnim preklopom na sistemsko frekvenco gonilnika OS), **Sistemsko (System)** in **Ročno (Manual)** (z varnim preklopom na sistemsko frekvenco, če zvočni gonilnik OS zavrne zahtevano frekvenco).
- **Izvoz zvočnih datotek brez povezave**:
  - Izvoz z enim klikom v **WAV** (`16-bit` / `24-bit PCM` z izbirno frekvenco vzorčenja), **MP3** (`128 / 192 / 256 / 320 kbps`) in **MIDI** (`.mid`).

---

## Jezik vmesnika in samodejne posodobitve

- **Vir jezika** (*Nastavitve → Jezik vmesnika*):
  - **Sledi jeziku Excel** (privzeto), **Sledi jeziku sistema** ali **Ročno** (85 jezikov).
  - Nepodprti jeziki Excela/OS samodejno preklopijo na **angleščino**.
  - Če je kot jezik Excela/OS zaznana ruščina, pogovorno okno ponudi **ukrajinščino**, **angleščino** ali **jezik uporabnikove države** (kadar je podprt).
- **Samodejne posodobitve** (*Nastavitve → Samodejne posodobitve*):
  - Ob zagonu samodejno preveri `version.json`.
  - Spletne posodobitve uporabi nemoteno (ali prek **Posodobi zdaj**); ob posodobitvi manifesta ponudi neposredno povezavo do najnovejšega namestitvenega programa.

---

## Lokalni razvoj in izdaje

Zahteva **Node.js 20+**.

```bash
npm install
npm test              # Zaženi vse teste Vitest
npm run dev           # Lokalni razvojni strežnik HTTPS na https://localhost:3443
npm run build:pages   # Zgradi statični paket GitHub Pages + manifest.xml + version.json
```

### Objava nove izdaje

1. Povečajte različico v `package.json`, potrdite spremembe in jih potisnite v `main` — GitHub Pages se namesti samodejno.
2. Označite z oznako (tag) in potisnite, da se zgradijo in priložijo `ExcelChordDiagrams-Setup-win.exe`, `ExcelChordDiagrams-Installer-macos.dmg`, `manifest.xml` ter `SHA256SUMS.txt` v **GitHub Releases**:

```bash
git tag v1.4.0
git push origin v1.4.0
```

---

## Licenca

Koda: [MIT License](../../LICENSE).
Vdelane pisave PDF (`Liberation Sans`): [SIL Open Font License 1.1](../../assets/fonts/OFL.txt).
Studijski zvočni vzorci: CC0 1.0 Public Domain & `jlearman.jRhodes3c` (CC BY 4.0) — glejte [assets/samples/LICENSES.md](../../assets/samples/LICENSES.md).
