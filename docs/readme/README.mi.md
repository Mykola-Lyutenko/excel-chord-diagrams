# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **[English](README.en.md)** | **Te Reo Māori** | [Ngā reo 85 katoa](../../README.md)

He Tāpiringa Microsoft Excel e huri ana i ngā tuhinga kōta, ngā raupapa kōta, me ngā tohu hanga puoro hei **hoahoa kōta kua tāmaua tika ki roto i ngā pūtau** — me tētahi **Taiwhanga PDF Āhukahuka 100% Awhe Maha** motuhake (kore pikitia pīkera, kore paru JPEG, kāore he tūmau e hiahiatia ana), tētahi **ripa Ororongo** hanga-roto mō te purei tūturu me te kaweake ki **WAV / MP3 / MIDI**, **e 85 ngā reo atanga**, me te **whakahōu aunoa**.

---

## Ngā Āhuatanga

- **Tāmau tika ki roto i ngā pūtau**: ka whakakapi ngā hoahoa i te kupu kei roto i ngā pūtau (`LocalImage` / *Place in Cell*) me te whakawhiti aunoa ki OOXML.
- **Ara-rua Tuhinga ⇄ Hoahoa**: ka tiakina te kupu taketake, ngā āhua kōta kua tīpakohia, ngā maukati, te taputapu puoro, me te whakatau oro ki roto i te `altText` o te atahanga — whakahokia hei kupu, whakawhitia te tōna o ngā hoahoa, huri rānei i ngā āhua kōta i ngā wā katoa.
- **15 ngā taputapu puoro + ngā whakatau oro ritenga**: ngā kitā 6/7/8-aho, guitalele, ukulele, mantorino, pānio 4/5-aho, kitā pēhi 4/5-aho, domra, balalaika, me te piana 2-oketawe. Whakatika takitahitia ia aho, nekehia rānei te whakatau oro katoa mā te ±½ hīkoi.
- **Whakapaipai whakawhiti ā-ao (hātepe Viterbi)**: ka kōwhiri i te raupapa maihao ngāwari rawa atu puta noa i te awhe katoa kua tīpakohia i runga i te raupapa pānui o te reo atanga e hohe ana (LTR / RTL), tae atu ki te kōta tuatahi.
- **Koromatua (`0`) kei te aho 6**: he tīpakonga (kua whakakā aunoa) te kapo koromatua i runga i te kakī mō te aho 6 kia ngāwari ake ngā āhua kōta kitā 6-aho (hei tauira `D/F#`: `6→0`, `5–4` tuwhera, `3→1`, `2→3`, `1→2`).
- **Oro pēhi tūturu mō ngā kōta rītaha**: i roto i a `C/G`, `D/F#`, `Am/F#`, ka mōhio tonu ko te oro pēhi te oro pāpaku rawa atu e tangi ana.
- **Ngā tukurua, volta, coda, me te segno**: he tohu āhukahuka koi (`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.S. con rep.`, `D.C.`, `D.C. con rep.`, `Fine`). Ka whakaroa aunoa ngā rārangi he tohu kei runga, ā, ka whiwhi āputa pūataata kei runga ngā kōta tūtata kia ōrite tonu te rahi o ngā mātiti kōta katoa.
- **Te purei ororongo me te kaweake (ripa Ororongo)**: ka purei i ngā pūtau Excel kua tīpakohia (`1 pūtau = 1 pae`) e whai ana i ngā tukurua me ngā peke katoa, me ngā pēke tauira taiwhanga `48 kHz` hanga-roto e 10, ngā kāhua whakatangi taputapu whai-aho (*rākau*, *tīpako maihao*, *whiu kotahi*, *arpeggio*), ngā kāhua piana (*kōta*, *arpeggio*, *kōta whati* kotahi, tukurua rānei), ngā tohu wā me ngā roanga kōta ka taea te whirihora, e 3 ngā aratau auau tauira, me te kaweake tuimotu ki **WAV (`16-bit`/`24-bit`)**, **MP3**, me **MIDI**.
- **Taiwhanga PDF Āhukahuka 100% Awhe Maha**: arokite mataora whārangi-ā-whārangi, 0% paru pīkera/JPEG, tāpirihia **ngā awhe Excel maha** ki te rau kotahi, ki ngā rau rerekē rānei, **tīaroarohia ngā awhe e pā ana ki a rātou anō** ki ngā tawāhi whārangi rānei, ngā hōputu ISO / US / ANSI / ARCH katoa, te rahi rau whakauru-ki-tīpakonga, ngā hōputu ritenga me te whakakotahi, ngā tawāhi taha-4, me ngā taitapa pūtau.
- **85 ngā reo atanga**: whai aunoa i te **reo o Excel**, te **reo o te pūnaha (OS)**, kōwhiria rānei **ā-ringa** (ka hoki aunoa ki te reo Ingarihi mō ngā reo kāore i te tautokona).
- **Whakahōu aunoa**: ka tirotiro i a `version.json` i te papamuri, ā, ka hoatu ngā whakahōu mā te pāwhiri kotahi (ka hono rānei ki te kaitāuta hou rawa ina panoni te manifest).
- **Wete (Undo) hanga-roto**: hītori 15-hīkoi hei whakaora i ngā ihirangi pūtau, ngā teitei rārangi, me ngā whānui tīwae.

---

## Tāutanga

Tikiakehia te kaitāuta mō tō pūnaha mai i [**GitHub Releases**](https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest).
Kāore he Node.js, tūmau paetata, mana kaiwhakahaere rānei e hiahiatia ana.

### Windows (Excel Papamahi)

1. Tikiakehia a **`ExcelChordDiagrams-Setup-win.exe`**.
2. Whakahaeretia te kaitāuta (mēnā ka whakatūpato a Windows SmartScreen mō tētahi kōnae kāore i hainatia: *More info → Run anyway*).
3. Tīmata anō i a Microsoft Excel.
4. Pāwhiritia a **Chord Diagrams** i te ripa **Home** (i *Insert → Add-ins → Developer Add-ins* rānei).

**Tangohia**: *Windows Settings → Apps → Excel Chord Diagrams (Excel Add-in) → Uninstall*.

### macOS (Excel Papamahi)

1. Tikiakehia a **`ExcelChordDiagrams-Installer-macos.dmg`**.
2. Whakatuwherahia te `.dmg`, pāwhiri-matau ki runga i a **`Install Excel Chord Diagrams.app`** → **Open**.
3. Tīmata anō i a Microsoft Excel.
4. Whakatuwherahia **Insert → Add-ins → My Add-ins** (**Home → Chord Diagrams** rānei).

**Tangohia**: whakatuwherahia te `.dmg` ka whakahaere i a **`Uninstall Excel Chord Diagrams.app`** (tangohia rānei a `~/Library/Containers/com.microsoft.Excel/Data/Documents/wef/excel-chord-diagrams.xml`) ka tīmata anō i a Excel.

### Excel mō te Paetukutuku / Linux

1. Tikiakehia a **`manifest.xml`** mai i te tukunga hou rawa (tika rānei mai i `https://mykola-lyutenko.github.io/excel-chord-diagrams/manifest.xml`).
2. Whakatuwherahia tētahi pukamahi i Excel i te paetukutuku.
3. Haere ki **Home → Add-ins → More Add-ins → My Add-ins → Upload My Add-in** ka tīpako i a `manifest.xml`.

---

## Tīmatanga Tere

1. Patohia ngā kōta, ngā raupapa kōta rānei ki roto i ngā pūtau Excel (kotahi kōta, maha rānei ngā pae i ia pūtau).
2. Whakatuwherahia te pihanga mahi **Chord Diagrams** ka kōwhiri i tō taputapu puoro me te whakatau oro.
3. Tīpakohia ngā pūtau, te tūtohi katoa rānei (ka waihotia aunoa ngā upoko māori pērā i a `INTRO` me `VERSE`) ka pāwhiri i **Hurihia te tīpakonga hei hoahoa**.
4. Pāwhiritia tētahi pūtau kōta hei huri i ngā āhua kōta i te **Kaitirotiro Pūtau**, whakawhiti tōna i te tīpakonga (`-2`, `-1`, `+1`, `+2`), whakatuwhera rānei i te **Taiwhanga PDF Āhukahuka**.
5. Whakawhiti ki te ripa **Ororongo** (Audio) hei whakarongo ki te awhe kua tīpakohia, hei kōwhiri i te rākau, te tīpako maihao, te whakatangi piana rānei, hei whakatika i te tohu wā me ngā roanga kōta mō ia pūtau, ā, hei kaweake ki **WAV**, **MP3**, ki **MIDI** rānei.

---

## Wetereo Tuhinga

### Ngā Kōta me ngā Raupapa

| Wetereo | Tikanga |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Kōta kotahi (Ao Whānui `B`/`Bb` te taunoa; Ūropi `H`/`B` i ngā Tautuhinga) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Kōta rītaha (ko te oro pēhi te mea pāpaku rawa atu) |
| `Am F C G` rānei `\| Am \| F \| C \| G \|` | Raupapa i te pūtau kotahi (`\|` ka tuhi i te rārangi pae hīkokikoki) |
| `N.C.` / `%` (rānei `𝄎`) | Okiokinga kore-kōta / tukurua i te pae o mua i te ripa Ororongo |

### Ngā Tukurua, Volta, Coda me te Whakatere (Tuhinga Ao Whānui)

| Wetereo | Tohu Kua Whakaaturia |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Rārangi tukurua tīmatanga / mutunga / takirua |
| `:\| x2` / `:\| ×3` / `:\| 4x` | Mutunga tukurua me te tatauranga tukurua |
| `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `1. Am7` | Taiapa volta kei runga i te kōta (tae atu ki ngā volta mutunga-maha me ngā volta kōhanga) |
| `Segno` rānei `𝄋` | Tohu Segno |
| `Coda` rānei `𝄌` rānei `⊕` | Tohu Coda me te tapanga |
| `To Coda` / `al Coda` / `→ Coda` | Tohu peke ki te Coda |
| `D.S.`, `D.S. con rep.`, `D.S. al Coda`, `D.S. al Fine` | Hoki ki te Segno (`con rep.` ka purei anō i ngā tukurua o roto ina hoki mai) |
| `D.C.`, `D.C. con rep.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | Hoki ki te tīmatanga (`con rep.` me ngā tukurua) me te mutunga |

Ka mahi ngā tohu **i te taha o ngā kōta** (`Segno |: Cmaj9 C`, `[1.] Am7`, `G/B :| x2`, `G/B (To Coda)`) me roto i ngā **pūtau tū-kotahi** (`Coda`, `D.S. al Coda`, `|:`).

### Tauira Rau Waiata i Excel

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

## Ngā Taputapu Puoro e Tautokona ana

| Kāwai | Ngā Taputapu Puoro |
| --- | --- |
| **Ngā Kitā** | Kitā 6-Aho (Standard, Eb, D, Drop D, Double Drop D, Drop C, DADGAD, Open G/D/E), Kitā Matarohia 7-Aho (Open G), Kitā Hiko 7-Aho, Kitā 8-Aho, Guitalele |
| **Iwi / Ririki** | Ukulele (High-G, Low-G, D-tuning, Baritone), Mantorino / Domra 4-Aho, Pānio Tenor 4-Aho / Bouzouki, Pānio 5-Aho, Domra 3-Aho, Balalaika 3-Aho |
| **Pēhi** | Kitā Pēhi 4-Aho, Kitā Pēhi 5-Aho |
| **Ngā Papapātuhi** | Piana / Synth (papapātuhi 2-oketawe mānu kua punga ki `C/F`, ngā āhua kōta ringa-1 tae atu ki te 5 oro i roto i te tuaiwa, ngā hurihanga rītaha tūturu, me te arataki reo) |

Whakatauria takitahitia ngā aho, whakawhitia rānei te whakatau oro katoa mā te ±½ hīkoi i roto tonu i te pihanga mahi.

---

## Taiwhanga PDF Āhukahuka (Awhe Maha)

Ka kōpeke anō te kaweake PDF hanga-roto o Excel me *Microsoft Print to PDF* i ngā atahanga pūtau ki te JPEG ngaro kounga, ka puta ai ngā paru i te taha o ngā rārangi.
Ka waihanga a **Taiwhanga PDF Āhukahuka** i ngā **PDF āhukahuka 100%** tika mai i ngā huānga SVG me ngā momotuhi TrueType kua tāmaua (kore atahanga pīkera, kore JPEG):

- **Ngā awhe maha ki te rau kotahi, ki ētahi rau rānei**:
  - Ka hopu a **+ Tāpiri Tīpakonga** me **+ Tāpiri Rau** i ngā awhe tāpiri tika mai i Excel ki te whārangi PDF o nāianei, ki tētahi whārangi hou rānei.
  - He tīaroaro, āwhata, taitapa, tāhuhu, me te whārangi ūnga motuhake tō ia awhe.
- **Tīaroaro whanaunga i waenga i ngā awhe**:
  - Ina tohatoha ngā awhe 2+ i te whārangi kotahi, pungahia tētahi awhe e pā ana ki tētahi atu: **kei raro**, **kei runga**, **kei te taha matau**, **kei te taha mauī**, **inaki / tīaroaro tuaka** rānei.
  - Tīaroaro tuaka whakawhiti: **tīmatanga**, **waenganui**, **mutunga**, **whakaōrite ki te rahi punga** rānei.
  - Āputa whiriwhiri, neke koi `X / Y`, me ngā mahi tere: **Tāpae poutū**, **Taha ki te taha**, **Toha poutū / whakapae**.
- **Ngā hōputu pepa**:
  - **Whakauru ki te tīpakonga** (ka tākai aunoa i ngā awhe katoa i te whārangi + ngā tawāhi)
  - **Ngā paerewa ISO katoa**: `A0–A10`, `B0–B10`, `C0–C10`, `RA0–RA4`, `SRA0–SRA4`
  - **Ngā paerewa US**: `US Letter`, `Legal`, `Tabloid/Ledger`, `Half Letter`, `Junior Legal`, `Executive`, `Government Letter`, `Folio`, `ANSI A–E`, `ARCH A–E / E1`
  - **Ngā hōputu ritenga me te whakakotahi**: `mm / cm / in / pt`, ngā rau maha (`A4×3`), ngā rau hono (`A4 + A5`), ngā tuaka hanumi, me ngā huri o ia whārangi
- **Ngā tawāhi, taitapa me te tīaroaro**: tawāhi taha-4, tīaroaro rau `3×3` mō ia paraka, taitapa (kore / rārangi mātiti māhaki / taitapa Excel / e rua tahi).

---

## Te Purei Ororongo me te Kaweake (Ripa Ororongo)

Ka purei te ripa **Ororongo** (Audio) motuhake i ngā pūtau Excel kua tīpakohia (ngā hoahoa kua hurihia mā te whakamahi i ngā āhua kōta me te whakatau oro pū kua tiakina, me te tuhinga kōta māori hoki), ā, ka kaweake i ngā kōnae ororongo i te aratau tuimotu katoa kāore he tūmau:

- **1 pūtau = 1 pae, kāhua ā-pūtau me te whakatuwhera i te hanganga puoro**:
  - Ka mahi a **Tere me te Tohu Wā** me te **Kāhua Whakatangi** pēnei i te hōputu pūtau o Excel: ka pā ki te tīpakonga katoa, ki te pūtau kotahi, ki tētahi wāhanga rānei o ngā pae (i Excel, i te rārangi wā rānei mā te pāwhiri, `Shift`, `Ctrl`, mā te pāwhiri rānei i te pane wāhanga), ā, ka pupuri tonu ia pūtau i tōna ake BPM, tohu wā, wehenga roanga kōta (`3 + 1`, me ērā atu), me te kāhua whakatangi.
  - Ka whakatuwhera aunoa i ngā tukurua (`|: ... :|`, `xN`), ngā volta mutunga-maha me ngā volta kōhanga (`[1-2.]`, `[1.]`, `[2.] :|`, `[3.]`), `Segno`, `Coda`, `To Coda`, `D.S.` / `D.S. con rep.`, `D.C.` / `D.C. con rep.`, `Fine`, ngā okiokinga (`N.C.`), me ngā tukurua pae simile (`%`).
  - Ka tautoko i ngā tohu wā ka taea te whirihora (`4/4`, `3/4`, `2/4`, `6/8`, `12/8`, `5/4`, `7/8`, ritenga), te tere (`BPM`), te pūtohu wā, me te miramira mataora i te pae o nāianei.
- **Ngā kāhua whakatangi taputapu whai-aho**:
  - **Rākau (Strum)** — ngā tautuhinga hanga-roto me te kaiwhakatika mātiti-hīkoi (`↓`, `↓s`, `↑`, `✕`, `B`, whakakore oro).
  - **Tīpako maihao (Fingerpicking)** — kaiwhakatika mātiti tūranga-aho (`1`, `2`, `3`, `B2`, `B`).
  - **Whiu**, **Arpeggio** rānei — kotahi te whakatangi i te tīmatanga o te kōta, **ka tukurua rānei i runga i tētahi roanga manawataki kua kōwhiria** (`1/1`, `1/2.`, `1/2`, `1/4.`, `1/4`, `1/8.`, `1/8`, `1/8T`, `1/16`), me te ahunga me te wā huri ka taea te whirihora.
- **Ngā kāhua whakatangi piana**:
  - **Kōta paraka**, **Arpeggio**, **Kōta whati** rānei (kaiwhakatika mātiti-reo).
  - Ka purei ia aratau **kotahi te wā i te tīmatanga o ia kōta**, **ka tukurua rānei i runga i tētahi roanga manawataki kua kōwhiria** (ngā roanga katoa, haurua, hauwhā, hauwaru, whai ira, me te toru-ngātahi).
- **Ngā tauira taiwhanga 48 kHz me te auau tauira ka taea te whirihora**:
  - E 10 ngā pēke tauira taiwhanga `48 kHz` hanga-roto (ngā kitā oro rino me te nylon, kitā hiko, ukulele, kitā pēhi, piana nui, piana hiko, hāpa / kōpeka) + pūhanga ororongo tāpare kore-tōmuri.
  - **E 3 ngā aratau auau tauira mataora**: **Aunoa** (`48 kHz` me te hoki aunoa ki te auau pūnaha o te atekōkiri OS), **Pūnaha**, me **Ā-ringa** (me te hoki haumaru ki te auau pūnaha mēnā ka whakakāhoretia e te atekōkiri ororongo OS te auau i tonoa).
- **Te kaweake kōnae ororongo tuimotu**:
  - Kaweake pāwhiri-kotahi ki **WAV** (`16-bit` / `24-bit PCM` me te auau tauira ka taea te tīpako), **MP3** (`128 / 192 / 256 / 320 kbps`), me **MIDI** (`.mid`).

---

## Reo Atanga me te Whakahōu Aunoa

- **Pūtake reo** (*Tautuhinga → Reo Atanga*):
  - **Whai i te reo o Excel** (taunoa), **Whai i te reo o te pūnaha (OS)**, **Ā-ringa** rānei (85 ngā reo).
  - Ka hoki aunoa ngā reo Excel/OS kāore i te tautokona ki te **reo Ingarihi**.
  - Ina kitea ko te reo Rūhia te reo Excel/OS, ka tuku tono hei kōwhiri i te **reo Ūkareinia**, te **reo Ingarihi**, te **reo rānei o te whenua o te kaiwhakamahi** (ina tautokona).
- **Whakahōu aunoa** (*Tautuhinga → Whakahōu Aunoa*):
  - Ka tirotiro aunoa i a `version.json` i te tīmatanga.
  - Ka hoatu mārie i ngā whakahōu paetukutuku (mā **Whakahōu ināianei** rānei); ka hono tika ki te kaitāuta hou rawa ina whakahōutia te manifest.

---

## Whakawhanake Paetata me ngā Tukunga

Me whiwhi **Node.js 20+**.

```bash
npm install
npm test              # Whakahaere i ngā whakamātautau Vitest katoa
npm run dev           # Tūmau whakawhanake HTTPS paetata kei https://localhost:3443
npm run build:pages   # Hanga i te pūhera GitHub Pages + manifest.xml + version.json
```

### Te Whakaputa i tētahi Tukunga Hou

1. Whakapikihia te putanga i roto i a `package.json`, whakaū, ka pana ki `main` — ka hora aunoa a GitHub Pages.
2. Tūtohua ka pana ki te hanga me te āpiti i a `ExcelChordDiagrams-Setup-win.exe`, `ExcelChordDiagrams-Installer-macos.dmg`, `manifest.xml`, me `SHA256SUMS.txt` ki **GitHub Releases**:

```bash
git tag v1.4.0
git push origin v1.4.0
```

---

## Raihana

Waehere: [MIT License](../../LICENSE).
Ngā momotuhi PDF kua tāmaua (`Liberation Sans`): [SIL Open Font License 1.1](../../assets/fonts/OFL.txt).
Ngā tauira ororongo taiwhanga: CC0 1.0 Public Domain me `jlearman.jRhodes3c` (CC BY 4.0) — tirohia [assets/samples/LICENSES.md](../../assets/samples/LICENSES.md).
