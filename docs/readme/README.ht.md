# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **[English](README.en.md)** | **Kreyòl Ayisyen** | [Tout 85 lang yo](../../README.md)

Yon konpleman Microsoft Excel ki konvèti notasyon akò, pwogresyon ak mak fòm mizikal an **dyagram akò ki entegre dirèkteman anndan selil yo** — ak yon **Estidyo PDF 100% Vektoryèl Milti-Plaj** endepandan (zewo rasterizasyon, zewo defo JPEG, san sèvè), yon **onglè Audio** entegre pou lekti reyalis ak ekspòtasyon **WAV / MP3 / MIDI**, **85 lang entèfas**, ak **mizajou otomatik**.

---

## Fonksyonalite yo

- **Entegre dirèkteman anndan selil yo**: dyagram yo ranplase tèks ki nan selil yo (`LocalImage` / *Place in Cell*) ak yon solisyon sekou OOXML otomatik.
- **Doub-sans Notasyon ⇄ Dyagram**: tèks orijinal la, pozisyon yo chwazi yo, bloke yo, enstriman an ak akòdaj la anrejistre nan `altText` imaj la — retounen an tèks, transpoze dyagram yo dirèkteman, oswa chanje pozisyon nenpòt ki lè.
- **15 enstriman + akòdaj pèsonalize**: gita 6/7/8 kòd, guitalele, youkoulele, mandolin, banjo 4/5 kòd, bas 4/5 kòd, domra, balalaika ak pyano 2 oktav. Modifye chak kòd endividyèlman oswa deplase tout akòdaj la pa ±½ ton.
- **Optimizasyon global tranzisyon yo (algoritm Viterbi)**: chwazi sekans dwèt ki pi dous la sou tout plaj ki seleksyone a nan lòd lekti lang entèfas aktif la (LTR / RTL), ki enkli premye akò a.
- **Pous (`0`) sou 6yèm kòd la**: priz pous opsyonèl (aktive pa defo) anlè manch lan sou 6yèm kòd la pou pozisyon ergonomik sou gita 6 kòd (pa egz. `D/F#`: `6→0`, `5–4` lib, `3→1`, `2→3`, `1→2`).
- **Nòt bas strik pou akò slash**: nan `C/G`, `D/F#`, `Am/F#`, nòt bas la garanti li se son ki pi ba k ap sonnen an.
- **Repriz, vòlta, coda ak segno**: mak vektoryèl byen klè (`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.S. con rep.`, `D.C.`, `D.C. con rep.`, `Fine`). Liy ki gen mak anlè yo grandi otomatikman epi akò vwazen yo resevwa yon espas transparan anlè pou tout griy akò yo rete menm gwosè.
- **Lekti ak ekspòtasyon odyo (onglè Audio)**: jwe selil Excel ki seleksyone yo (`1 selil = 1 mezi`) toutpandan l ap respekte tout repetisyon ak so yo, ak 10 bank echantiyon estidyo 48 kHz entegre, estil jwe enstriman ak kòd frete (*strum*, *fingerpicking*, *single hit*, *arpeggio*), estil pyano (*chord*, *arpeggio*, *broken chord* yon fwa oswa an repetisyon), siyati tan ak dire akò reglabl, 3 mòd frekans echantiyonaj, ak ekspòtasyon san entènèt an **WAV (16/24-bit)**, **MP3**, ak **MIDI**.
- **Estidyo PDF 100% Vektoryèl Milti-Plaj**: apèsi an dirèk paj pa paj, 0% bwi raster/JPEG, ajoute **plizyè plaj Excel** sou menm fèy la oswa sou fèy separe, **aliye plaj yo parapò youn ak lòt** oswa ak maj paj la, tout fòma ISO / US / ANSI / ARCH, gwosè fèy ki ajiste selon seleksyon an, fòma pèsonalize ak konbine, maj 4 kote, ak bòdi selil.
- **85 lang entèfas**: swiv otomatikman **lang Excel la**, **lang sistèm nan (OS)**, oswa chwazi **manyèlman** (retou otomatik an Anglè pou lang ki pa sipòte).
- **Mizajou otomatik**: verifye `version.json` nan bakgrawnd epi aplike mizajou yo ak yon sèl klik (oswa bay lyen dènye enstalatè a lè manifès la chanje).
- **Anile (Undo) entegre**: istorik 15 etap ki retabli kontni selil yo, wotè liy yo ak lajè kolòn yo.

---

## Enstalasyon

Telechaje enstalatè pou sistèm ou an sou [**GitHub Releases**](https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest).
Ou pa bezwen Node.js, sèvè lokal, ni dwa administratè.

### Windows (Excel Biwo)

1. Telechaje **`ExcelChordDiagrams-Setup-win.exe`**.
2. Lanse enstalatè a (si Windows SmartScreen bay yon avètisman sou yon fichye ki pa siyen: *More info → Run anyway*).
3. Relanse Microsoft Excel.
4. Klike sou **Chord Diagrams** nan onglè **Home** (oswa *Insert → Add-ins → Developer Add-ins*).

**Dezenstalasyon**: *Windows Settings → Apps → Excel Chord Diagrams (Excel Add-in) → Uninstall*.

### macOS (Excel Biwo)

1. Telechaje **`ExcelChordDiagrams-Installer-macos.dmg`**.
2. Louvri `.dmg` la, fè klik dwat sou **`Install Excel Chord Diagrams.app`** → **Open**.
3. Relanse Microsoft Excel.
4. Louvri **Insert → Add-ins → My Add-ins** (oswa **Home → Chord Diagrams**).

**Dezenstalasyon**: louvri `.dmg` la epi lanse **`Uninstall Excel Chord Diagrams.app`** (oswa efase `~/Library/Containers/com.microsoft.Excel/Data/Documents/wef/excel-chord-diagrams.xml`) epi relanse Excel.

### Excel pou Entènèt (Web) / Linux

1. Telechaje **`manifest.xml`** nan dènye vèsyon an (oswa dirèkteman sou `https://mykola-lyutenko.github.io/excel-chord-diagrams/manifest.xml`).
2. Louvri yon klasè nan Excel sou entènèt.
3. Ale nan **Home → Add-ins → More Add-ins → My Add-ins → Upload My Add-in** epi chwazi `manifest.xml`.

---

## Demaraj Rapid

1. Tape akò oswa pwogresyon nan selil Excel yo (yon sèl akò oswa plizyè mezi pa selil).
2. Louvri panèl **Chord Diagrams** la epi chwazi enstriman ak akòdaj ou.
3. Seleksyone selil yo oswa tout griy la (tit senp tankou `INTRO` oswa `VERSE` inyore otomatikman) epi klike sou **Konvèti seleksyon an an dyagram**.
4. Klike sou nenpòt selil akò pou chanje pozisyon nan **Enspektè Selil**, transpoze seleksyon an (`-2`, `-1`, `+1`, `+2`), oswa louvri **Estidyo PDF Vektoryèl**.
5. Pase sou onglè **Audio** a pou koute plaj ki seleksyone a, chwazi akonpayman strum, fingerpicking, oswa pyano, ajiste siyati tan ak dire akò pou chak selil, epi ekspòte an **WAV**, **MP3**, oswa **MIDI**.

---

## Sentaks Notasyon

### Akò ak Pwogresyon

| Sentaks | Siyifikasyon |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Akò senp (Entènasyonal `B`/`Bb` pa defo; Ewopeyen `H`/`B` nan Paramèt) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Akò slash (nòt bas la pi ba estrikteman) |
| `Am F C G` oswa `\| Am \| F \| C \| G \|` | Pwogresyon nan yon sèl selil (`\|` trase yon liy mezi pwentiye) |
| `N.C.` / `%` (oswa `𝄎`) | Pòz san akò / repete mezi anvan an nan onglè Audio a |

### Repriz, Vòlta, Coda ak Navigasyon (Notasyon Entènasyonal)

| Sentaks | Mak ki Afiche |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Ba repriz kòmansman / fen / doub |
| `:\| x2` / `:\| ×3` / `:\| 4x` | Fen repriz ak kantite repetisyon |
| `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `1. Am7` | Kwochè vòlta anlè akò a (ki enkli plizyè fen ak vòlta anbrike) |
| `Segno` oswa `𝄋` | Siy Segno |
| `Coda` oswa `𝄌` oswa `⊕` | Siy Coda ak etikèt |
| `To Coda` / `al Coda` / `→ Coda` | Endikasyon sote ale nan Coda |
| `D.S.`, `D.S. con rep.`, `D.S. al Coda`, `D.S. al Fine` | Retounen nan Segno (`con rep.` rejwe repetisyon anndan yo lè w retounen) |
| `D.C.`, `D.C. con rep.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | Retounen nan kòmansman (`con rep.` ak repetisyon) ak fen |

Mak yo mache ni **akote akò yo** (`Segno |: Cmaj9 C`, `[1.] Am7`, `G/B :| x2`, `G/B (To Coda)`) ni nan **selil poukont yo** (`Coda`, `D.S. al Coda`, `|:`).

### Egzanp Fèy Chante nan Excel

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

## Enstriman Sipòte yo

| Kategori | Enstriman yo |
| --- | --- |
| **Gita** | Gita 6 kòd (Standard, Eb, D, Drop D, Double Drop D, Drop C, DADGAD, Open G/D/E), Gita klasik 7 kòd (Open G), Gita elektrik 7 kòd, Gita 8 kòd, Guitalele |
| **Fòk / Ti enstriman** | Youkoulele (High-G, Low-G, D-tuning, Baritone), Mandolin / Domra 4 kòd, Banjo Tenò 4 kòd / Bouzouki, Banjo 5 kòd, Domra 3 kòd, Balalaika 3 kòd |
| **Bas** | Bas 4 kòd, Bas 5 kòd |
| **Klavye** | Pyano / Sentetizè (klavye 2 oktav k ap flote ankre sou `C/F`, pozisyon 1 men jiska 5 nòt nan yon 9yèm, vrè envèsyon slash, ak kondwit vwa) |

Akòde kòd yo youn pa youn oswa transpoze tout akòdaj la pa ±½ ton dirèkteman nan panèl la.

---

## Estidyo PDF Vektoryèl (Milti-Plaj)

Ekspòtasyon PDF entegre Excel la ak *Microsoft Print to PDF* re-konprese imaj selil yo an JPEG ki pèdi kalite, sa ki kreye defo vizib otou liy yo.
**Estidyo PDF Vektoryèl** jenere **PDF 100% vektoryèl** dirèkteman apati primitif SVG ak polis TrueType entegre (zewo imaj raster, zewo JPEG):

- **Plizyè plaj sou youn oswa plizyè fèy**:
  - **+ Ajoute Seleksyon** ak **+ Ajoute Fèy** kaptire plaj adisyonèl dirèkteman nan Excel sou paj PDF aktyèl la oswa sou yon nouvo paj.
  - Chak plaj gen pwòp aliman li, echèl li, bòdi li, tèm li ak paj sib li.
- **Aliman relatif ant plaj yo**:
  - Lè 2 plaj oswa plis pataje yon paj, ankre nenpòt plaj parapò ak yon lòt: **anba**, **anlè**, **adwat**, **agòch**, oswa **sipèpozisyon / aliman aks**.
  - Aliman sou aks kwaze: **kòmansman**, **sant**, **fen**, oswa **koresponn ak gwosè referans lan**.
  - Espas reglab, dekalaj presi `X / Y`, ak aksyon rapid: **Anpile vètikalman**, **Kòtakòt**, **Distribye vètik. / oriz.**
- **Fòma papye**:
  - **Ajiste selon seleksyon an** (vlope otomatikman tout plaj sou paj la + maj yo)
  - **Tout estanda ISO yo**: `A0–A10`, `B0–B10`, `C0–C10`, `RA0–RA4`, `SRA0–SRA4`
  - **Estanda US yo**: `US Letter`, `Legal`, `Tabloid/Ledger`, `Half Letter`, `Junior Legal`, `Executive`, `Government Letter`, `Folio`, `ANSI A–E`, `ARCH A–E / E1`
  - **Fòma pèsonalize ak konbine**: `mm / cm / in / pt`, fèy mozayik (`A4×3`), fèy kole (`A4 + A5`), aks melanje, ak paramèt espesifik pou chak paj
- **Maj, bòdi ak aliman**: maj 4 kote, aliman fèy `3×3` pou chak blòk, bòdi (san bòdi / kadriyaj lejè / bòdi Excel / toude).

---

## Lekti ak Ekspòtasyon Odyo (Onglè Audio)

Onglè **Audio** dedye a jwe selil Excel ki seleksyone yo (toude dyagram konvèti yo ki itilize pozisyon ak akòdaj egzak ki anrejistre yo, ak tèks akò senp) epi li ekspòte fichye odyo totalman san entènèt ak zewo sèvè:

- **1 selil = 1 mezi, estil pa selil ak dewoulman fòm mizikal la**:
  - **Tenpo ak Mezi** ak **Stil Jwe** fonksyone menm jan ak fòmataj selil Excel: yo aplike sou tout seleksyon an, sou yon sèl selil oswa sou nenpòt gwoup mezi (nan Excel oswa nan liy tan an ak yon klik, `Shift`, `Ctrl`, oswa lè w klike sou tit yon seksyon), epi chak selil konsève pwòp BPM li, mezi li, divizyon dire akò li (`3 + 1`, elatriye) ak stil jwe li.
  - Dewoule otomatikman repetisyon yo (`|: ... :|`, `xN`), vòlta ki gen plizyè fen ak vòlta anbrike (`[1-2.]`, `[1.]`, `[2.] :|`, `[3.]`), `Segno`, `Coda`, `To Coda`, `D.S.` / `D.S. con rep.`, `D.C.` / `D.C. con rep.`, `Fine`, pòz (`N.C.`), ak repetisyon mezi simile (`%`).
  - Sipòte siyati tan reglab (`4/4`, `3/4`, `2/4`, `6/8`, `12/8`, `5/4`, `7/8`, pèsonalize), tanpo (`BPM`), metwonòm, ak souliyaj an dirèk mezi aktyèl la.
- **Estil jwe enstriman ak kòd frete**:
  - **Strum** — prereglaj entegre ak editè griy etap (`↓`, `↓s`, `↑`, `✕`, `B`, bèbè).
  - **Fingerpicking** — editè matris wòl kòd yo (`1`, `2`, `3`, `B2`, `B`).
  - **Frape** oswa **Apèj** — jwe yon fwa nan kòmansman akò a **oswa repete selon yon dire ritmik ki chwazi** (`1/1`, `1/2.`, `1/2`, `1/4.`, `1/4`, `1/8.`, `1/8`, `1/8T`, `1/16`), ak direksyon ak tan woulman reglabl.
- **Estil jwe pyano**:
  - **Block chord**, **Arpeggio**, oswa **Broken chord** (editè matris vwa).
  - Chak mòd jwe swa **yon fwa nan kòmansman chak akò** oswa **repete selon yon dire ritmik ki chwazi** (wonn, blanch, nwa, kwoch, pwenté, ak triyolè).
- **Echantiyon estidyo 48 kHz ak frekans echantiyonaj reglab**:
  - 10 bank echantiyon estidyo 48 kHz entegre (gita akoustik kòd asye ak nilon, gita elektrik, youkoulele, bas, gwo pyano, pyano elektrik, ap/kòd pense) + sentetizè sekou zewo latans.
  - **3 mòd frekans echantiyonaj an dirèk**: **Auto** (`48 kHz` ak retou otomatik sou frekans sistèm pilòt OS la), **System**, ak **Manual** (ak retou an sekirite sou frekans sistèm nan si pilòt odyo OS la rejte frekans yo mande a).
- **Ekspòtasyon fichye odyo san entènèt**:
  - Ekspòtasyon ak yon sèl klik an **WAV** (`16-bit` / `24-bit PCM` ak frekans echantiyonaj ki ka chwazi), **MP3** (`128 / 192 / 256 / 320 kbps`), ak **MIDI** (`.mid`).

---

## Lang Entèfas ak Mizajou Otomatik

- **Sous lang** (*Paramèt → Lang Entèfas la*):
  - **Swiv lang Excel la** (pa defo), **Swiv lang sistèm nan (OS)**, oswa **Manyèl** (85 lang).
  - Lang Excel/OS ki pa sipòte yo retounen otomatikman an **Anglè**.
  - Lè yo detekte Ris kòm lang Excel/OS, yon mesaj pwopoze **Ikrenyen**, **Anglè**, oswa **lang peyi itilizatè a** (lè li sipòte).
- **Mizajou otomatik** (*Paramèt → Mizajou Otomatik*):
  - Verifye `version.json` otomatikman nan demaraj.
  - Aplike mizajou entènèt yo san pwoblèm (oswa avèk **Mete ajou kounye a**); bay lyen dirèk pou dènye enstalatè a lè manifès la mete ajou.

---

## Devlopman Lokal ak Vèsyon yo

Mande **Node.js 20+**.

```bash
npm install
npm test              # Lanse tout tès Vitest yo
npm run dev           # Sèvè devlopman HTTPS lokal sou https://localhost:3443
npm run build:pages   # Bati pake estatik GitHub Pages + manifest.xml + version.json
```

### Pibliye yon Nouvo Vèsyon

1. Ogmante vèsyon an nan `package.json`, fè commit epi pouse sou `main` — GitHub Pages deplwaye otomatikman.
2. Mete tag epi pouse pou bati epi atache `ExcelChordDiagrams-Setup-win.exe`, `ExcelChordDiagrams-Installer-macos.dmg`, `manifest.xml`, ak `SHA256SUMS.txt` sou **GitHub Releases**:

```bash
git tag v1.4.0
git push origin v1.4.0
```

---

## Lisans

Kòd: [MIT License](../../LICENSE).
Polis PDF entegre (`Liberation Sans`): [SIL Open Font License 1.1](../../assets/fonts/OFL.txt).
Echantiyon odyo estidyo: CC0 1.0 Public Domain ak `jlearman.jRhodes3c` (CC BY 4.0) — gade [assets/samples/LICENSES.md](../../assets/samples/LICENSES.md).
