# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **[English](README.en.md)** | **Slovenščina** | [Vseh 85 jezikov](../../README.md)

Dodatek za Microsoft Excel, ki zapise akordov, progresije in oznake glasbene oblike pretvori v **akordne diagrame, vdelane neposredno v celice** — z neodvisnim **100 % vektorskim PDF Studiom za več obsegov** (brez rastriranja, brez JPEG artefaktov, brez strežniškega zaledja), **85 jeziki vmesnika** in **samodejnimi posodobitvami**.

---

## Zmogljivosti

- **Vdelani neposredno v celice**: diagrami nadomestijo besedilo znotraj celic (`LocalImage` / *Place in Cell*) s samodejno rezervo OOXML.
- **Dvosmerno Zapis ⇄ Diagram**: izvirno besedilo, izbrani prijemi, zaklepi, instrument in uglasitev so shranjeni v atributu `altText` slike — kadarkoli lahko povrnete besedilo, neposredno transponirate diagrame ali zamenjate prijem.
- **15 instrumentov + uglasitve po meri**: 6/7/8-strunske kitare, guitalele, ukulele, mandolina, 4/5-strunski bendžo, 4/5-strunski bas, domra, balalajka in 2-oktavni klavir. Uredite posamezno struno ali premaknite celotno uglasitev za ±½ tona.
- **Globalna optimizacija prehodov (Viterbijev algoritem)**: izbere najbolj tekoče zaporedje prijemov skozi progresijo (znotraj celice in prek sosednjih celic v vrstici), vključno z začetnim akordom.
- **Strog basovski ton pri lomljenih akordih**: pri `C/G`, `D/F#`, `Am/F#` je basovski ton zagotovo najnižji zveneči ton.
- **Reprize, volte, Coda in Segno**: ostre vektorske oznake (`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.C.`, `Fine`). Vrstice z zgornjimi oznakami se samodejno razširijo, sosednji akordi pa dobijo prosojen zgornji odmik, da vse akordne mreže ohranijo enako velikost.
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

---

## Sintaksa notacije

### Akordi in progresije

| Sintaksa | Pomen |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Posamezen akord (privzeto mednarodna `B`/`Bb`; evropska `H`/`B` v Nastavitvah) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Lomljeni akord (basovski ton je strogo najnižji) |
| `Am F C G` ali `\| Am \| F \| C \| G \|` | Progresija v eni celici (`\|` nariše črtkano taktno črto) |

### Reprize, volte, Coda in navigacija (mednarodna notacija)

| Sintaksa | Izrisana oznaka |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Začetna / končna / dvojna ponavljalna taktna črta |
| `:\| x2` / `:\| ×3` / `:\| 4x` | Končna repriza s številom ponovitev |
| `[1.]`, `[2.]`, `[1-2.]`, `1. Am7` | Oklepaj volte nad akordom |
| `Segno` ali `𝄋` | Znak Segno |
| `Coda` ali `𝄌` ali `⊕` | Znak Coda z napisom |
| `To Coda` / `al Coda` / `→ Coda` | Oznaka za skok na Codo |
| `D.S.`, `D.S. al Coda`, `D.S. al Fine` | Vrnitev na Segno |
| `D.C.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | Vrnitev na začetek in zaključek |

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
| **Klaviature** | Klavir / sintetizator (2-oktavna klaviatura z obrati in vodenjem glasov) |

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
git tag v1.1.0
git push origin v1.1.0
```

---

## Licenca

Koda: [MIT License](../../LICENSE).
Vdelane pisave PDF (`Liberation Sans`): [SIL Open Font License 1.1](../../assets/fonts/OFL.txt).
