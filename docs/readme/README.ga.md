# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **[English](README.en.md)** | **Gaeilge** | [Na 85 teanga ar fad](../../README.md)

Breiseán do Microsoft Excel a thiontaíonn nodaireacht cordaí, seichimh cordaí agus marcanna foirme ceoil go **léaráidí corda atá leabaithe go díreach laistigh de chealla** — ina bhfuil **Stiúideo Veicteoir-PDF 100% ilraonta** neamhspleách (gan rastrú, gan déantáin JPEG, gan freastalaí cúil), **85 teanga chomhéadain**, agus **uath-nuashonrú**.

---

## Gnéithe

- **Leabaithe go díreach laistigh de chealla**: tagann léaráidí in áit téacs laistigh de chealla (`LocalImage` / *Cuir i gCill*) le cúltaca OOXML uathoibríoch.
- **Déthreoch Nodaireacht ⇄ Léaráid**: stóráiltear an téacs bunaidh, na leaganacha corda roghnaithe, glais, uirlis agus tiúnadh in `altText` na híomhá — fill ar théacs, trasuigh léaráidí go díreach nó athraigh leaganacha am ar bith.
- **15 uirlis + tiúntaí saincheaptha**: giotáir 6/7/8-sreang, giotáiléile, úcailéile, maindilín, bainseó 4/5-sreang, dordghiotár 4/5-sreang, domra, balalaice agus pianó 2 ochtach. Cuir aon sreang in eagar ina haonar nó aistrigh an tiúnadh ar fad faoi ±½ ton.
- **Optamú domhanda aistrithe (algartam Viterbi)**: roghnaíonn sé an seicheamh méaraithe is réidhe ar fud seichimh cordaí (laistigh de chill agus trasna cealla comharsanacha i sraith), lena n-áirítear an chéad chorda.
- **Dordnóta docht do chordaí slais**: in `C/G`, `D/F#`, `Am/F#`, ráthaítear gurb é an dordnóta an airde is ísle a chloistear.
- **Athsheinm, voltaí, coda agus segno**: marcanna géara veicteora (`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.C.`, `Fine`). Leathnaíonn sraitheanna le barr-mharcanna go huathoibríoch agus faigheann cordaí comharsanacha stuáil bharr thrédhearcach ionas go bhfanann gach greille corda díreach ar an méid céanna.
- **Stiúideo Veicteoir-PDF 100% (Ilraonta)**: réamhamharc beo leathanach ar leathanach, 0% torann rastair/JPEG, cuir **ilraonta Excel** ar an mbileog chéanna nó ar bhileoga ar leith, **ailínigh raonta i gcoibhneas lena chéile** nó le himill an leathanaigh, gach formáid ISO / US / ANSI / ARCH, méid bileoige oiriúnaithe don roghnúchán, formáidí saincheaptha agus comhcheangailte, imill 4 thaobh agus imlínte cille.
- **85 teanga chomhéadain**: lean **teanga Excel**, **teanga an chórais oibriúcháin** go huathoibríoch nó roghnaigh **de láimh** (cúltaca uathoibríoch Béarla do theangacha nach dtacaítear leo).
- **Uath-nuashonrú**: seiceálann sé `version.json` sa chúlra agus cuireann sé nuashonruithe i bhfeidhm le cliceáil amháin (nó nascann sé leis an suiteálaí is déanaí nuair a athraíonn an comhad manifest).
- **Cealú ionsuite**: stair 15 chéim a athchóiríonn ábhar cealla, airdí sraitheanna agus leithid cholún.

---

## Suiteáil

Íoslódáil an suiteálaí do do chóras oibriúcháin ó [**GitHub Releases**](https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest).
Níl gá le Node.js, freastalaí áitiúil ná cearta riarthóra.

### Windows (Excel deisce)

1. Íoslódáil **`ExcelChordDiagrams-Setup-win.exe`**.
2. Rith an suiteálaí (má thugann Windows SmartScreen rabhadh faoi chomhad neamhshínithe: *Tuilleadh eolais → Rith mar sin féin*).
3. Atosaigh Microsoft Excel.
4. Cliceáil ar **Chord Diagrams** ar an táb **Baile** (nó *Ionsáigh → Breiseáin → Breiseáin Fhorbróra*).

**Díshuiteáil**: *Socruithe Windows → Aipeanna → Excel Chord Diagrams (Excel Add-in) → Díshuiteáil*.

### macOS (Excel deisce)

1. Íoslódáil **`ExcelChordDiagrams-Installer-macos.dmg`**.
2. Oscail an `.dmg`, deaschliceáil ar **`Install Excel Chord Diagrams.app`** → **Oscail**.
3. Atosaigh Microsoft Excel.
4. Oscail **Ionsáigh → Breiseáin → Mo Bhreiseáin** (nó **Baile → Chord Diagrams**).

**Díshuiteáil**: oscail an `.dmg` agus rith **`Uninstall Excel Chord Diagrams.app`** (nó bain `~/Library/Containers/com.microsoft.Excel/Data/Documents/wef/excel-chord-diagrams.xml`) agus atosaigh Excel.

### Excel don Ghréasán / Linux

1. Íoslódáil **`manifest.xml`** ón eisiúint is déanaí (nó go díreach ó `https://mykola-lyutenko.github.io/excel-chord-diagrams/manifest.xml`).
2. Oscail leabhar oibre in Excel ar an ngréasán.
3. Téigh go **Baile → Breiseáin → Tuilleadh Breiseán → Mo Bhreiseáin → Uaslódáil Mo Bhreiseán** agus roghnaigh `manifest.xml`.

---

## Mearthús

1. Clóscríobh cordaí nó seichimh cordaí i gcealla Excel (corda amháin nó roinnt barraí in aghaidh na cille).
2. Oscail pána tascanna **Chord Diagrams** agus roghnaigh d'uirlis agus do thiúnadh.
3. Roghnaigh na cealla nó an chairt iomlán (déantar neamhaird uathoibríoch ar ghnáthcheannteidil cosúil le `INTRO` nó `VERSE`) agus cliceáil **Tiontaigh roghnúchán go léaráidí**.
4. Cliceáil ar aon chill corda chun leaganacha a athrú i **gCigire Cille**, an roghnúchán a thrasuí (`-2`, `-1`, `+1`, `+2`), nó **Stiúideo Veicteoir-PDF** a oscailt.

---

## Comhréir Nodaireachta

### Cordaí agus Seichimh

| Comhréir | Brí |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Corda aonair (Idirnáisiúnta `B`/`Bb` mar réamhshocrú; Eorpach `H`/`B` sna Socruithe) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Corda slais (an dordnóta is ísle go docht) |
| `Am F C G` nó `\| Am \| F \| C \| G \|` | Seicheamh in aon chill amháin (tarraingíonn `\|` barra-líne bhriste) |

### Athsheinm, Voltaí, Coda agus Nascleanúint (Nodaireacht Idirnáisiúnta)

| Comhréir | Marc a Thaispeántar |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Barra-líne athsheanma tosaigh / deiridh / dhúbailte |
| `:\| x2` / `:\| ×3` / `:\| 4x` | Athsheinm deiridh le líon na n-athrá |
| `[1.]`, `[2.]`, `[1-2.]`, `1. Am7` | Lúibín volta os cionn corda |
| `Segno` nó `𝄋` | Comhartha Segno |
| `Coda` nó `𝄌` nó `⊕` | Comhartha Coda le lipéad |
| `To Coda` / `al Coda` / `→ Coda` | Léim go Coda |
| `D.S.`, `D.S. al Coda`, `D.S. al Fine` | Fill ar Segno |
| `D.C.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | Fill ar an tús agus críoch |

Oibríonn marcanna **in éineacht le cordaí** (`Segno |: Cmaj9 C`, `[1.] Am7`, `G/B :| x2`, `G/B (To Coda)`) agus i **gcealla neamhspleácha** araon (`Coda`, `D.S. al Coda`, `|:`).

### Bileog Amhráin Shamplach in Excel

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

## Uirlisí a dtacaítear leo

| Catagóir | Uirlisí |
| --- | --- |
| **Giotáir** | Giotár 6-sreang (Standard, Eb, D, Drop D, Double Drop D, Drop C, DADGAD, Open G/D/E), Clasaiceach 7-sreang (Open G), Leictreach 7-sreang, Giotár 8-sreang, Giotáiléile |
| **Tíre / Beaga** | Úcailéile (High-G, Low-G, tiúnadh D, Baratóin), Maindilín / Domra 4-sreang, Bainseó Teanóir 4-sreang / Búsúcaí, Bainseó 5-sreang, Domra 3-sreang, Balalaice 3-sreang |
| **Dordghiotáir** | Dordghiotár 4-sreang, Dordghiotár 5-sreang |
| **Méarchláir** | Pianó / Sintéiseoir (méarchlár 2 ochtach le hinbhéartuithe agus treorú gutha) |

Tiúnaigh sreanga aonair nó trasuigh an tiúnadh ar fad faoi ±½ ton go díreach sa phána tascanna.

---

## Stiúideo Veicteoir-PDF (Ilraonta)

Athchomhbhrúnn easpórtáil PDF ionsuite Excel agus *Microsoft Print to PDF* íomhánna cealla go JPEG caillteach, rud a chruthaíonn déantáin infheicthe timpeall línte.
Gineann **Stiúideo Veicteoir-PDF** **PDFanna 100% veicteora** go díreach ó bhunghnéithe SVG agus clónna TrueType leabaithe (gan íomhánna rastair, gan JPEG):

- **Ilraonta ar bhileog amháin nó ar roinnt bileog**:
  - Gabhann **+ Cuir Roghnúchán Leis** agus **+ Cuir Bileog Leis** raonta breise go díreach ó Excel ar an leathanach PDF reatha nó ar leathanach nua.
  - Tá ailíniú, scála, imlínte, téama agus spriocleathanach neamhspleách ag gach raon.
- **Ailíniú coibhneasta idir raonta**:
  - Nuair a roinneann 2+ raon leathanach, ancoirigh aon raon i gcoibhneas le raon eile: **faoi bhun**, **os cionn**, **ar dheis**, **ar chlé**, nó **forluí / ailíniú aise**.
  - Ailíniú tras-aise: **tús**, **lár**, **deireadh**, nó **meaitseáil méid an ancaire**.
  - Bearna inchumraithe, fritháireamh mín `X / Y`, agus gníomhartha gasta: **Cruach go hingearach**, **Taobh le taobh**, **Dáil go hingearach / cothrománach**.
- **Formáidí páipéir**:
  - **Oiriúnaigh don roghnúchán** (timpeallaíonn sé gach raon ar an leathanach + imill go huathoibríoch)
  - **Gach caighdeán ISO**: `A0–A10`, `B0–B10`, `C0–C10`, `RA0–RA4`, `SRA0–SRA4`
  - **Caighdeáin US**: `US Letter`, `Legal`, `Tabloid/Ledger`, `Half Letter`, `Junior Legal`, `Executive`, `Government Letter`, `Folio`, `ANSI A–E`, `ARCH A–E / E1`
  - **Formáidí saincheaptha agus comhcheangailte**: `mm / cm / in / pt`, bileoga tílithe (`A4×3`), bileoga ceangailte (`A4 + A5`), aiseanna measctha agus sáruithe in aghaidh an leathanaigh
- **Imill, imlínte agus ailíniú**: imill 4 thaobh, ailíniú bileoige `3×3` in aghaidh an bhloic, imlínte (gan imlínte / greillínte míne / imlínte Excel / araon).

---

## Teanga an Chomhéadain agus Uath-Nuashonrú

- **Foinse teanga** (*Socruithe → Teanga an Chomhéadain*):
  - **Lean teanga Excel** (réamhshocrú), **Lean teanga an chórais oibriúcháin**, nó **De láimh** (85 teanga).
  - Filleann teangacha Excel/córais oibriúcháin nach dtacaítear leo go huathoibríoch ar **Bhéarla**.
  - Nuair a bhraitear Rúisis mar theanga Excel/córais oibriúcháin, tairgeann leid **Úcráinis**, **Béarla**, nó **teanga thíre an úsáideora** (nuair a thacaítear léi).
- **Uath-nuashonrú** (*Socruithe → Uath-Nuashonrú*):
  - Seiceálann sé `version.json` go huathoibríoch ar thosú.
  - Cuireann sé nuashonruithe gréasáin i bhfeidhm go réidh (nó trí **Nuashonraigh anois**); nascann sé go díreach leis an suiteálaí is déanaí nuair a nuashonraítear an manifest.

---

## Forbairt Áitiúil agus Eisiúintí

Teastaíonn **Node.js 20+**.

```bash
npm install
npm test              # Rith gach tástáil Vitest
npm run dev           # Freastalaí forbartha HTTPS áitiúil ag https://localhost:3443
npm run build:pages   # Tóg beart statach GitHub Pages + manifest.xml + version.json
```

### Eisiúint Nua a Fhoilsiú

1. Ardaigh an leagan i `package.json`, déan commit agus brúigh go `main` — imlonnaítear GitHub Pages go huathoibríoch.
2. Cuir clib air agus brúigh chun `ExcelChordDiagrams-Setup-win.exe`, `ExcelChordDiagrams-Installer-macos.dmg`, `manifest.xml` agus `SHA256SUMS.txt` a thógáil agus a cheangal le **GitHub Releases**:

```bash
git tag v1.1.0
git push origin v1.1.0
```

---

## Ceadúnas

Cód: [Ceadúnas MIT](../../LICENSE).
Clónna PDF leabaithe (`Liberation Sans`): [SIL Open Font License 1.1](../../assets/fonts/OFL.txt).
