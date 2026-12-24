# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **[English](README.en.md)** | **isiXhosa** | [Zonke iilwimi ezingama-85](../../README.md)

Isongezelelo se-Microsoft Excel esiguqula ukubhalwa kweekhodi, ulandelelwano lweekhodi, neempawu zefom yomculo zibe **yimizobo yeekhodi efakwe ngqo ngaphakathi kwiiseli** — esine-**Situdiyo se-PDF yeVektha eyi-100% yemimandla emininzi** esizimeleyo (akukho rasitha, akukho ziphene ze-JPEG, akukho seva yangasemva), **iilwimi zojongano ezingama-85**, kunye **nohlaziyo oluzenzekelayo**.

---

## Iimpawu

- **Ifakwe ngqo ngaphakathi kwiiseli**: imizobo ithatha indawo yombhalo ngaphakathi kwiiseli (`LocalImage` / *Beka Kwiseli*) ngokutshintshela ngokuzenzekelayo kwi-OOXML xa kuyimfuneko.
- **Iindlela ezimbini Ukubhalwa ⇄ Umzobo**: umbhalo wokuqala, ukubanjwa kweekhodi okukhethiweyo, izitshixo, isixhobo somculo, nokutshuna kugcinwa kwi-`altText` yomfanekiso — buyisela kumbhalo, tshintsha ipitshi yemizobo ngqo, okanye tshintsha ukubanjwa kwekhodi nanini na.
- **Izixhobo zomculo ezili-15 + ukutshuna ngokwezifiso**: iikatala ezineentambo ezi-6/7/8, i-guitalele, i-ukulele, imandolini, i-banjo yeentambo ezi-4/5, ibhesi yeentambo ezi-4/5, i-domra, i-balalaika, nepiyano yee-octave ezi-2. Hlela nayiphi na intambo ngokwayo okanye gudlula utshuno lonke nge-±½ inyathelo.
- **Ulungelelwaniso lotshintsho olubanzi (i-algorithm ye-Viterbi)**: ikhetha ulandelelwano olugudileyo lweminwe kulo lonke ulandelelwano lweekhodi (ngaphakathi kwiseli nakwiiseli eziselumelwaneni kumqolo), kuquka nekhodi yokuqala.
- **Inowuthi yebhesi engqongqo kwiikhodi ezesileshi**: kwi-`C/G`, `D/F#`, `Am/F#`, inowuthi yebhesi iqinisekisiwe ukuba yeyona pitshi isezantsi evakalayo.
- **Iimpawu zokuphinda, ii-volta, ii-coda, ne-segno**: iimpawu zevektha ezicacileyo (`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.C.`, `Fine`). Imiqolo eneempawu zangaphezulu ikhula ngokuzenzekelayo kwaye iikhodi eziselumelwaneni zifumana isithuba esibonisa ngaphaya phezulu ukuze zonke iigridi zeekhodi zigcine ubungakanani obufanayo.
- **Isitudiyo se-PDF yeVektha eyi-100% yemimandla emininzi**: imboniso ephilayo iphepha ngephepha, 0% yengxolo yerasitha/ye-JPEG, yongeza **imimandla emininzi ye-Excel** kwishithi efanayo okanye kumashithi ahlukeneyo, **lungelelanisa imimandla ngokunxulumene neminye** okanye imida yephepha, zonke iifomathi ze-ISO / US / ANSI / ARCH, ubungakanani beshithi obulingana nokukhethiweyo, iifomathi ezenzelwe wena nezidityanisiweyo, imida emacala ma-4, nemida yeeseli.
- **Iilwimi zojongano ezingama-85**: landela ngokuzenzekelayo **ulwimi lwe-Excel**, **ulwimi lwe-OS**, okanye khetha **ngesandla** (ukutshintshela ngokuzenzekelayo kwisiNgesi kwiilwimi ezingaxhaswayo).
- **Uhlaziyo oluzenzekelayo**: ikhangela i-`version.json` ngasemva ize ifake uhlaziyo ngokucofa kanye (okanye ikhombe kwisifaki samva nje xa i-manifest itshintsha).
- **Ukurhoxisa okwakhelwe ngaphakathi**: imbali yamanyathelo ali-15 ebuyisela iziqulatho zeseli, ubude bemiqolo, nobubanzi beekholamu.

---

## Ufakelo

Khuphela isifaki sesixokelelwano sakho sokusebenza kwi-[**GitHub Releases**](https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest).
Akufuneki i-Node.js, iseva yasekuhlaleni, okanye amalungelo omlawuli.

### I-Windows (I-Excel Yedeskithophu)

1. Khuphela i-**`ExcelChordDiagrams-Setup-win.exe`**.
2. Qalisa isifaki (ukuba i-Windows SmartScreen ilumkisa ngefayile engasayinwanga: *Ulwazi olungakumbi → Qalisa nokuba kunjalo*).
3. Qalisa kwakhona i-Microsoft Excel.
4. Cofa **Chord Diagrams** kwithebhu ethi **Home** (okanye *Insert → Add-ins → Developer Add-ins*).

**Ukukhupha**: *Iisetingi ze-Windows → Ii-Apps → Excel Chord Diagrams (Excel Add-in) → Khupha*.

### I-macOS (I-Excel Yedeskithophu)

1. Khuphela i-**`ExcelChordDiagrams-Installer-macos.dmg`**.
2. Vula i-`.dmg`, cofa ekunene ku-**`Install Excel Chord Diagrams.app`** → **Open**.
3. Qalisa kwakhona i-Microsoft Excel.
4. Vula **Insert → Add-ins → My Add-ins** (okanye **Home → Chord Diagrams**).

**Ukukhupha**: vula i-`.dmg` uze uqalise **`Uninstall Excel Chord Diagrams.app`** (okanye susa `~/Library/Containers/com.microsoft.Excel/Data/Documents/wef/excel-chord-diagrams.xml`) uze uqalise kwakhona i-Excel.

### I-Excel yeWebhu / I-Linux

1. Khuphela i-**`manifest.xml`** kukhupho lwamva nje (okanye ngqo ku-`https://mykola-lyutenko.github.io/excel-chord-diagrams/manifest.xml`).
2. Vula incwadi yomsebenzi kwi-Excel kwiwebhu.
3. Yiya ku-**Home → Add-ins → More Add-ins → My Add-ins → Upload My Add-in** uze ukhethe i-`manifest.xml`.

---

## Ukuqalisa Okukhawulezayo

1. Chwetheza iikhodi okanye ulandelelwano lweekhodi kwiiseli ze-Excel (ikhodi enye okanye iibha ezininzi kwiseli nganye).
2. Vula iphaneli yemisebenzi ye-**Chord Diagrams** uze ukhethe isixhobo sakho somculo nokutshuna.
3. Khetha iiseli okanye itshati yonke (izihloko eziqhelekileyo ezifana ne-`INTRO` okanye `VERSE` ziyahoywa ngokuzenzekelayo) uze ucofe **Guqula okukhethiweyo kube yimizobo**.
4. Cofa nayiphi na iseli yekhodi ukuze utshintshe ukubanjwa kwekhodi ku-**Umhloli weseli**, utshintshe ipitshi yokukhethiweyo (`-2`, `-1`, `+1`, `+2`), okanye uvule **Isitudiyo se-PDF yeVektha**.

---

## Isintaksi Yokubhalwa Komculo

### Iikhodi Nolandelelwano Lweekhodi

| Isintaksi | Intsingiselo |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Ikhodi enye (Kwamazwe ngamazwe `B`/`Bb` ngokwendalo; KwaseYurophu `H`/`B` kwiisetingi) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Ikhodi yesileshi (inowuthi yebhesi isezantsi ngokungqongqo) |
| `Am F C G` okanye `\| Am \| F \| C \| G \|` | Ulandelelwano kwiseli enye (`\|` izoba umgca webha onamachaphaza) |

### Iimpawu Zokuphinda, Ii-Volta, Ii-Coda Nokuhamba (Ukubhalwa Kwamazwe Ngamazwe)

| Isintaksi | Uphawu Oluboniswayo |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Umgca wokuphinda wokuqala / wokuphela / ophindwe kabini |
| `:\| x2` / `:\| ×3` / `:\| 4x` | Ukuphela kokuphinda okunenani lokuphinda |
| `[1.]`, `[2.]`, `[1-2.]`, `1. Am7` | Isibiyeli se-volta ngaphezulu kwekhodi |
| `Segno` okanye `𝄋` | Uphawu lwe-Segno |
| `Coda` okanye `𝄌` okanye `⊕` | Uphawu lwe-Coda olunelebhile |
| `To Coda` / `al Coda` / `→ Coda` | Umkhombandlela wokutsibela kwi-Coda |
| `D.S.`, `D.S. al Coda`, `D.S. al Fine` | Buyela kwi-Segno |
| `D.C.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | Buyela ekuqaleni nokuphela |

Iimpawu zisebenza zombini **ecaleni kweekhodi** (`Segno |: Cmaj9 C`, `[1.] Am7`, `G/B :| x2`, `G/B (To Coda)`) kunye **nakwiiseli ezizimeleyo** (`Coda`, `D.S. al Coda`, `|:`).

### Umzekelo Weshithi Yengoma Kwi-Excel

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

## Izixhobo Zomculo Ezixhaswayo

| Udidi | Izixhobo Zomculo |
| --- | --- |
| **Iikatala** | Ikatala Yeentambo Ezi-6 (Standard, Eb, D, Drop D, Double Drop D, Drop C, DADGAD, Open G/D/E), Yeentambo Ezi-7 Eklasikhi (Open G), Yeentambo Ezi-7 Yombane, Ikatala Yeentambo Ezi-8, I-Guitalele |
| **Zomculo Wesintu / Ezincinci** | I-Ukulele (High-G, Low-G, D-tuning, Baritone), IMandolini / I-Domra Yeentambo Ezi-4, I-Tenor Banjo Yeentambo Ezi-4 / I-Bouzouki, I-Banjo Yeentambo Ezi-5, I-Domra Yeentambo Ezi-3, I-Balalaika Yeentambo Ezi-3 |
| **Ibhesi** | Ibhesi Yeentambo Ezi-4, Ibhesi Yeentambo Ezi-5 |
| **Iikhibhodi** | Ipiyano / I-Synth (ikhibhodi yee-octave ezi-2 enotshintsho lokuma nokukhokelwa kwelizwi) |

Tshuna iintambo nganye okanye utshintshe utshuno lonke nge-±½ inyathelo ngqo kwiphaneli yemisebenzi.

---

## Isitudiyo se-PDF yeVektha (Imimandla Emininzi)

Ukukhuphela i-PDF okwakhelwe kwi-Excel ne-*Microsoft Print to PDF* kucinezela kwakhona imifanekiso yeeseli ibe yi-JPEG elahlekelwa ngumgangatho, nto leyo edala iziphene ezibonakalayo kwimigca.
**Isitudiyo se-PDF yeVektha** sivelisa **ii-PDF zevektha eziyi-100%** ngqo ukusuka kwizinto ze-SVG neefonti ze-TrueType ezifakiweyo (akukho mifanekiso yerasitha, akukho JPEG):

- **Imimandla emininzi kwishithi enye okanye kumashithi aliqela**:
  - **+ Yongeza okukhethiweyo** kunye **+ Yongeza ishithi** zithatha imimandla eyongezelelweyo ngqo kwi-Excel ziyibeke kwiphepha langoku okanye kwiphepha elitsha le-PDF.
  - Ummandla ngamnye unolungelelaniso, isikali, imida, umxholo, nephepha ekujoliswe kulo ezimeleyo.
- **Ulungelelaniso olunxulumeneyo phakathi kwemimandla**:
  - Xa imimandla emi-2+ isabelana ngephepha, lungelelanisa nawuphi na ummandla ngokunxulumene nomnye: **ngaphantsi**, **ngaphezulu**, **ngasekunene**, **ngasekhohlo**, okanye **ukugqagqana / ulungelelaniso lwe-eksisi**.
  - Ulungelelaniso lwe-eksisi enqamlezileyo: **ekuqaleni**, **embindini**, **ekupheleni**, okanye **linganisa ubungakanani bosisiseko**.
  - Isithuba esilungelelanisekayo, ukugudluka okucolekileyo kwe-`X / Y`, nezenzo ezikhawulezayo: **Beka ngokuthe nkqo**, **Beka ecaleni kwelinye**, **Sasaza ngokuthe nkqo / ngokuthe tyaba**
- **Iifomathi zamaphepha**:
  - **Linganisa nokukhethiweyo** (ilinganisa yonke imimandla ephepheni + imida ngokuzenzekelayo)
  - **Yonke imigangatho ye-ISO**: `A0–A10`, `B0–B10`, `C0–C10`, `RA0–RA4`, `SRA0–SRA4`
  - **Imigangatho yase-US**: `US Letter`, `Legal`, `Tabloid/Ledger`, `Half Letter`, `Junior Legal`, `Executive`, `Government Letter`, `Folio`, `ANSI A–E`, `ARCH A–E / E1`
  - **Iifomathi ezenzelwe wena nezidityanisiweyo**: `mm / cm / in / pt`, amashithi abekwe njengeethayile (`A4×3`), amashithi adityanisiweyo (`A4 + A5`), ii-eksisi ezixubileyo, nokutshintshwa kwephepha ngalinye
- **Imida, imida yeeseli nolungelelaniso**: imida emacala ma-4, ulungelelaniso lweshithi oluyi-`3×3` ngebhloko nganye, imida yeeseli (akukho / imigca yegridi ecekeceke / imida ye-Excel / zombini).

---

## Ulwimi Lojongano Nohlaziyo Oluzenzekelayo

- **Umthombo wolwimi** (*Iisetingi → Ulwimi lojongano*):
  - **Landela ulwimi lwe-Excel** (olwendalo), **Landela ulwimi lwe-OS**, okanye **Ngesandla** (iilwimi ezingama-85).
  - Iilwimi ze-Excel/OS ezingaxhaswayo zitshintshela ngokuzenzekelayo **kwisiNgesi**.
  - Xa kufunyanwa isiRashiya njengolwimi lwe-Excel/OS, umyalezo unikeza **isi-Ukraine**, **isiNgesi**, okanye **ulwimi lwelizwe lomsebenzisi** (xa luxhaswa).
- **Uhlaziyo oluzenzekelayo** (*Iisetingi → Uhlaziyo oluzenzekelayo*):
  - Ikhangela i-`version.json` ngokuzenzekelayo xa kuqaliswa.
  - Ifaka uhlaziyo lwewebhu ngaphandle kokuphazamiseka (okanye nge-**Hlaziya ngoku**); ikhomba ngqo kwisifaki samva nje xa i-manifest ihlaziywa.

---

## Uphuhliso Lwasekuhlaleni Nokukhutshwa

Kufuna i-**Node.js 20+**.

```bash
npm install
npm test              # Qalisa zonke iimvavanyo ze-Vitest
npm run dev           # Iseva yasekuhlaleni ye-HTTPS ku-https://localhost:3443
npm run build:pages   # Yakha iphakethe elimileyo le-GitHub Pages + manifest.xml + version.json
```

### Ukupapasha Ukhupho Olutsha

1. Nyusa inombolo yoguqulelo kwi-`package.json`, yenza i-commit, uze uphushe ku-`main` — i-GitHub Pages iyafaka ngokuzenzekelayo.
2. Faka ithegi uze uphushe ukuze wakhe kwaye uncamathisele i-`ExcelChordDiagrams-Setup-win.exe`, `ExcelChordDiagrams-Installer-macos.dmg`, `manifest.xml`, kunye ne-`SHA256SUMS.txt` kwi-**GitHub Releases**:

```bash
git tag v1.1.0
git push origin v1.1.0
```

---

## Ilayisenisi

Ikhowudi: [Ilayisenisi ye-MIT](../../LICENSE).
Iifonti ze-PDF ezifakiweyo (`Liberation Sans`): [SIL Open Font License 1.1](../../assets/fonts/OFL.txt).
