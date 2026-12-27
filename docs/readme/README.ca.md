# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **[English](README.en.md)** | **Català** | [Tots els 85 idiomes](../../README.md)

Un complement per a Microsoft Excel que converteix notació d'acords, progressions i marques de forma musical en **diagrames d'acords inserits directament dins de les cel·les** — amb un **Estudi PDF Vectorial Multirang 100% independent** (sense rasterització, sense artefactes JPEG, sense servidor), una pestanya **Àudio** integrada per a reproducció realista i exportació a **WAV / MP3 / MIDI**, **85 idiomes d'interfície** i **actualització automàtica**.

---

## Característiques

- **Inserit directament dins de les cel·les**: els diagrames substitueixen el text dins de les cel·les (`LocalImage` / *Col·loca a la cel·la*) amb alternativa OOXML automàtica.
- **Notació ⇄ Diagrama bidireccional**: el text original, les posicions seleccionades, els bloquejos, l'instrument i l'afinació es desen a l'atribut `altText` de la imatge — torneu al text, transposeu els diagrames directament o canvieu de posició en qualsevol moment.
- **15 instruments + afinacions personalitzades**: guitarres de 6/7/8 cordes, guitalele, ukelele, mandolina, banjo de 4/5 cordes, baix de 4/5 cordes, domra, balalaika i piano de 2 octaves. Editeu cada corda individualment o desplaceu tota l'afinació ±½ to.
- **Optimització global de transicions (algoritme de Viterbi)**: tria la seqüència de digitació més fluida al llarg de tot l'interval seleccionat en l'ordre de lectura de l'idioma d'interfície actiu (LTR / RTL), inclòs l'acord inicial.
- **Polze (`0`) a la 6a corda**: subjecció opcional (activada per defecte) amb el polze per sobre del mànec a la 6a corda per a posicions ergonòmiques en guitarra de 6 cordes (p. ex., `D/F#`: `6→0`, `5–4` a l'aire, `3→1`, `2→3`, `1→2`).
- **Nota greu estricta en acords amb baix invertit**: a `C/G`, `D/F#`, `Am/F#`, la nota de baix es garanteix com el so més greu.
- **Repeticions, caselles, codes i segno**: marques vectorials nítides (`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.S. con rep.`, `D.C.`, `D.C. con rep.`, `Fine`). Les files amb marques superiors s'amplien automàticament i els acords germans reben un marge superior transparent perquè totes les graelles d'acords mantinguin la mateixa mida.
- **Reproducció i exportació d'àudio (pestanya Àudio)**: reprodueix les cel·les d'Excel seleccionades (`1 cel·la = 1 compàs`) respectant totes les repeticions i salts, amb 10 bancs integrats de mostres d'estudi a 48 kHz, estils de guitarra i instruments amb trasts (*rasgueig*, *punteig amb dits*, *atac únic*, *arpegi*), estils de piano (*acord*, *arpegi*, *acord trencat* una vegada o en repetició), compassos i durades d'acord configurables, 3 modes de freqüència de mostratge i exportació fora de línia a **WAV (16/24 bits)**, **MP3** i **MIDI**.
- **Estudi PDF Vectorial Multirang 100%**: vista prèvia pàgina per pàgina en directe, 0% soroll raster/JPEG, afegiu **múltiples rangs d'Excel** al mateix full o a fulls separats, **alineeu rangs entre si** o amb els marges de pàgina, tots els formats ISO / US / ANSI / ARCH, mida de full ajustada a la selecció, formats personalitzats i combinats, marges als 4 costats i vores de cel·les.
- **85 idiomes d'interfície**: segueix automàticament l'**idioma d'Excel**, l'**idioma del sistema operatiu** o la selecció **manual** (canvi automàtic a l'anglès per a idiomes no compatibles).
- **Actualització automàtica**: comprova `version.json` en segon pla i aplica actualitzacions amb un clic (o enllaça a l'instal·lador més recent quan canvia el manifest).
- **Desfés integrat**: historial de 15 passos que restaura el contingut de les cel·les, les alçades de fila i les amplades de columna.

---

## Instal·lació

Baixeu l'instal·lador per al vostre sistema operatiu des de [**GitHub Releases**](https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest).
No requereix Node.js, servidor local ni permisos d'administrador.

### Windows (Excel d'escriptori)

1. Baixeu **`ExcelChordDiagrams-Setup-win.exe`**.
2. Executeu l'instal·lador (si Windows SmartScreen avisa sobre un fitxer no signat: *Més informació → Executa de totes maneres*).
3. Reinicieu Microsoft Excel.
4. Feu clic a **Chord Diagrams** a la pestanya **Inici** (o *Insereix → Complements → Complements de desenvolupador*).

**Desinstal·lació**: *Configuració de Windows → Aplicacions → Excel Chord Diagrams (Excel Add-in) → Desinstal·la*.

### macOS (Excel d'escriptori)

1. Baixeu **`ExcelChordDiagrams-Installer-macos.dmg`**.
2. Obriu el fitxer `.dmg`, feu clic dret a **`Install Excel Chord Diagrams.app`** → **Obre**.
3. Reinicieu Microsoft Excel.
4. Obriu **Insereix → Complements → Els meus complements** (o **Inici → Chord Diagrams**).

**Desinstal·lació**: obriu el `.dmg` i executeu **`Uninstall Excel Chord Diagrams.app`** (o suprimiu `~/Library/Containers/com.microsoft.Excel/Data/Documents/wef/excel-chord-diagrams.xml`) i reinicieu Excel.

### Excel per al web / Linux

1. Baixeu **`manifest.xml`** de la darrera versió (o directament des de `https://mykola-lyutenko.github.io/excel-chord-diagrams/manifest.xml`).
2. Obriu un llibre a Excel per al web.
3. Aneu a **Inici → Complements → Més complements → Els meus complements → Puja el meu complement** i seleccioneu `manifest.xml`.

---

## Inici ràpid

1. Escriviu acords o progressions a les cel·les d'Excel (un acord o diversos compassos per cel·la).
2. Obriu la subfinestra **Chord Diagrams** i trieu l'instrument i l'afinació.
3. Seleccioneu les cel·les o tot el full (els encapçalaments de text com `INTRO` o `VERSE` s'ignoren automàticament) i feu clic a **Converteix la selecció en diagrames**.
4. Feu clic a qualsevol cel·la amb un acord per canviar de posició a l'**Inspector de cel·les**, transposar la selecció (`-2`, `-1`, `+1`, `+2`) o obrir l'**Estudi PDF Vectorial**.
5. Canvieu a la pestanya **Àudio** per escoltar el rang seleccionat, triar rasgueig, punteig o acompanyament de piano, ajustar el compàs i les durades d'acord per cel·la, i exportar a **WAV**, **MP3** o **MIDI**.

---

## Sintaxi de notació

### Acords i progressions

| Sintaxi | Significat |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Acord individual (Internacional `B`/`Bb` per defecte; Europea `H`/`B` a Configuració) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Acord amb baix invertit (la nota de baix és estrictament la més greu) |
| `Am F C G` o `\| Am \| F \| C \| G \|` | Progressió en una cel·la (`\|` dibuixa una barra divisòria discontínua) |
| `N.C.` / `%` (o `𝄎`) | Silenci sense acord / repetició del compàs anterior a la pestanya Àudio |

### Repeticions, caselles, codes i navegació (notació internacional)

| Sintaxi | Marca renderitzada |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Barra de repetició inicial / final / doble |
| `:\| x2` / `:\| ×3` / `:\| 4x` | Final de repetició amb nombre de repeticions |
| `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `1. Am7` | Casella de volta sobre l'acord (incloent-hi caselles múltiples i imbricades) |
| `Segno` o `𝄋` | Signe de Segno |
| `Coda` o `𝄌` o `⊕` | Signe de Coda amb etiqueta |
| `To Coda` / `al Coda` / `→ Coda` | Indicació de salt a la Coda |
| `D.S.`, `D.S. con rep.`, `D.S. al Coda`, `D.S. al Fine` | Retorn al Segno (`con rep.` torna a reproduir les repeticions interiors en retornar) |
| `D.C.`, `D.C. con rep.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | Retorn a l'inici (`con rep.` amb repeticions) i final |

Les marques funcionen tant **juntament amb acords** (`Segno |: Cmaj9 C`, `[1.] Am7`, `G/B :| x2`, `G/B (To Coda)`) com en **cel·les independents** (`Coda`, `D.S. al Coda`, `|:`).

### Exemple de partitura d'acords a Excel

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

## Instruments compatibles

| Categoria | Instruments |
| --- | --- |
| **Guitarres** | Guitarra de 6 cordes (Standard, Eb, D, Drop D, Double Drop D, Drop C, DADGAD, Open G/D/E), Guitarra clàssica de 7 cordes (Open G), Guitarra elèctrica de 7 cordes, Guitarra de 8 cordes, Guitalele |
| **Folk / Petits** | Ukelele (High-G, Low-G, D-tuning, Baríton), Mandolina / Domra de 4 cordes, Banjo tenor de 4 cordes / Bouzouki, Banjo de 5 cordes, Domra de 3 cordes, Balalaika de 3 cordes |
| **Baixos** | Baix de 4 cordes, Baix de 5 cordes |
| **Teclats** | Piano / Sintetitzador (teclat flotant de 2 octaves ancorat a `C/F`, posicions d'una mà de fins a 5 notes dins d'una novena, inversions de baix autèntiques i conducció de veus) |

Afineu cordes individuals o transposeu tota l'afinació ±½ to directament des de la subfinestra.

---

## Estudi PDF Vectorial (Multirang)

L'exportació a PDF integrada d'Excel i *Microsoft Print to PDF* recomprimeixen les imatges de les cel·les en JPEG amb pèrdua, creant artefactes visibles al voltant de les línies.
L'**Estudi PDF Vectorial** genera **PDF 100% vectorials** directament a partir de primitives SVG i tipografies TrueType incrustades (sense imatges rasteritzades, sense JPEG):

- **Múltiples rangs en un o diversos fulls**:
  - **+ Afegeix selecció** i **+ Afegeix full** capturen rangs addicionals directament des d'Excel a la pàgina PDF actual o en una de nova.
  - Cada rang té alineació, escala, vores, tema i pàgina de destinació independents.
- **Alineació relativa entre rangs**:
  - Quan 2 o més rangs comparteixen pàgina, ancoreu qualsevol rang respecte a un altre: **sota**, **sobre**, **a la dreta**, **a l'esquerra** o **superposició / alineació d'eix**.
  - Alineació de l'eix transversal: **inici**, **centre**, **final** o **igualar la mida de l'ancoratge**.
  - Espai configurable, desplaçament fi `X / Y` i accions ràpides: **Apila verticalment**, **Un al costat de l'altre**, **Distribueix vert. / horitz.**
- **Formats de paper**:
  - **Ajusta a la selecció** (engloba automàticament tots els rangs de la pàgina més els marges)
  - **Tots els estàndards ISO**: `A0–A10`, `B0–B10`, `C0–C10`, `RA0–RA4`, `SRA0–SRA4`
  - **Estàndards US**: `US Letter`, `Legal`, `Tabloid/Ledger`, `Half Letter`, `Junior Legal`, `Executive`, `Government Letter`, `Folio`, `ANSI A–E`, `ARCH A–E / E1`
  - **Formats personalitzats i combinats**: `mm / cm / in / pt`, fulls en mosaic (`A4×3`), fulls units (`A4 + A5`), eixos mixtos i anul·lacions per pàgina
- **Marges, vores i alineació**: marges als 4 costats, alineació de full `3×3` per bloc, vores (sense / línies de quadrícula suaus / vores d'Excel / ambdues).

---

## Reproducció i exportació d'àudio (pestanya Àudio)

La pestanya dedicada **Àudio** reprodueix les cel·les d'Excel seleccionades (tant diagrames convertits utilitzant exactament les seves posicions i afinació desades, com text pla d'acords) i exporta fitxers d'àudio completament fora de línia sense servidor:

- **1 cel·la = 1 compàs, estil per cel·la i desplegament de la forma musical**:
  - **Tempo i compàs** i **Estil d'interpretació** es comporten com el format de cel·les d'Excel: s'apliquen a tota la selecció, a una sola cel·la o a qualsevol subconjunt de compassos (a Excel o a la línia de temps fent clic, amb `Shift`, `Ctrl` o fent clic en un encapçalament de secció), i cada cel·la conserva el seu propi BPM, compàs, divisió de durada dels acords (`3 + 1`, etc.) i estil d'interpretació.
  - Desplega automàticament repeticions (`|: ... :|`, `xN`), caselles múltiples i imbricades (`[1-2.]`, `[1.]`, `[2.] :|`, `[3.]`), `Segno`, `Coda`, `To Coda`, `D.S.` / `D.S. con rep.`, `D.C.` / `D.C. con rep.`, `Fine`, silencis (`N.C.`) i repeticions de compàs (`%`).
  - Admet compassos configurables (`4/4`, `3/4`, `2/4`, `6/8`, `12/8`, `5/4`, `7/8`, personalitzats), tempo (`BPM`), metrònom i ressaltat en directe del compàs actual.
- **Estils d'interpretació per a instruments amb trasts**:
  - **Rasgueig (Strum)** — predefinicions integrades i editor de graella de passos (`↓`, `↓s`, `↑`, `✕`, `B`, silenciat).
  - **Punteig amb dits (Fingerpicking)** — editor matricial per funció de corda (`1`, `2`, `3`, `B2`, `B`).
  - **Cop** o **Arpegi** — una vegada a l'inici de l'acord **o es repeteix amb una durada rítmica escollida** (`1/1`, `1/2.`, `1/2`, `1/4.`, `1/4`, `1/8.`, `1/8`, `1/8T`, `1/16`), amb direcció i temporització de desplegament configurables.
- **Estils d'interpretació per a piano**:
  - **Acord en bloc**, **Arpegi** o **Acord trencat** (editor de matriu de veus).
  - Cada mode sona **una vegada a l'inici de cada acord** o **es repeteix amb una durada rítmica escollida** (rodones, blanques, negres, corxeres, figures amb puntet i tresets).
- **Mostres d'estudi a 48 kHz i freqüència de mostratge configurable**:
  - 10 bancs integrats de mostres d'estudi a 48 kHz (guitarres acústiques de cordes d'acer i de niló, guitarra elèctrica, ukelele, baix, piano de cua, piano elèctric, arpa/corda polsada) + sintetitzador alternatiu de latència zero.
  - **3 modes de freqüència de mostratge en directe**: **Automàtic** (`48 kHz` amb canvi automàtic a la freqüència del sistema del controlador del SO), **Sistema** i **Manual** (amb retorn segur a la freqüència del sistema si el controlador d'àudio del SO rebutja la freqüència sol·licitada).
- **Exportació de fitxers d'àudio fora de línia**:
  - Exportació amb un clic a **WAV** (`16-bit` / `24-bit PCM` amb freqüència de mostratge seleccionable), **MP3** (`128 / 192 / 256 / 320 kbps`) i **MIDI** (`.mid`).

---

## Idioma de la interfície i actualització automàtica

- **Origen de l'idioma** (*Configuració → Idioma de la interfície*):
  - **Segueix l'idioma d'Excel** (per defecte), **Segueix l'idioma del sistema** o **Manual** (85 idiomes).
  - Els idiomes d'Excel o del sistema no compatibles canvien automàticament a l'**anglès**.
  - Quan es detecta rus com a idioma d'Excel o del sistema, un quadre de diàleg ofereix **ucraïnès**, **anglès** o l'**idioma del país de l'usuari** (si és compatible).
- **Actualització automàtica** (*Configuració → Actualització automàtica*):
  - Comprova automàticament `version.json` en iniciar.
  - Aplica actualitzacions web sense interrupcions (o mitjançant **Actualitza ara**); enllaça directament a l'instal·lador més recent quan s'actualitza el manifest.

---

## Desenvolupament local i versions

Requereix **Node.js 20+**.

```bash
npm install
npm test              # Executa totes les proves de Vitest
npm run dev           # Servidor de desenvolupament HTTPS local a https://localhost:3443
npm run build:pages   # Compila el paquet estàtic de GitHub Pages + manifest.xml + version.json
```

### Publicació d'una nova versió

1. Incrementeu la versió a `package.json`, feu commit i push a `main` — GitHub Pages es desplega automàticament.
2. Etiqueteu i feu push per compilar i adjuntar `ExcelChordDiagrams-Setup-win.exe`, `ExcelChordDiagrams-Installer-macos.dmg`, `manifest.xml` i `SHA256SUMS.txt` a **GitHub Releases**:

```bash
git tag v1.4.0
git push origin v1.4.0
```

---

## Llicència

Codi: [Llicència MIT](../../LICENSE).
Tipografies PDF incrustades (`Liberation Sans`): [SIL Open Font License 1.1](../../assets/fonts/OFL.txt).
Mostres d'àudio d'estudi: CC0 1.0 Public Domain i `jlearman.jRhodes3c` (CC BY 4.0) — vegeu [assets/samples/LICENSES.md](../../assets/samples/LICENSES.md).
