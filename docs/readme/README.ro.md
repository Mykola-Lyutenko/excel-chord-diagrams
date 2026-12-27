# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **[English](README.en.md)** | **Română** | [Toate cele 85 de limbi](../../README.md)

Un program de completare pentru Microsoft Excel care convertește notația de acorduri, progresiile și semnele de formă muzicală în **diagrame de acorduri încorporate direct în celule** — incluzând un **Studio PDF Vectorial Multi-Zonă 100% vectorial** (zero rasterizare, zero artefacte JPEG, fără server), o filă **Audio** integrată pentru redare realistă și export **WAV / MP3 / MIDI**, **85 de limbi ale interfeței** și **actualizare automată**.

---

## Funcționalități

- **Încorporare directă în celule**: diagramele înlocuiesc textul din interiorul celulelor (`LocalImage` / *Plasare în celulă*) cu alternativă automată prin OOXML.
- **Bidirecțional Notație ⇄ Diagramă**: textul original, pozițiile selectate, blocările, instrumentul și acordajul sunt salvate în `altText`-ul imaginii — puteți reveni la text, transpune direct diagramele sau schimba pozițiile oricând.
- **15 instrumente + acordaje personalizate**: chitare cu 6/7/8 corzi, guitalele, ukulele, mandolină, banjo cu 4/5 corzi, bas cu 4/5 corzi, domră, balalaică și pian pe 2 octave. Modificați orice coardă individual sau deplasați întregul acordaj cu ±½ ton.
- **Optimizare globală a tranzițiilor (algoritmul Viterbi)**: alege cea mai fluidă secvență de digitații pe întregul interval selectat, în ordinea de citire a limbii active a interfeței (LTR / RTL), inclusiv pentru acordul de deschidere.
- **Degetul mare (`0`) pe coarda a 6-a**: opțional (activat implicit), prindere cu degetul mare peste grif pe coarda a 6-a pentru poziții ergonomice la chitara cu 6 corzi (de ex. `D/F#`: `6→0`, `5–4` libere, `3→1`, `2→3`, `1→2`).
- **Notă de bas strictă pentru acordurile cu bară oblică (slash)**: în `C/G`, `D/F#`, `Am/F#`, nota de bas este garantat cea mai joasă notă care sună.
- **Reprize, volte, code și segno**: semne vectoriale clare (`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.S. con rep.`, `D.C.`, `D.C. con rep.`, `Fine`). Rândurile cu semne deasupra se extind automat, iar acordurile alăturate primesc spațiere superioară transparentă astfel încât toate grilele să păstreze dimensiuni identice.
- **Redare și export audio (fila Audio)**: redă celulele Excel selectate (`1 cell = 1 measure`) respectând toate repetițiile și salturile, cu 10 bănci integrate de eșantioane de studio la 48 kHz, stiluri de interpretare pentru instrumente cu taste (*bătaie / strum*, *ciupit / fingerpicking*, *lovitură unică*, *arpegiu*), stiluri de pian (*acord*, *arpegiu*, *acord spart* o dată sau repetitiv), măsuri și durate ale acordurilor configurabile, 3 moduri de rată de eșantionare și export offline în **WAV (16/24-bit)**, **MP3** și **MIDI**.
- **Studio PDF Vectorial Multi-Zonă 100% vectorial**: previzualizare live pagină cu pagină, 0% zgomot raster/JPEG, adăugarea **mai multor zone Excel** pe aceeași foaie sau pe foi separate, **alinierea zonelor una față de alta** sau față de marginile paginii, toate formatele ISO / US / ANSI / ARCH, potrivire la dimensiunea selecției, formate personalizate și combinate, margini pe 4 laturi și borduri de celule.
- **85 de limbi ale interfeței**: urmează automat **limba Excel**, **limba sistemului de operare** sau selecție **manuală** (revenire automată la engleză pentru limbile neacceptate).
- **Actualizare automată**: verifică `version.json` în fundal și aplică actualizările cu un clic (sau oferă link spre cel mai nou program de instalare când manifestul se schimbă).
- **Anulare integrată**: istoric de 15 pași care restabilește conținutul celulelor, înălțimea rândurilor și lățimea coloanelor.

---

## Instalare

Descărcați programul de instalare pentru sistemul dvs. de operare din [**GitHub Releases**](https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest).
Nu necesită Node.js, server local sau drepturi de administrator.

### Windows (Excel Desktop)

1. Descărcați **`ExcelChordDiagrams-Setup-win.exe`**.
2. Rulați programul de instalare (dacă Windows SmartScreen avertizează despre un fișier nesemnat: *Mai multe informații → Rulează oricum*).
3. Reporniți Microsoft Excel.
4. Faceți clic pe **Chord Diagrams** în fila **Pornire** (sau *Inserare → Programe de completare → Programe de completare pentru dezvoltatori*).

**Dezinstalare**: *Setări Windows → Aplicații → Excel Chord Diagrams (Excel Add-in) → Dezinstalare*.

### macOS (Excel Desktop)

1. Descărcați **`ExcelChordDiagrams-Installer-macos.dmg`**.
2. Deschideți `.dmg`, faceți clic dreapta pe **`Install Excel Chord Diagrams.app`** → **Deschide**.
3. Reporniți Microsoft Excel.
4. Deschideți **Inserare → Programe de completare → Programele mele de completare** (sau **Pornire → Chord Diagrams**).

**Dezinstalare**: deschideți `.dmg` și rulați **`Uninstall Excel Chord Diagrams.app`** (sau ștergeți `~/Library/Containers/com.microsoft.Excel/Data/Documents/wef/excel-chord-diagrams.xml`) și reporniți Excel.

### Excel pentru web / Linux

1. Descărcați **`manifest.xml`** din ultima versiune (sau direct de la `https://mykola-lyutenko.github.io/excel-chord-diagrams/manifest.xml`).
2. Deschideți un registru de lucru în Excel pe web.
3. Accesați **Pornire → Programe de completare → Mai multe programe de completare → Programele mele de completare → Încarcă programul meu de completare** și selectați `manifest.xml`.

---

## Pornire rapidă

1. Introduceți acorduri sau progresii în celulele Excel (un singur acord sau mai multe măsuri per celulă).
2. Deschideți panoul **Chord Diagrams** și alegeți instrumentul și acordajul.
3. Selectați celulele sau întreaga partitură (titlurile simple precum `INTRO` sau `VERSE` sunt ignorate automat) și faceți clic pe **Convertește selecția în diagrame**.
4. Faceți clic pe orice celulă cu acord pentru a schimba pozițiile în **Inspectorul de celulă**, transpuneți selecția (`-2`, `-1`, `+1`, `+2`) sau deschideți **Studio PDF Vectorial**.
5. Comutați la fila **Audio** pentru a audia intervalul selectat, a alege bătaia, ciupitul sau acompaniamentul de pian, a ajusta măsura și duratele acordurilor per celulă și a exporta în **WAV**, **MP3** sau **MIDI**.

---

## Sintaxa notației

### Acorduri și progresii

| Sintaxă | Semnificație |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Acord individual (Internațională `B`/`Bb` implicit; Europeană `H`/`B` în Setări) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Acord slash (nota de bas strict cea mai joasă) |
| `Am F C G` sau `\| Am \| F \| C \| G \|` | Progresie într-o singură celulă (`\|` trasează o bară de măsură punctată) |
| `N.C.` / `%` (sau `𝄎`) | Pauză fără acord / repetarea măsurii anterioare în fila Audio |

### Reprize, volte, code și navigare (notație internațională)

| Sintaxă | Semn afișat |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Bară de repetiție început / sfârșit / dublă |
| `:\| x2` / `:\| ×3` / `:\| 4x` | Sfârșit de repetiție cu numărul de repetări |
| `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `1. Am7` | Paranteză de voltă deasupra acordului (inclusiv volte multiple și imbricate) |
| `Segno` sau `𝄋` | Semnul Segno |
| `Coda` sau `𝄌` sau `⊕` | Semnul Coda cu etichetă |
| `To Coda` / `al Coda` / `→ Coda` | Indicație de salt la Coda |
| `D.S.`, `D.S. con rep.`, `D.S. al Coda`, `D.S. al Fine` | Revenire la Segno (`con rep.` redă din nou repetițiile interioare la revenire) |
| `D.C.`, `D.C. con rep.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | Revenire la început (`con rep.` cu repetiții) și final |

Semnele funcționează atât **alături de acorduri** (`Segno |: Cmaj9 C`, `[1.] Am7`, `G/B :| x2`, `G/B (To Coda)`), cât și în **celule independente** (`Coda`, `D.S. al Coda`, `|:`).

### Exemplu de partitură în Excel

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

## Instrumente acceptate

| Categorie | Instrumente |
| --- | --- |
| **Chitare** | Chitară cu 6 corzi (Standard, Eb, D, Drop D, Double Drop D, Drop C, DADGAD, Open G/D/E), Chitară clasică cu 7 corzi (Open G), Chitară electrică cu 7 corzi, Chitară cu 8 corzi, Guitalele |
| **Folk / mici** | Ukulele (High-G, Low-G, acordaj D, Bariton), Mandolină / Domră cu 4 corzi, Banjo tenor cu 4 corzi / Bouzouki, Banjo cu 5 corzi, Domră cu 3 corzi, Balalaică cu 3 corzi |
| **Bas** | Chitară bas cu 4 corzi, Chitară bas cu 5 corzi |
| **Claviaturi** | Pian / Sintetizator (claviatură mobilă pe 2 octave ancorată pe `C/F`, poziții pentru 1 mână de până la 5 note în cadrul unei none, răsturnări autentice cu bas slash și conducerea vocilor) |

Acordați corzile individual sau transpuneți întregul acordaj cu ±½ ton direct din panoul lateral.

---

## Studio PDF Vectorial (Multi-Zonă)

Exportul PDF integrat al Excel și *Microsoft Print to PDF* recomprimă imaginile din celule în JPEG cu pierderi, generând artefacte vizibile în jurul liniilor.
**Studio PDF Vectorial** generează **PDF-uri 100% vectoriale** direct din primitive SVG și fonturi TrueType încorporate (zero imagini raster, zero JPEG):

- **Zone multiple pe una sau mai multe foi**:
  - **+ Adaugă selecția** și **+ Adaugă foaia** capturează zone suplimentare direct din Excel pe pagina PDF curentă sau pe una nouă.
  - Fiecare zonă are aliniere, scară, borduri, temă și pagină țintă independente.
- **Aliniere relativă între zone**:
  - Când 2+ zone împart aceeași pagină, ancorați orice zonă față de alta: **sub zonă**, **deasupra zonei**, **la dreapta zonei**, **la stânga zonei** sau **suprapunere / aliniere pe axă**.
  - Aliniere pe axă: **început**, **centru**, **sfârșit** sau **potrivire cu dimensiunea ancorei**.
  - Spațiu configurabil, decalaj fin `X / Y` și acțiuni rapide: **Stivuiește vertical**, **Alăturat**, **Distribuie vert. / oriz.**
- **Formate de hârtie**:
  - **Potrivire la selecție** (încadrează automat toate zonele de pe pagină + marginile)
  - **Toate standardele ISO**: `A0–A10`, `B0–B10`, `C0–C10`, `RA0–RA4`, `SRA0–SRA4`
  - **Standarde US**: `US Letter`, `Legal`, `Tabloid/Ledger`, `Half Letter`, `Junior Legal`, `Executive`, `Government Letter`, `Folio`, `ANSI A–E`, `ARCH A–E / E1`
  - **Formate personalizate și combinate**: `mm / cm / in / pt`, foi alăturate (`A4×3`), foi îmbinate (`A4 + A5`), axe mixte și suprascrieri per pagină
- **Margini, borduri și aliniere**: margini pe 4 laturi, aliniere `3×3` pe foaie pentru fiecare bloc, borduri (fără borduri / linii de grilă discrete / borduri Excel / ambele).

---

## Redare și export audio (fila Audio)

Fila dedicată **Audio** redă celulele Excel selectate (atât diagramele convertite, folosind exact pozițiile și acordajul lor salvate, cât și textul simplu de acorduri) și exportă fișiere audio complet offline, fără niciun server:

- **1 celulă = 1 măsură, stilizare per celulă și desfășurarea formei muzicale**:
  - **Tempo și măsură** și **Stil de interpretare** se comportă ca formatarea celulelor din Excel: se aplică întregii selecții, unei singure celule sau oricărui subset de măsuri (în Excel sau în cronologie prin clic, `Shift`, `Ctrl` sau clic pe titlul unei secțiuni), iar fiecare celulă își păstrează propriul BPM, măsura, împărțirea duratei acordurilor (`3 + 1` etc.) și stilul de interpretare.
  - Desfășoară automat repetițiile (`|: ... :|`, `xN`), voltele multiple și imbricate (`[1-2.]`, `[1.]`, `[2.] :|`, `[3.]`), `Segno`, `Coda`, `To Coda`, `D.S.` / `D.S. con rep.`, `D.C.` / `D.C. con rep.`, `Fine`, pauzele (`N.C.`) și repetările de măsură simile (`%`).
  - Acceptă măsuri configurabile (`4/4`, `3/4`, `2/4`, `6/8`, `12/8`, `5/4`, `7/8`, personalizat), tempo (`BPM`), metronom și evidențierea live a măsurii curente.
- **Stiluri de interpretare pentru instrumente cu taste**:
  - **Bătaie (Strum)** — presetări integrate și editor cu grilă de pași (`↓`, `↓s`, `↑`, `✕`, `B`, estompare).
  - **Ciupit (Fingerpicking)** — editor matriceal pe roluri ale corzilor (`1`, `2`, `3`, `B2`, `B`).
  - **Lovitură** sau **Arpegiu** — cântă fie o singură dată la începutul acordului, **fie se repetă la durata ritmică aleasă** (`1/1`, `1/2.`, `1/2`, `1/4.`, `1/4`, `1/8.`, `1/8`, `1/8T`, `1/16`), cu direcție și timp de rulare configurabile.
- **Stiluri de interpretare la pian**:
  - **Acord bloc**, **Arpegiu** sau **Acord spart** (editor matriceal de voci).
  - Fiecare mod cântă fie **o singură dată la începutul fiecărui acord**, fie **se repetă la durata ritmică aleasă** (notă întreagă, doime, pătrime, optime, durate cu punct și trioleți).
- **Eșantioane de studio la 48 kHz și rată de eșantionare configurabilă**:
  - 10 bănci integrate de eșantioane de studio la 48 kHz (chitare acustice cu corzi de oțel și nailon, chitară electrică, ukulele, bas, pian de concert, pian electric, harpă/ciupite) + sintetizator de rezervă cu latență zero.
  - **3 moduri de rată de eșantionare live**: **Auto** (`48 kHz` cu revenire automată la rata de sistem a driverului SO), **Sistem** și **Manual** (cu revenire sigură la rata sistemului dacă driverul audio al SO respinge rata solicitată).
- **Export offline al fișierelor audio**:
  - Export cu un clic în **WAV** (`16-bit` / `24-bit PCM` cu rată de eșantionare selectabilă), **MP3** (`128 / 192 / 256 / 320 kbps`) și **MIDI** (`.mid`).

---

## Limba interfeței și actualizare automată

- **Sursa limbii** (*Setări → Limba interfeței*):
  - **Urmează limba Excel** (implicit), **Urmează limba sistemului** sau **Manual** (85 de limbi).
  - Limbile Excel/OS neacceptate revin automat la **engleză**.
  - Când limba rusă este detectată ca limbă a Excel/OS, un dialog oferă **ucraineană**, **engleză** sau **limba țării utilizatorului** (dacă este acceptată).
- **Actualizare automată** (*Setări → Actualizare automată*):
  - Verifică automat `version.json` la pornire.
  - Aplică actualizările web fără întreruperi (sau prin **Actualizează acum**); oferă link direct către cel mai nou program de instalare la actualizarea manifestului.

---

## Dezvoltare locală și lansări

Necesită **Node.js 20+**.

```bash
npm install
npm test              # Rulează toate testele Vitest
npm run dev           # Server local de dezvoltare HTTPS la https://localhost:3443
npm run build:pages   # Construiește pachetul static GitHub Pages + manifest.xml + version.json
```

### Publicarea unei versiuni noi

1. Actualizați versiunea în `package.json`, faceți commit și push în `main` — GitHub Pages se publică automat.
2. Creați și trimiteți un tag pentru a construi și atașa `ExcelChordDiagrams-Setup-win.exe`, `ExcelChordDiagrams-Installer-macos.dmg`, `manifest.xml` și `SHA256SUMS.txt` în **GitHub Releases**:

```bash
git tag v1.4.0
git push origin v1.4.0
```

---

## Licență

Cod: [MIT License](../../LICENSE).
Fonturi PDF încorporate (`Liberation Sans`): [SIL Open Font License 1.1](../../assets/fonts/OFL.txt).
Eșantioane audio de studio: CC0 1.0 Public Domain și `jlearman.jRhodes3c` (CC BY 4.0) — consultați [assets/samples/LICENSES.md](../../assets/samples/LICENSES.md).
