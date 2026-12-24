# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **[English](README.en.md)** | **Igbo** | [Asụsụ 85 niile](../../README.md)

Mgbakwunye Microsoft Excel nke na-atụgharị ndekọ kọọdụ, usoro kọọdụ, na akara ụdị egwu gaa na **eserese kọọdụ etinyere ozugbo n'ime selụ** — nwere **Ụlọ Ọrụ Vekta PDF Ọtụtụ Mpaghara 100%** nwere onwe ya (enweghị rasterization, enweghị njehie JPEG, enweghị sava azụ), **asụsụ ihu njikwa 85**, na **mmelite akpaaka**.

---

## Atụmatụ

- **Etinyere ozugbo n'ime selụ**: eserese na-anọchi ederede n'ime selụ (`LocalImage` / *Tinye n'ime selụ*) nwere usoro nkwado OOXML na-akpaaka.
- **Ụzọ abụọ Ndekọ ⇄ Eserese**: ederede izizi, ụdị kọọdụ ahọpụtara, mkpọchi, ngwa egwu, na ntụnye ụda ka echekwara na `altText` nke onyonyo — laghachi na ederede, gbanwee ọkwa ụda eserese ozugbo, ma ọ bụ gbanwee ụdị kọọdụ mgbe ọ bụla.
- **Ngwa egwu 15 + ntụnye ụda ahaziri**: gịta eriri 6/7/8, guitalele, ukulele, mandolin, banjo eriri 4/5, gịta beesi eriri 4/5, domra, balalaika, na piyano octave 2. Dezie eriri ọ bụla n'otu n'otu ma ọ bụ bulie/wedata ntụnye ụda niile site na ±½ nzọụkwụ.
- **Nkwalite mgbanwe zuru ụwa (algọridim Viterbi)**: na-ahọrọ usoro mkpịsị aka kachasị dị mfe gafee usoro kọọdụ (n'ime otu selụ na n'ofe selụ ndị dị n'akụkụ n'otu ahịrị), gụnyere kọọdụ mmalite.
- **Nootụ beesi siri ike maka kọọdụ slash**: na `C/G`, `D/F#`, `Am/F#`, a na-ekwe nkwa na nootụ beesi bụ ụda kachasị ala na-ada.
- **Nkwughachi, volta, coda, na segno**: akara vekta doro anya (`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.C.`, `Fine`). Ahịrị nwere akara elu na-agbasa na-akpaaka, kọọdụ ndị dị n'akụkụ na-enwetakwa oghere elu na-enweghị agba ka grid kọọdụ niile wee nwee otu nha.
- **Ụlọ Ọrụ Vekta PDF Ọtụtụ Mpaghara 100%**: nlele ozugbo ibe n'ibe, 0% mkpọtụ raster/JPEG, tinye **ọtụtụ mpaghara Excel** n'otu mpempe ọrụ ma ọ bụ mpempe ọrụ dị iche iche, **dokọọ mpaghara n'ụzọ kwekọrọ na ibe ha** ma ọ bụ oke ibe akwụkwọ, ụdị ISO / US / ANSI / ARCH niile, nha ibe dabara na nhọrọ, ụdị ahaziri na nke ejikọtara, oke akụkụ 4, na oke selụ.
- **Asụsụ ihu njikwa 85**: soro **asụsụ Excel**, **asụsụ sistemụ (OS)** na-akpaaka, ma ọ bụ họrọ **n'aka** (nlaghachi akpaaka na Bekee maka asụsụ a na-akwadoghị).
- **Mmelite akpaaka**: na-elele `version.json` n'azụ ma na-etinye mmelite site n'otu pịa (ma ọ bụ jikọọ na ngwa ntinye kachasị ọhụrụ mgbe manifest gbanwere).
- **Nweghachi etinyere n'ime**: akụkọ nzọụkwụ 15 nke na-eweghachi ọdịnaya selụ, ịdị elu ahịrị, na obosara kọlụm.

---

## Ntinye

Budata ngwa ntinye maka sistemụ arụmọrụ gị site na [**GitHub Releases**](https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest).
Enweghị mkpa Node.js, sava mpaghara, ma ọ bụ ikike nchịkwa.

### Windows (Excel Desktọọpụ)

1. Budata **`ExcelChordDiagrams-Setup-win.exe`**.
2. Gbaa ngwa ntinye ahụ (ọ bụrụ na Windows SmartScreen dọọ aka ná ntị maka faịlụ a na-edeghị aha: *Ozi ndị ọzọ → Gbaa na-agbanyeghị*).
3. Malitegharịa Microsoft Excel.
4. Pịa **Chord Diagrams** na taabụ **Home** (ma ọ bụ *Insert → Add-ins → Developer Add-ins*).

**Iwepụ**: *Windows Settings → Apps → Excel Chord Diagrams (Excel Add-in) → Uninstall*.

### macOS (Excel Desktọọpụ)

1. Budata **`ExcelChordDiagrams-Installer-macos.dmg`**.
2. Mepee `.dmg`, pịa aka nri na **`Install Excel Chord Diagrams.app`** → **Open**.
3. Malitegharịa Microsoft Excel.
4. Mepee **Insert → Add-ins → My Add-ins** (ma ọ bụ **Home → Chord Diagrams**).

**Iwepụ**: mepee `.dmg` ma gbaa **`Uninstall Excel Chord Diagrams.app`** (ma ọ bụ wepụ `~/Library/Containers/com.microsoft.Excel/Data/Documents/wef/excel-chord-diagrams.xml`) wee malitegharịa Excel.

### Excel maka Weebụ / Linux

1. Budata **`manifest.xml`** site na ntọhapụ kachasị ọhụrụ (ma ọ bụ ozugbo site na `https://mykola-lyutenko.github.io/excel-chord-diagrams/manifest.xml`).
2. Mepee akwụkwọ ọrụ na Excel na weebụ.
3. Gaa na **Home → Add-ins → More Add-ins → My Add-ins → Upload My Add-in** wee họrọ `manifest.xml`.

---

## Mmalite Ngwa Ngwa

1. Pịnye kọọdụ ma ọ bụ usoro kọọdụ n'ime selụ Excel (otu kọọdụ ma ọ bụ ọtụtụ baa n'otu selụ).
2. Mepee ogwe ọrụ **Chord Diagrams** wee họrọ ngwa egwu na ntụnye ụda gị.
3. Họrọ selụ ma ọ bụ chaatị niile (isiokwu nkịtị dịka `INTRO` ma ọ bụ `VERSE` na-eleghara anya na-akpaaka) wee pịa **Tụgharịa nhọrọ gaa na eserese**.
4. Pịa selụ kọọdụ ọ bụla iji gbanwee ụdị kọọdụ na **Onye nyocha selụ**, gbanwee ọkwa ụda nhọrọ (`-2`, `-1`, `+1`, `+2`), ma ọ bụ mepee **Ụlọ Ọrụ Vekta PDF**.

---

## Usoro Ndekọ Egwu

### Kọọdụ na Usoro Kọọdụ

| Usoro | Pụtara |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Otu kọọdụ (Mba ụwa `B`/`Bb` dịka ndabara; Yurop `H`/`B` na Ntọala) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Kọọdụ slash (nootụ beesi kachasị ala kpamkpam) |
| `Am F C G` ma ọ bụ `\| Am \| F \| C \| G \|` | Usoro n'otu selụ (`\|` na-ese ahịrị baa nwere ntụpọ) |

### Nkwughachi, Volta, Coda na Nduzi (Ndekọ Mba Ụwa)

| Usoro | Akara Egosi |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Ahịrị nkwughachi mmalite / njedebe / okpukpu abụọ |
| `:\| x2` / `:\| ×3` / `:\| 4x` | Njedebe nkwughachi nwere ọnụọgụ nkwughachi |
| `[1.]`, `[2.]`, `[1-2.]`, `1. Am7` | Braket volta n'elu kọọdụ |
| `Segno` ma ọ bụ `𝄋` | Akara Segno |
| `Coda` ma ọ bụ `𝄌` ma ọ bụ `⊕` | Akara Coda nwere aha |
| `To Coda` / `al Coda` / `→ Coda` | Nduzi mwụli gaa na Coda |
| `D.S.`, `D.S. al Coda`, `D.S. al Fine` | Laghachi na Segno |
| `D.C.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | Laghachi na mmalite na njedebe |

Akara na-arụ ọrụ ma **n'akụkụ kọọdụ** (`Segno |: Cmaj9 C`, `[1.] Am7`, `G/B :| x2`, `G/B (To Coda)`) ma na **selụ dị iche** (`Coda`, `D.S. al Coda`, `|:`).

### Ihe Atụ Mpempe Egwu na Excel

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

## Ngwa Egwu A Na-akwado

| Ụdị | Ngwa Egwu |
| --- | --- |
| **Gịta** | Gịta Eriri 6 (Standard, Eb, D, Drop D, Double Drop D, Drop C, DADGAD, Open G/D/E), Eriri 7 Klasik (Open G), Eriri 7 Eletrik, Gịta Eriri 8, Guitalele |
| **Ọdịnala / Obere** | Ukulele (High-G, Low-G, D-tuning, Baritone), Mandolin / Domra Eriri 4, Tenor Banjo Eriri 4 / Bouzouki, Banjo Eriri 5, Domra Eriri 3, Balalaika Eriri 3 |
| **Beesi** | Beesi Eriri 4, Beesi Eriri 5 |
| **Kiibọọdụ** | Piyano / Synth (kiibọọdụ octave 2 nwere mgbanwe ọnọdụ na nduzi olu) |

Tụnye ụda eriri n'otu n'otu ma ọ bụ gbanwee ntụnye ụda niile site na ±½ nzọụkwụ ozugbo n'ogwe ọrụ.

---

## Ụlọ Ọrụ Vekta PDF (Ọtụtụ Mpaghara)

Mbupụ PDF etinyere na Excel na *Microsoft Print to PDF* na-apịkọta onyonyo selụ ọzọ ka ọ bụrụ JPEG na-efunahụ ogo, na-eme ka akara njehie pụta gburugburu ahịrị.
**Ụlọ Ọrụ Vekta PDF** na-emepụta **PDF vekta 100%** ozugbo site na ihe SVG na mkpụrụedemede TrueType etinyere (enweghị onyonyo raster, enweghị JPEG):

- **Ọtụtụ mpaghara n'otu mpempe ọrụ ma ọ bụ ọtụtụ mpempe ọrụ**:
  - **+ Tinye Nhọrọ** na **+ Tinye Mpempe Ọrụ** na-ewepụta mpaghara ọzọ ozugbo site na Excel banye n'ibe dị ugbu a ma ọ bụ ibe PDF ọhụrụ.
  - Mpaghara ọ bụla nwere ndokọ, skeelụ, oke, agba, na ibe ebumnuche nwere onwe ya.
- **Ndokọ n'etiti mpaghara**:
  - Mgbe mpaghara 2+ nọ n'otu ibe, jikọọ mpaghara ọ bụla n'ụzọ kwekọrọ na nke ọzọ: **n'okpuru**, **n'elu**, **n'aka nri**, **n'aka ekpe**, ma ọ bụ **ndakọta / ndokọ ahịrị**.
  - Ndokọ ahịrị gafere: **mmalite**, **etiti**, **njedebe**, ma ọ bụ **kwekọọ na nha mpaghara ntọala**.
  - Oghere a pụrụ ịhazigharị, mgbanwe `X / Y` dị nro, na omume ngwa ngwa: **Kwụkọta n'ahịrị kwụ ọtọ**, **N'akụkụ ibe ha**, **Kesaa kwụ ọtọ / dina ala**
- **Ụdị akwụkwọ**:
  - **Dabaa na nhọrọ** (na-ekpuchi mpaghara niile dị n'ibe + oke ibe na-akpaaka)
  - **Ụkpụrụ ISO niile**: `A0–A10`, `B0–B10`, `C0–C10`, `RA0–RA4`, `SRA0–SRA4`
  - **Ụkpụrụ US**: `US Letter`, `Legal`, `Tabloid/Ledger`, `Half Letter`, `Junior Legal`, `Executive`, `Government Letter`, `Folio`, `ANSI A–E`, `ARCH A–E / E1`
  - **Ụdị ahaziri na nke ejikọtara**: `mm / cm / in / pt`, mpempe akwụkwọ ejikọtara (`A4×3`), mpempe akwụkwọ jikọtara (`A4 + A5`), ahịrị agwakọtara, na mgbanwe ibe nke ọ bụla
- **Oke ibe, oke selụ na ndokọ**: oke akụkụ 4, ndokọ mpempe `3×3` kwa ngọngọ, oke (enweghị / ahịrị grid dị nro / oke Excel / abụọ).

---

## Asụsụ Ihu Njikwa na Mmelite Akpaaka

- **Isi iyi asụsụ** (*Ntọala → Asụsụ ihu njikwa*):
  - **Soro asụsụ Excel** (ndabara), **Soro asụsụ sistemụ (OS)**, ma ọ bụ **N'aka** (asụsụ 85).
  - Asụsụ Excel/OS a na-akwadoghị na-alaghachi na **Bekee** na-akpaaka.
  - Mgbe achọpụtara Russian dịka asụsụ Excel/OS, ozi na-enye **Ukrainian**, **Bekee**, ma ọ bụ **asụsụ obodo onye ọrụ** (mgbe a na-akwado ya).
- **Mmelite akpaaka** (*Ntọala → Mmelite akpaaka*):
  - Na-elele `version.json` na-akpaaka mgbe a na-amalite.
  - Na-etinye mmelite weebụ n'enweghị nsogbu (ma ọ bụ site na **Melite ugbu a**); na-ejikọta ozugbo na ngwa ntinye kachasị ọhụrụ mgbe manifest melitere.

---

## Mmepe Mpaghara na Ntọhapụ

Chọrọ **Node.js 20+**.

```bash
npm install
npm test              # Gbaa ule Vitest niile
npm run dev           # Sava mmepe HTTPS mpaghara na https://localhost:3443
npm run build:pages   # Wuo ngwugwu GitHub Pages kwụ otu ebe + manifest.xml + version.json
```

### Ibipụta Ntọhapụ Ọhụrụ

1. Bulie ụdị na `package.json`, mee commit, wee kwapụ gaa na `main` — GitHub Pages na-etinye ya na-akpaaka.
2. Tinye mkpado (tag) wee kwapụ iji wuo ma tinye `ExcelChordDiagrams-Setup-win.exe`, `ExcelChordDiagrams-Installer-macos.dmg`, `manifest.xml`, na `SHA256SUMS.txt` na **GitHub Releases**:

```bash
git tag v1.1.0
git push origin v1.1.0
```

---

## Ikikere

Koodu: [Ikikere MIT](../../LICENSE).
Mkpụrụedemede PDF etinyere (`Liberation Sans`): [SIL Open Font License 1.1](../../assets/fonts/OFL.txt).
