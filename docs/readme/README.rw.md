# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **[English](README.en.md)** | **Kinyarwanda** | [Indimi 85 zose](../../README.md)

Umugereka wa Microsoft Excel uhindura inyandiko z'amakorode, urukurikirane rw'amakorode n'ibimenyetso by'imiterere y'umuziki mo **ibishushanyo by'amakorode bishyirwa mu kazu imbere** — ufite **Studio ya PDF Vekiteri 100% y'ibice byinshi** yigenga (nta guhindura amashusho mo pikeseli, nta makosa ya JPEG, nta seriveri ikenewe), **indimi 85 z'imigaragarire**, n'**ivugurura ryikora**.

---

## Ibiranga umugereka

- **Bishyirwa mu kazu imbere**: ibishushanyo bisimbura umwandiko mu kazu (`LocalImage` / *Place in Cell*) bifite uburyo bwa OOXML bwikora nk'ubufasha.
- **Imikorere y'impande zombi Inyandiko ⇄ Igishushanyo**: umwandiko w'umwimerere, imifatire yahiswemo, ifungwa, igikoresho n'igenamajwi bibikwa muri `altText` y'ishusho — subiza ku mwandiko, hindura ijwi ry'ibishushanyo ako kanya, cyangwa hindura imifatire igihe cyose.
- **Ibikoresho 15 + igenamajwi wihitiyemo**: gitari z'imigozi 6/7/8, guitalele, ukulele, mandolini, banjo y'imigozi 4/5, basi y'imigozi 4/5, domra, balalaika na piyano y'okutave 2. Hindura buri mugozi ku giti cyawo cyangwa wimure igenamajwi ryose ho ±½ igice cy'ijwi.
- **Kunoza ihinduranya ryose (aligoriteme ya Viterbi)**: ihitamo urukurikirane rw'imifatire y'intoki rworoshye kurusha izindi mu rukundo rw'amakorode (mu kazu no mu tuzu duturanye ku murongo), harimo n'akorode ibanza.
- **Inota rya basi ryubahirizwa mu makorode ya slash**: muri `C/G`, `D/F#`, `Am/F#`, inota rya basi riba ryizewe ko ari ryo jwi riri hasi kurusha ayandi yose.
- **Gusubiramo, volta, coda na segno**: ibimenyetso bya vekiteri bisobanutse (`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.C.`, `Fine`). Imirongo ifite ibimenyetso hejuru yiyongera uburebure bwikora kandi amakorode ayegereye agahabwa umwanya ugororotse hejuru kugira ngo ibishushanyo byose bigumane ingano imwe.
- **Studio ya PDF Vekiteri 100% y'ibice byinshi**: igishushanyo mbanziriza cyako kanya urupapuro ku rundi, 0% ikibazo cya pikeseli/JPEG, ongeraho **ibice byinshi bya Excel** ku rupapuro rumwe cyangwa ku mpapuro zitandukanye, **tondekanya ibice bigendeye ku bindi** cyangwa ku nkengero z'urupapuro, ingano zose za ISO / US / ANSI / ARCH, ingano ihuye n'ibyatoranyijwe, ingano wihitiyemo n'izihujwe, inkengero z'impande 4, n'imipaka y'utuzu.
- **Indimi 85 z'imigaragarire**: zikurikiza bwikora **ururimi rwa Excel**, **ururimi rwa sisitemu (OS)**, cyangwa ugahitamo **n'intoki** (isubira ku Cyongereza mu buryo bwikora ku ndimi zitemewe).
- **Ivugurura ryikora**: risuzuma `version.json` inyuma kandi rigashyiraho ivugurura mu gukanda rimwe (cyangwa rigatanga ihuza ry'umwinjiza mushya igihe manifest yahindutse).
- **Gusubira inyuma (Undo) byubatswemo**: amateka y'intambwe 15 asubizaho ibiri mu tuzu, uburebure bw'imirongo n'ubugari bw'inkingi.

---

## Iyinjiza (Installation)

Kurura umwinjiza uhuye na sisitemu yawe kuri [**GitHub Releases**](https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest).
Ntibisaba Node.js, seriveri yo kuri mudasobwa, cyangwa uburenganzira bw'umuyobozi (administrator).

### Windows (Excel yo kuri mudasobwa)

1. Kurura **`ExcelChordDiagrams-Setup-win.exe`**.
2. Koresha umwinjiza (niba Windows SmartScreen iburiye kuri dosiye itasinywe: *More info → Run anyway*).
3. Ongera ufungure Microsoft Excel.
4. Kanda kuri **Chord Diagrams** mu gice cya **Home** (cyangwa *Insert → Add-ins → Developer Add-ins*).

**Gukuramo**: *Windows Settings → Apps → Excel Chord Diagrams (Excel Add-in) → Uninstall*.

### macOS (Excel yo kuri mudasobwa)

1. Kurura **`ExcelChordDiagrams-Installer-macos.dmg`**.
2. Fungura `.dmg`, kanda iburyo kuri **`Install Excel Chord Diagrams.app`** → **Open**.
3. Ongera ufungure Microsoft Excel.
4. Fungura **Insert → Add-ins → My Add-ins** (cyangwa **Home → Chord Diagrams**).

**Gukuramo**: fungura `.dmg` maze ukoreshe **`Uninstall Excel Chord Diagrams.app`** (cyangwa usibe `~/Library/Containers/com.microsoft.Excel/Data/Documents/wef/excel-chord-diagrams.xml`) maze wongere ufungure Excel.

### Excel yo kuri murandasi (Web) / Linux

1. Kurura **`manifest.xml`** muri verisiyo nshya (cyangwa ako kanya kuri `https://mykola-lyutenko.github.io/excel-chord-diagrams/manifest.xml`).
2. Fungura igitabo cy'akazi muri Excel yo kuri murandasi.
3. Jya kuri **Home → Add-ins → More Add-ins → My Add-ins → Upload My Add-in** maze uhitemo `manifest.xml`.

---

## Gutangira vuba

1. Andika amakorode cyangwa urukurikirane rw'amakorode mu tuzu twa Excel (akorode imwe cyangwa inyuguti z'imiziki nyinshi mu kazu kamwe).
2. Fungura urubuga rwa **Chord Diagrams** maze uhitemo igikoresho n'igenamajwi.
3. Hitamo utuzu cyangwa impapuro zose (imitwe isanzwe nka `INTRO` cyangwa `VERSE` yirengagizwa bwikora) maze ukande **Hindura ibyatoranyijwe mo ibishushanyo**.
4. Kanda ku kazu kose karimo akorode kugira ngo uhindure imifatire mu **Mugenzuzi w'akazu**, uhindure ijwi ry'ibyatoranyijwe (`-2`, `-1`, `+1`, `+2`), cyangwa ufungure **Studio ya PDF Vekiteri**.

---

## Amategeko y'inyandiko

### Amakorode n'urukurikirane

| Inyandiko | Igisobanuro |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Akorode imwe (Mpuzamahanga `B`/`Bb` ku buryo busanzwe; Uburayi `H`/`B` mu Igenamiterere) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Akorode ya slash (inota rya basi riba hasi kurusha ayandi yose) |
| `Am F C G` cyangwa `\| Am \| F \| C \| G \|` | Urukurikirane mu kazu kamwe (`\|` ishushanya umurongo ucikagurika w'igice) |

### Gusubiramo, Volta, Coda n'Icyerekezo (Inyandiko Mpuzamahanga)

| Inyandiko | Ikimenyetso kigaragara |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Umurongo wo gutangira / kurangiza / gusubiramo kabiri |
| `:\| x2` / `:\| ×3` / `:\| 4x` | Iherezo ryo gusubiramo rifite umubare w'inshuro |
| `[1.]`, `[2.]`, `[1-2.]`, `1. Am7` | Agasanduku ka volta hejuru y'akorode |
| `Segno` cyangwa `𝄋` | Ikimenyetso cya Segno |
| `Coda` cyangwa `𝄌` cyangwa `⊕` | Ikimenyetso cya Coda gifite izina |
| `To Coda` / `al Coda` / `→ Coda` | Ikimenyetso cyo gusimbukira kuri Coda |
| `D.S.`, `D.S. al Coda`, `D.S. al Fine` | Gusubira kuri Segno |
| `D.C.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | Gusubira ku ntangiriro n'iherezo |

Ibimenyetso bikora **hamwe n'amakorode** (`Segno |: Cmaj9 C`, `[1.] Am7`, `G/B :| x2`, `G/B (To Coda)`) ndetse no mu **tuzu twonyine** (`Coda`, `D.S. al Coda`, `|:`).

### Urugero rw'urupapuro rw'indirimbo muri Excel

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

## Ibikoresho byemewe

| Icyiciro | Ibikoresho |
| --- | --- |
| **Gitari** | Gitari y'imigozi 6 (Standard, Eb, D, Drop D, Double Drop D, Drop C, DADGAD, Open G/D/E), Gitari gakondo y'imigozi 7 (Open G), Gitari y'amashanyarazi y'imigozi 7, Gitari y'imigozi 8, Guitalele |
| **Gakondo / Bito** | Ukulele (High-G, Low-G, D-tuning, Baritone), Mandolini / Domra y'imigozi 4, Banjo Tenor y'imigozi 4 / Bouzouki, Banjo y'imigozi 5, Domra y'imigozi 3, Balalaika y'imigozi 3 |
| **Basi** | Basi y'imigozi 4, Basi y'imigozi 5 |
| **Ibyuma bya piyano** | Piyano / Synth (urubuga rw'okutave 2 rufite ihinduranya n'ihuzamajwi) |

Tondekanya imigozi imwe imwe cyangwa uhindure igenamajwi ryose ho ±½ igice cy'ijwi ako kanya mu rubuga rw'akazi.

---

## Studio ya PDF Vekiteri (Ibice byinshi)

Gusohora PDF bisanzwe bya Excel na *Microsoft Print to PDF* byongera bigakandagira amashusho y'utuzu muri JPEG itakaza ireme, bigatera imyanda igaragara hafi y'imirongo.
**Studio ya PDF Vekiteri** ikora **PDF vekiteri 100%** ako kanya ikuye ku bishushanyo bya SVG n'imyandikire ya TrueType yinjijwemo (nta mashusho ya pikeseli, nta JPEG):

- **Ibice byinshi ku rupapuro rumwe cyangwa byinshi**:
  - **+ Ongeraho ibyatoranyijwe** na **+ Ongeraho urupapuro** bifata ibindi bice ako kanya muri Excel bikabishyira ku rupapuro rwa PDF ruriho cyangwa rushya.
  - Buri gice kigira itondekanya, igipimo, imipaka, insanganyamatsiko n'urupapuro bigenewe.
- **Itondekanya ry'ibice bigendeye ku bindi**:
  - Iyo ibice 2 cyangwa birenga bisangiye urupapuro, shinga igice kimwe ukurikije ikindi: **munsi**, **hejuru**, **iburyo**, **ibumoso**, cyangwa **guhurirana / itondekanya ku murongo**.
  - Itondekanya ku murongo utambitse: **intangiriro**, **hagati**, **iherezo**, cyangwa **huza ingano n'igice fatizo**.
  - Intera ihindurwa, iyimuka ry'ubuhanga `X / Y`, n'ibikorwa byihuse: **Gerekeranya uhagaritse**, **Begeranye utambitse**, **Kwirakwiza uhagaritse / utambitse**.
- **Ingano z'impapuro**:
  - **Huza n'ibyatoranyijwe** (ikubiyemo bwikora ibice byose biri ku rupapuro + inkengero)
  - **Ibipimo byose bya ISO**: `A0–A10`, `B0–B10`, `C0–C10`, `RA0–RA4`, `SRA0–SRA4`
  - **Ibipimo bya US**: `US Letter`, `Legal`, `Tabloid/Ledger`, `Half Letter`, `Junior Legal`, `Executive`, `Government Letter`, `Folio`, `ANSI A–E`, `ARCH A–E / E1`
  - **Ingano wihitiyemo n'izihujwe**: `mm / cm / in / pt`, impapuro nyinshi (`A4×3`), impapuro zihujwe (`A4 + A5`), imirongo ivangavanze, n'ihindura rya buri rupapuro
- **Inkengero, imipaka n'itondekanya**: inkengero z'impande 4, itondekanya `3×3` ku rupapuro kuri buri gice, imipaka (nta mipaka / imirongo yoroshye / imipaka ya Excel / byombi).

---

## Ururimi rw'imigaragarire n'Ivugurura ryikora

- **Inkomoko y'ururimi** (*Igenamiterere → Ururimi rw'imigaragarire*):
  - **Kurikiza ururimi rwa Excel** (ku buryo busanzwe), **Kurikiza ururimi rwa sisitemu (OS)**, cyangwa **Intoki** (indimi 85).
  - Indimi za Excel/OS zitemewe zisubira bwikora ku **Cyongereza**.
  - Iyo Ikirusiya gitahuwe nk'ururimi rwa Excel/OS, ubutumwa butanga amahitamo y'**Ikiyukireniya**, **Icyongereza**, cyangwa **ururimi rw'igihugu cy'ukoresha** (iyo rwemewe).
- **Ivugurura ryikora** (*Igenamiterere → Ivugurura ryikora*):
  - Risuzuma `version.json` bwikora mu gutangira.
  - Rishyiraho ivugurura ryo kuri murandasi nta nkomyi (cyangwa ukanda **Vugurura ubu**); ritanga ihuza ry'umwinjiza mushya igihe manifest ivuguruwe.

---

## Iterambere ryo kuri mudasobwa n'Imisohorere

Bisaba **Node.js 20+**.

```bash
npm install
npm test              # Kora ibizamini byose bya Vitest
npm run dev           # Seriveri y'iterambere ya HTTPS kuri https://localhost:3443
npm run build:pages   # Kora paki ya GitHub Pages + manifest.xml + version.json
```

### Gusohora verisiyo nshya

1. Ongera umubare wa verisiyo muri `package.json`, ukore commit maze wohereze kuri `main` — GitHub Pages ikora ishyiraho ryikora.
2. Shyiraho tag maze wohereze kugira ngo bikore kandi bijyane `ExcelChordDiagrams-Setup-win.exe`, `ExcelChordDiagrams-Installer-macos.dmg`, `manifest.xml`, na `SHA256SUMS.txt` kuri **GitHub Releases**:

```bash
git tag v1.1.0
git push origin v1.1.0
```

---

## Uruhushya (License)

Kode: [MIT License](../../LICENSE).
Imyandikire ya PDF yinjijwemo (`Liberation Sans`): [SIL Open Font License 1.1](../../assets/fonts/OFL.txt).
