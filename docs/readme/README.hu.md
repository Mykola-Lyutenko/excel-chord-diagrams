# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **[English](README.en.md)** | **Magyar** | [Mind a 85 nyelv](../../README.md)

Microsoft Excel bővítmény, amely az akkordjelöléseket, akkordmeneteket és zenei formai jeleket **közvetlenül a cellákba ágyazott akkorddiagramokká** alakítja — önálló **100% vektoros, többtartományos PDF Stúdióval** (raszterizálás, JPEG-hibák és háttérszerver nélkül), beépített **Audió lappal** a valósághű lejátszáshoz és **WAV / MP3 / MIDI** exportáláshoz, **85 kezelőfelületi nyelvvel** és **automatikus frissítéssel**.

---

## Funkciók

- **Közvetlen beágyazás a cellákba**: a diagramok a cellákon belüli szöveget helyettesítik (`LocalImage` / *Elhelyezés cellában*), automatikus OOXML-tartalékmegoldással.
- **Kétirányú Jelölés ⇄ Diagram**: az eredeti szöveg, a választott fogások, zárolások, hangszer és hangolás a kép `altText` mezőjében tárolódik — bármikor visszaállíthatja a szöveget, közvetlenül transzponálhatja a diagramokat vagy válthat a fogások között.
- **15 hangszer + egyéni hangolások**: 6/7/8 húros gitárok, guitalele, ukulele, mandolin, 4/5 húros bendzsó, 4/5 húros basszusgitár, domra, balalajka és 2 oktávos zongora. Bármelyik húr egyedileg hangolható, vagy az egész hangolás eltolható ±½ hanggal.
- **Globális váltásoptimalizálás (Viterbi-algoritmus)**: kiválasztja a legkényelmesebb ujjrendi sorozatot a teljes kijelölt tartományban az aktív kezelőfelületi nyelv olvasási irányában (LTR / RTL), beleértve a nyitó akkordot is.
- **Hüvelykujj (`0`) a 6. húron**: opcionális (alapértelmezetten engedélyezett) hüvelykujjas átfogás a nyak felett a 6. húron az ergonomikus 6 húros gitárfogásokhoz (pl. `D/F#`: `6→0`, `5–4` üres, `3→1`, `2→3`, `1→2`).
- **Szigorú basszushang a perjeles (slash) akkordoknál**: a `C/G`, `D/F#`, `Am/F#` akkordoknál a basszushang garantáltan a legmélyebben megszólaló hang.
- **Ismétlőjelek, volták, codák és segno**: tűéles vektoros jelek (`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.S. con rep.`, `D.C.`, `D.C. con rep.`, `Fine`). A felső jeleket tartalmazó sorok automatikusan megnyúlnak, a mellette lévő akkordok pedig átlátszó felső margót kapnak, így minden akkordrács azonos méretű marad.
- **Hanglejátszás és exportálás (Audió lap)**: lejátssza a kijelölt Excel-cellákat (`1 cella = 1 ütem`), figyelembe véve az összes ismétlést és ugrást, 10 beépített 48 kHz-es stúdió hangmintabankkal, pengetős játékmódokkal (*pengetés*, *ujjpengetés*, *egyszeri pengetés*, *arpeggio*), zongorastílusokkal (*akkord*, *arpeggio*, *bontott akkord* egyszer vagy ismétlődve), állítható ütemmutatókkal és akkordidőtartamokkal, 3 mintavételi frekvencia móddal, valamint offline **WAV (16/24-bit)**, **MP3** és **MIDI** exporttal.
- **100% vektoros, többtartományos PDF Stúdió**: élő oldalankénti előnézet, 0% raszter/JPEG zaj, **több Excel-tartomány** hozzáadása ugyanarra vagy külön oldalakra, **tartományok igazítása egymáshoz** vagy az oldalmargókhoz, minden ISO / US / ANSI / ARCH szabvány, kijelöléshez igazított oldalméret, egyéni és kombinált formátumok, 4 oldali margók és cellaszegélyek.
- **85 kezelőfelületi nyelv**: automatikusan követi az **Excel nyelvét**, a **rendszer nyelvét**, vagy **kézzel** választható (nem támogatott nyelveknél automatikusan angolra vált).
- **Automatikus frissítés**: a háttérben ellenőrzi a `version.json` fájlt, és egyetlen kattintással frissít (vagy a legújabb telepítőre irányít, ha a jegyzékfájl módosult).
- **Beépített Visszavonás**: 15 lépéses előzmény, amely visszaállítja a cellatartalmat, a sormagasságokat és az oszlopszélességeket.

---

## Telepítés

Töltse le az operációs rendszeréhez való telepítőt a [**GitHub Releases**](https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest) oldalról.
Nincs szükség Node.js-re, helyi szerverre vagy rendszergazdai jogosultságra.

### Windows (asztali Excel)

1. Töltse le az **`ExcelChordDiagrams-Setup-win.exe`** fájlt.
2. Futtassa a telepítőt (ha a Windows SmartScreen nem aláírt fájlra figyelmeztet: *További információ → Futtatás mindenképp*).
3. Indítsa újra a Microsoft Excel alkalmazást.
4. Kattintson a **Chord Diagrams** gombra a **Kezdőlap** lapon (vagy *Beszúrás → Bővítmények → Fejlesztői bővítmények*).

**Eltávolítás**: *Windows Gépház → Alkalmazások → Excel Chord Diagrams (Excel Add-in) → Eltávolítás*.

### macOS (asztali Excel)

1. Töltse le az **`ExcelChordDiagrams-Installer-macos.dmg`** fájlt.
2. Nyissa meg a `.dmg` képfájlt, kattintson jobb gombbal az **`Install Excel Chord Diagrams.app`** elemre → **Megnyitás**.
3. Indítsa újra a Microsoft Excel alkalmazást.
4. Nyissa meg a **Beszúrás → Bővítmények → Saját bővítmények** (vagy **Kezdőlap → Chord Diagrams**) menüt.

**Eltávolítás**: nyissa meg a `.dmg` fájlt, és futtassa az **`Uninstall Excel Chord Diagrams.app`** alkalmazást (vagy törölje a `~/Library/Containers/com.microsoft.Excel/Data/Documents/wef/excel-chord-diagrams.xml` fájlt), majd indítsa újra az Excelt.

### Excel a weben / Linux

1. Töltse le a **`manifest.xml`** fájlt a legutóbbi kiadásból (vagy közvetlenül innen: `https://mykola-lyutenko.github.io/excel-chord-diagrams/manifest.xml`).
2. Nyisson meg egy munkafüzetet a webes Excelben.
3. Lépjen a **Kezdőlap → Bővítmények → További bővítmények → Saját bővítmények → Saját bővítmény feltöltése** menüpontba, és válassza ki a `manifest.xml` fájlt.

---

## Gyors kezdés

1. Írjon akkordokat vagy akkordmeneteket az Excel celláiba (egy akkord vagy több ütem cellánként).
2. Nyissa meg a **Chord Diagrams** munkaablakot, majd válassza ki a hangszert és a hangolást.
3. Jelölje ki a cellákat vagy a teljes kottát (az egyszerű címsorokat, mint az `INTRO` vagy a `VERSE`, a bővítmény automatikusan figyelmen kívül hagyja), majd kattintson a **Kijelölés átalakítása diagramokká** gombra.
4. Kattintson bármely akkordcellára a fogások váltásához a **Cellavizsgálóban**, transzponálja a kijelölést (`-2`, `-1`, `+1`, `+2`), vagy nyissa meg a **Vektoros PDF Stúdiót**.
5. Váltson az **Audió** lapra a kijelölt tartomány meghallgatásához, válassza ki a pengetést, ujjpengetést vagy zongorakíséretet, állítsa be az ütemmutatót és a cellánkénti akkordidőtartamokat, majd exportáljon **WAV**, **MP3** vagy **MIDI** formátumba.

---

## Jelölési szintaxis

### Akkordok és akkordmenetek

| Szintaxis | Jelentés |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Önálló akkord (alapértelmezés szerint nemzetközi `B`/`Bb`; európai `H`/`B` a Beállításokban) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Perjeles (slash) akkord (a basszushang szigorúan a legmélyebb) |
| `Am F C G` vagy `\| Am \| F \| C \| G \|` | Akkordmenet egy cellában (a `\|` szaggatott ütemvonalat rajzol) |
| `N.C.` / `%` (vagy `𝄎`) | Akkord nélküli szünet / előző ütem ismétlése az Audió lapon |

### Ismétlőjelek, volták, codák és navigáció (nemzetközi jelölés)

| Szintaxis | Megjelenített jel |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Kezdő / záró / kettős ismétlőjel |
| `:\| x2` / `:\| ×3` / `:\| 4x` | Záró ismétlőjel ismétlésszámmal |
| `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `1. Am7` | Voltakapocs az akkord felett (többvégződésű és egymásba ágyazott volták is) |
| `Segno` vagy `𝄋` | Segno jel |
| `Coda` vagy `𝄌` vagy `⊕` | Coda jel felirattal |
| `To Coda` / `al Coda` / `→ Coda` | Ugrás a Codához jelzés |
| `D.S.`, `D.S. con rep.`, `D.S. al Coda`, `D.S. al Fine` | Visszatérés a Segnóhoz (a `con rep.` visszatéréskor újra lejátssza a belső ismétléseket) |
| `D.C.`, `D.C. con rep.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | Visszatérés az elejére (`con rep.` ismétlésekkel) és lezárás |

A jelek **akkordok mellett** (`Segno |: Cmaj9 C`, `[1.] Am7`, `G/B :| x2`, `G/B (To Coda)`) és **önálló cellákban** (`Coda`, `D.S. al Coda`, `|:`) egyaránt működnek.

### Példa akkordtáblázatra Excelben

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

## Támogatott hangszerek

| Kategória | Hangszerek |
| --- | --- |
| **Gitárok** | 6 húros gitár (Standard, Eb, D, Drop D, Double Drop D, Drop C, DADGAD, Open G/D/E), 7 húros klasszikus (Open G), 7 húros elektromos, 8 húros gitár, guitalele |
| **Népi / kis hangszerek** | Ukulele (High-G, Low-G, D-hangolás, bariton), mandolin / 4 húros domra, 4 húros tenor bendzsó / buzuki, 5 húros bendzsó, 3 húros domra, 3 húros balalajka |
| **Basszusgitárok** | 4 húros basszusgitár, 5 húros basszusgitár |
| **Billentyűs hangszerek** | Zongora / szintetizátor (lebegő `C/F`-horgonyzott 2 oktávos billentyűzet, egykezes fogások akár 5 hanggal egy nónán belül, valódi perjeles fordítások és szólamvezetés) |

Hangoljon át egyes húrokat vagy transzponálja a teljes hangolást ±½ hanggal közvetlenül a munkaablakban.

---

## Vektoros PDF Stúdió (többtartományos)

Az Excel beépített PDF-exportja és a *Microsoft Print to PDF* veszteséges JPEG-formátumba tömöríti újra a cellaképeket, ami látható hibákat okoz a vonalak körül.
A **Vektoros PDF Stúdió** **100% vektoros PDF-et** állít elő közvetlenül SVG-elemekből és beágyazott TrueType betűtípusokból (nincs raszterkép, nincs JPEG):

- **Több tartomány egy vagy több munkalapon**:
  - A **+ Kijelölés hozzáadása** és **+ Munkalap hozzáadása** gombok további tartományokat rögzítenek közvetlenül az Excelből az aktuális vagy egy új PDF-oldalra.
  - Minden tartománynak független igazítása, méretezése, szegélye, témája és céloldala van.
- **Relatív igazítás a tartományok között**:
  - Ha 2 vagy több tartomány osztozik egy oldalon, bármelyik tartományt rögzítheti egy másikhoz képest: **alatta**, **felette**, **tőle jobbra**, **tőle balra** vagy **átfedés / tengelyigazítás**.
  - Tengelyigazítás: **kezdet**, **közép**, **vég** vagy **horgony méretéhez igazítás**.
  - Állítható rés, finom `X / Y` eltolás és gyors elrendezés: **Egymás alá**, **Egymás mellé**, **Függ. / vízsz. elosztás**.
- **Papírformátumok**:
  - **Illesztés a kijelöléshez** (automatikusan körbefogja az oldal összes tartományát + margókat)
  - **Minden ISO szabvány**: `A0–A10`, `B0–B10`, `C0–C10`, `RA0–RA4`, `SRA0–SRA4`
  - **US szabványok**: `US Letter`, `Legal`, `Tabloid/Ledger`, `Half Letter`, `Junior Legal`, `Executive`, `Government Letter`, `Folio`, `ANSI A–E`, `ARCH A–E / E1`
  - **Egyéni és kombinált formátumok**: `mm / cm / in / pt`, több ív (`A4×3`), összeillesztett ívek (`A4 + A5`), vegyes tengelyek és oldalankénti felülírások
- **Margók, szegélyek és igazítás**: 4 oldali margók, `3×3` oldali igazítás blokkonként, szegélyek (nincs / halvány cellarács / Excel szegélyek / mindkettő).

---

## Hanglejátszás és exportálás (Audió lap)

A dedikált **Audió** lap lejátssza a kijelölt Excel-cellákat (mind az átalakított diagramokat a pontosan tárolt fogásokkal és hangolással, mind az egyszerű akkordszöveget), és teljesen offline, háttérszerver nélkül exportál hangfájlokat:

- **1 cella = 1 ütem, cellánkénti stílus és a zenei forma kibontása**:
  - A **Tempó és ütemmutató** valamint a **Játékstílus** úgy működik, mint az Excel cellaformázása: alkalmazható a teljes kijelölésre, egyetlen cellára vagy az ütemek bármely részhalmazára (az Excelben vagy az idővonalon kattintással, a `Shift`, `Ctrl` billentyűkkel, illetve egy szakaszcímre kattintva), és minden cella megőrzi saját BPM-értékét, ütemmutatóját, akkord-időtartam-felosztását (`3 + 1` stb.) és játékstílusát.
  - Automatikusan kibontja az ismétléseket (`|: ... :|`, `xN`), a többvégződésű és egymásba ágyazott voltákat (`[1-2.]`, `[1.]`, `[2.] :|`, `[3.]`), valamint a `Segno`, `Coda`, `To Coda`, `D.S.` / `D.S. con rep.`, `D.C.` / `D.C. con rep.`, `Fine`, szünet (`N.C.`) és előző ütem ismétlése (`%`) jeleket.
  - Támogatja az állítható ütemmutatókat (`4/4`, `3/4`, `2/4`, `6/8`, `12/8`, `5/4`, `7/8`, egyéni), a tempót (`BPM`), a metronómot és az aktuális ütem élő kiemelését.
- **Pengetős hangszerek játékmódjai**:
  - **Pengetés (Strum)** — beépített készletek és lépésrács-szerkesztő (`↓`, `↓s`, `↑`, `✕`, `B`, némítás).
  - **Ujjpengetés (Fingerpicking)** — húrszerep-mátrix szerkesztő (`1`, `2`, `3`, `B2`, `B`).
  - **Ütés** vagy **Arpeggió** — egyszer szólal meg az akkord elején, **vagy a választott ritmusértékben ismétlődik** (`1/1`, `1/2.`, `1/2`, `1/4.`, `1/4`, `1/8.`, `1/8`, `1/8T`, `1/16`), állítható iránnyal és bontási idővel.
- **Zongora játékmódok**:
  - **Akkordtömb**, **Arpeggio** vagy **Bontott akkord** (szólam-mátrix szerkesztő).
  - Minden mód lejátszható **egyszer az akkord elején**, vagy **ismétlődve a választott ritmusértékkel** (egész, fél, negyed, nyolcad, pontozott és triola értékek).
- **48 kHz-es stúdió hangminták és állítható mintavételi frekvencia**:
  - 10 beépített 48 kHz-es stúdió hangmintabank (fém- és nejlonhúros akusztikus gitárok, elektromos gitár, ukulele, basszusgitár, hangversenyzongora, elektromos zongora, hárfa/pengetett) + nulla késleltetésű tartalék szintetizátor.
  - **3 élő mintavételi frekvencia mód**: **Automatikus** (`48 kHz` automatikus visszaállással az OS hangillesztő rendszerfrekvenciájára), **Rendszer** és **Kézi** (biztonságos visszaállással a rendszerfrekvenciára, ha az OS hangillesztő elutasítja a kért frekvenciát).
- **Offline hangfájl-exportálás**:
  - Egykattintásos exportálás **WAV** (`16-bit` / `24-bit PCM` választható mintavételi frekvenciával), **MP3** (`128 / 192 / 256 / 320 kbps`) és **MIDI** (`.mid`) formátumba.

---

## Kezelőfelület nyelve és automatikus frissítés

- **Nyelv forrása** (*Beállítások → Kezelőfelület nyelve*):
  - **Excel nyelvének követése** (alapértelmezett), **Rendszer nyelvének követése** vagy **Kézi** (85 nyelv).
  - A nem támogatott Excel/OS nyelvek automatikusan **angol** nyelvre váltanak.
  - Ha az Excel/OS nyelve oroszként kerül felismerésre, egy ablak felkínálja az **ukrán**, az **angol** vagy a **felhasználó országának nyelvét** (ha támogatott).
- **Automatikus frissítés** (*Beállítások → Automatikus frissítés*):
  - Indításkor automatikusan ellenőrzi a `version.json` fájlt.
  - A webes frissítéseket észrevétlenül alkalmazza (vagy a **Frissítés most** gombbal); a jegyzékfájl frissítésekor közvetlenül a legújabb telepítőre hivatkozik.

---

## Helyi fejlesztés és kiadások

**Node.js 20+** szükséges.

```bash
npm install
npm test              # Összes Vitest teszt futtatása
npm run dev           # Helyi HTTPS fejlesztői szerver: https://localhost:3443
npm run build:pages   # Statikus GitHub Pages csomag + manifest.xml + version.json összeállítása
```

### Új kiadás közzététele

1. Növelje a verziószámot a `package.json` fájlban, commitolja és pusholja a `main` ágra — a GitHub Pages automatikusan frissül.
2. Készítsen taget és pusholja az `ExcelChordDiagrams-Setup-win.exe`, `ExcelChordDiagrams-Installer-macos.dmg`, `manifest.xml` és `SHA256SUMS.txt` fájlok létrehozásához és csatolásához a **GitHub Releases** alatt:

```bash
git tag v1.4.0
git push origin v1.4.0
```

---

## Licenc

Kód: [MIT License](../../LICENSE).
Beágyazott PDF betűtípusok (`Liberation Sans`): [SIL Open Font License 1.1](../../assets/fonts/OFL.txt).
Stúdió hangminták: CC0 1.0 Public Domain és `jlearman.jRhodes3c` (CC BY 4.0) — lásd: [assets/samples/LICENSES.md](../../assets/samples/LICENSES.md).
