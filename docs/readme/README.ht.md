# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **[English](README.en.md)** | **Kreyòl Ayisyen** | [Tout 85 lang yo](../../README.md)

Yon konpleman Microsoft Excel ki konvèti notasyon akò, pwogresyon ak mak fòm mizikal an **dyagram akò ki entegre dirèkteman anndan selil yo** — ak yon **Estidyo PDF 100% Vektoryèl Milti-Plaj** endepandan (zewo rasterizasyon, zewo defo JPEG, san sèvè), **85 lang entèfas**, ak **mizajou otomatik**.

---

## Fonksyonalite yo

- **Entegre dirèkteman anndan selil yo**: dyagram yo ranplase tèks ki nan selil yo (`LocalImage` / *Place in Cell*) ak yon solisyon sekou OOXML otomatik.
- **Doub-sans Notasyon ⇄ Dyagram**: tèks orijinal la, pozisyon yo chwazi yo, bloke yo, enstriman an ak akòdaj la anrejistre nan `altText` imaj la — retounen an tèks, transpoze dyagram yo dirèkteman, oswa chanje pozisyon nenpòt ki lè.
- **15 enstriman + akòdaj pèsonalize**: gita 6/7/8 kòd, guitalele, youkoulele, mandolin, banjo 4/5 kòd, bas 4/5 kòd, domra, balalaika ak pyano 2 oktav. Modifye chak kòd endividyèlman oswa deplase tout akòdaj la pa ±½ ton.
- **Optimizasyon global tranzisyon yo (algoritm Viterbi)**: chwazi sekans dwèt ki pi dous la sou tout yon pwogresyon (anndan yon selil ak sou selil vwazen nan yon liy), ki enkli premye akò a.
- **Nòt bas strik pou akò slash**: nan `C/G`, `D/F#`, `Am/F#`, nòt bas la garanti li se son ki pi ba k ap sonnen an.
- **Repriz, vòlta, coda ak segno**: mak vektoryèl byen klè (`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.C.`, `Fine`). Liy ki gen mak anlè yo grandi otomatikman epi akò vwazen yo resevwa yon espas transparan anlè pou tout griy akò yo rete menm gwosè.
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

---

## Sentaks Notasyon

### Akò ak Pwogresyon

| Sentaks | Siyifikasyon |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Akò senp (Entènasyonal `B`/`Bb` pa defo; Ewopeyen `H`/`B` nan Paramèt) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Akò slash (nòt bas la pi ba estrikteman) |
| `Am F C G` oswa `\| Am \| F \| C \| G \|` | Pwogresyon nan yon sèl selil (`\|` trase yon liy mezi pwentiye) |

### Repriz, Vòlta, Coda ak Navigasyon (Notasyon Entènasyonal)

| Sentaks | Mak ki Afiche |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Ba repriz kòmansman / fen / doub |
| `:\| x2` / `:\| ×3` / `:\| 4x` | Fen repriz ak kantite repetisyon |
| `[1.]`, `[2.]`, `[1-2.]`, `1. Am7` | Kwochè vòlta anlè akò a |
| `Segno` oswa `𝄋` | Siy Segno |
| `Coda` oswa `𝄌` oswa `⊕` | Siy Coda ak etikèt |
| `To Coda` / `al Coda` / `→ Coda` | Endikasyon sote ale nan Coda |
| `D.S.`, `D.S. al Coda`, `D.S. al Fine` | Retounen nan Segno |
| `D.C.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | Retounen nan kòmansman ak fen |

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
| **Klavye** | Pyano / Sentetizè (klavye 2 oktav ak envèsyon ak kondwit vwa) |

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
git tag v1.1.0
git push origin v1.1.0
```

---

## Lisans

Kòd: [MIT License](../../LICENSE).
Polis PDF entegre (`Liberation Sans`): [SIL Open Font License 1.1](../../assets/fonts/OFL.txt).
