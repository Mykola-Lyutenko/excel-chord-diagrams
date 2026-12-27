# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **[English](README.en.md)** | **Bosanski** | [Svih 85 jezika](../../README.md)

Dodatak za Microsoft Excel koji pretvara zapise akorda, progresije i oznake muzičke forme u **dijagrame akorda ugrađene direktno u ćelije** — uz samostalni **100% Vektorski PDF Studio za više opsega** (bez rasterizacije, bez JPEG artefakata, bez servera), ugrađenu karticu **Audio** za realističnu reprodukciju i izvoz u **WAV / MP3 / MIDI**, **85 jezika interfejsa** i **automatsko ažuriranje**.

---

## Mogućnosti

- **Ugrađeni direktno u ćelije**: dijagrami zamjenjuju tekst unutar ćelija (`LocalImage` / *Place in Cell*) uz automatski OOXML zamjenski mehanizam.
- **Dvosmjerni Zapis ⇄ Dijagram**: izvorni tekst, odabrani hvatovi, zaključavanja, instrument i štim čuvaju se u `altText` atributu slike — vratite tekst, transponujte dijagrame direktno ili promijenite hvat u bilo kojem trenutku.
- **15 instrumenata + prilagođeni štimovi**: 6/7/8-žičane gitare, guitalele, ukulele, mandolina, 4/5-žičani bendžo, 4/5-žičani bas, domra, balalajka i 2-oktavni klavir. Podesite bilo koju žicu pojedinačno ili pomjerite cijeli štim za ±½ stepena.
- **Globalna optimizacija prelaza (Viterbi algoritam)**: bira najtečniji niz hvatova kroz cijeli odabrani opseg u smjeru čitanja aktivnog jezika interfejsa (LTR / RTL), uključujući početni akord.
- **Palac (`0`) na 6. žici**: opcionalni (zadano uključen) hvat palcem preko vrata na 6. žici za ergonomske pozicije na 6-žičanoj gitari (npr. `D/F#`: `6→0`, `5–4` prazne, `3→1`, `2→3`, `1→2`).
- **Strogi bas ton za slash akorde**: kod `C/G`, `D/F#`, `Am/F#` bas ton je zagarantovano najniži zvučeći ton.
- **Reprize, volte, Coda i Segno**: oštre vektorske oznake (`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.S. con rep.`, `D.C.`, `D.C. con rep.`, `Fine`). Redovi s gornjim oznakama automatski se šire, a susjedni akordi dobijaju prozirni gornji razmak kako bi sve mreže akorda zadržale istu veličinu.
- **Reprodukcija i izvoz zvuka (kartica Audio)**: reproducira odabrane Excel ćelije (`1 ćelija = 1 takt`) poštujući sva ponavljanja i skokove, uz 10 ugrađenih 48 kHz studijskih banaka semplova, stilove sviranja za žičane instrumente s pragovima (*trzanje / strum*, *fingerpicking*, *jedan udar*, *arpeggio*), stilove za klavir (*akord*, *arpeggio*, *razloženi akord* jednom ili uz ponavljanje), podesive mjere i trajanja akorda, 3 načina rada brzine uzorkovanja i offline izvoz u **WAV (16/24-bit)**, **MP3** i **MIDI**.
- **100% Vektorski PDF Studio za više opsega**: pretpregled stranicu po stranicu uživo, 0% rasterskog/JPEG šuma, dodavanje **više Excel opsega** na istu ili odvojene stranice, **poravnanje opsega u odnosu jedni na druge** ili margine stranice, svi ISO / US / ANSI / ARCH formati, veličina stranice prilagođena odabiru, prilagođeni i kombinovani formati, margine na sve 4 strane i ivice ćelija.
- **85 jezika interfejsa**: automatski prati **jezik programa Excel**, **jezik operativnog sistema** ili **ručni** odabir (automatski povratak na engleski za nepodržane jezike).
- **Automatsko ažuriranje**: provjerava `version.json` u pozadini i primjenjuje ažuriranja jednim klikom (ili vodi na najnoviji instalacijski program kada se manifest promijeni).
- **Ugrađeno Poništi**: historija od 15 koraka koja vraća sadržaj ćelija, visine redova i širine kolona.

---

## Instalacija

Preuzmite instalacijski program za svoj operativni sistem s [**GitHub Releases**](https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest).
Nisu potrebni Node.js, lokalni server ni administratorske privilegije.

### Windows (Desktop Excel)

1. Preuzmite **`ExcelChordDiagrams-Setup-win.exe`**.
2. Pokrenite instalacijski program (ako Windows SmartScreen upozori na nepotpisanu datoteku: *Više informacija → Svejedno pokreni*).
3. Ponovo pokrenite Microsoft Excel.
4. Kliknite **Chord Diagrams** na kartici **Početna** (ili *Umetanje → Dodaci → Dodaci za programere*).

**Deinstalacija**: *Postavke sistema Windows → Aplikacije → Excel Chord Diagrams (Excel Add-in) → Deinstaliraj*.

### macOS (Desktop Excel)

1. Preuzmite **`ExcelChordDiagrams-Installer-macos.dmg`**.
2. Otvorite `.dmg`, kliknite desnim tasterom na **`Install Excel Chord Diagrams.app`** → **Otvori**.
3. Ponovo pokrenite Microsoft Excel.
4. Otvorite **Umetanje → Dodaci → Moji dodaci** (ili **Početna → Chord Diagrams**).

**Deinstalacija**: otvorite `.dmg` i pokrenite **`Uninstall Excel Chord Diagrams.app`** (ili obrišite `~/Library/Containers/com.microsoft.Excel/Data/Documents/wef/excel-chord-diagrams.xml`) pa ponovo pokrenite Excel.

### Excel za web / Linux

1. Preuzmite **`manifest.xml`** iz najnovijeg izdanja (ili direktno sa `https://mykola-lyutenko.github.io/excel-chord-diagrams/manifest.xml`).
2. Otvorite radnu svesku u Excelu na webu.
3. Idite na **Početna → Dodaci → Više dodataka → Moji dodaci → Učitaj moj dodatak** i odaberite `manifest.xml`.

---

## Brzi početak

1. Unesite akorde ili progresije u ćelije programa Excel (jedan akord ili više taktova u jednoj ćeliji).
2. Otvorite bočni panel **Chord Diagrams** i odaberite instrument i štim.
3. Odaberite ćelije ili cijelu tabelu (obični naslovi poput `INTRO` ili `VERSE` automatski se zanemaruju) i kliknite **Pretvori odabir u dijagrame**.
4. Kliknite na bilo koju ćeliju s akordom da promijenite hvat u **Inspektoru ćelije**, transponujete odabir (`-2`, `-1`, `+1`, `+2`) ili otvorite **Vektorski PDF Studio**.
5. Prebacite se na karticu **Audio** da poslušate odabrani opseg, odaberete trzanje, fingerpicking ili pratnju na klaviru, podesite mjeru i trajanje akorda po ćeliji te izvezete u **WAV**, **MP3** ili **MIDI**.

---

## Sintaksa notacije

### Akordi i progresije

| Sintaksa | Značenje |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Pojedinačni akord (zadano međunarodna `B`/`Bb`; evropska `H`/`B` u Postavkama) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Slash akord (bas ton strogo najniži) |
| `Am F C G` ili `\| Am \| F \| C \| G \|` | Progresija u jednoj ćeliji (`\|` crta isprekidanu taktnu crtu) |
| `N.C.` / `%` (ili `𝄎`) | Pauza bez akorda / ponavljanje prethodnog takta na kartici Audio |

### Reprize, volte, Coda i navigacija (međunarodna notacija)

| Sintaksa | Prikazana oznaka |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Početna / završna / dvostruka znakovna crta ponavljanja |
| `:\| x2` / `:\| ×3` / `:\| 4x` | Završna repriza s brojem ponavljanja |
| `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `1. Am7` | Zagrada volte iznad akorda (uključujući višestruke završetke i ugniježđene volte) |
| `Segno` ili `𝄋` | Znak Segno |
| `Coda` ili `𝄌` ili `⊕` | Znak Coda s natpisom |
| `To Coda` / `al Coda` / `→ Coda` | Oznaka za skok na Codu |
| `D.S.`, `D.S. con rep.`, `D.S. al Coda`, `D.S. al Fine` | Povratak na Segno (`con rep.` ponovo izvodi unutrašnje reprize pri povratku) |
| `D.C.`, `D.C. con rep.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | Povratak na početak (`con rep.` s ponavljanjima) i završetak |

Oznake rade i **uz akorde** (`Segno |: Cmaj9 C`, `[1.] Am7`, `G/B :| x2`, `G/B (To Coda)`) i u **samostalnim ćelijama** (`Coda`, `D.S. al Coda`, `|:`).

### Primjer akordske sheme u Excelu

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

## Podržani instrumenti

| Kategorija | Instrumenti |
| --- | --- |
| **Gitare** | 6-žičana gitara (Standard, Eb, D, Drop D, Double Drop D, Drop C, DADGAD, Open G/D/E), 7-žičana klasična (Open G), 7-žičana električna, 8-žičana gitara, Guitalele |
| **Narodni / mali** | Ukulele (High-G, Low-G, D-štim, Bariton), mandolina / 4-žičana domra, 4-žičani tenor bendžo / buzuki, 5-žičani bendžo, 3-žičana domra, 3-žičana balalajka |
| **Bas** | 4-žičani bas, 5-žičani bas |
| **Klavijature** | Klavir / sintisajzer (plutajuća 2-oktavna klavijatura usidrena na `C/F`, hvatovi za jednu ruku do 5 tonova unutar none, pravi slash obrtaji i vođenje glasova) |

Podesite pojedinačne žice ili transponujte cijeli štim za ±½ stepena direktno u bočnom panelu.

---

## Vektorski PDF Studio (više opsega)

Ugrađeni Excel izvoz u PDF i *Microsoft Print to PDF* ponovo kompresuju slike u ćelijama u JPEG s gubitkom kvaliteta, stvarajući vidljive artefakte oko linija.
**Vektorski PDF Studio** generiše **100% vektorske PDF-ove** direktno iz SVG primitiva i ugrađenih TrueType fontova (nula rasterskih slika, nula JPEG kompresije):

- **Više opsega na jednom ili više listova**:
  - **+ Dodaj odabir** i **+ Dodaj list** preuzimaju dodatne opsege direktno iz Excela na trenutnu ili novu PDF stranicu.
  - Svaki opseg ima nezavisno poravnanje, razmjeru, ivice, temu i ciljnu stranicu.
- **Relativno poravnanje između opsega**:
  - Kada 2 ili više opsega dijele stranicu, sidrite bilo koji opseg u odnosu na drugi: **ispod**, **iznad**, **desno od**, **lijevo od** ili **preklapanje / osno poravnanje**.
  - Poravnanje poprečne ose: **početak**, **sredina**, **kraj** ili **uskladi s veličinom sidra**.
  - Podesiv razmak, fini pomak `X / Y` i brze radnje: **Složi uspravno**, **Jedno pored drugog**, **Rasporedi uspr. / vodor.**
- **Formati papira**:
  - **Prilagodi odabiru** (automatski obuhvata sve opsege na stranici + margine)
  - **Svi ISO standardi**: `A0–A10`, `B0–B10`, `C0–C10`, `RA0–RA4`, `SRA0–SRA4`
  - **US standardi**: `US Letter`, `Legal`, `Tabloid/Ledger`, `Half Letter`, `Junior Legal`, `Executive`, `Government Letter`, `Folio`, `ANSI A–E`, `ARCH A–E / E1`
  - **Prilagođeni i kombinovani formati**: `mm / cm / in / pt`, složeni listovi (`A4×3`), spojeni listovi (`A4 + A5`), mješovite ose i podešavanja po stranici
- **Margine, ivice i poravnanje**: margine na sve 4 strane, `3×3` poravnanje na listu po bloku, ivice (bez / blage linije mreže / Excel ivice / oboje).

---

## Reprodukcija i izvoz zvuka (kartica Audio)

Namjenska kartica **Audio** reproducira odabrane Excel ćelije (kako pretvorene dijagrame koristeći njihove tačno sačuvane hvatove i štim, tako i običan tekst akorda) i izvozi audio datoteke potpuno offline bez ikakvog servera:

- **1 ćelija = 1 takt, stilizovanje po ćeliji i razmotavanje muzičke forme**:
  - **Tempo i mjera takta** i **Stil sviranja** ponašaju se kao formatiranje ćelija u Excelu: primjenjuju se na cijeli odabir, pojedinačnu ćeliju ili bilo koji podskup taktova (u Excelu ili na vremenskoj traci klikom, tipkama `Shift`, `Ctrl` ili klikom na naslov sekcije), pri čemu svaka ćelija zadržava vlastiti BPM, mjeru takta, podjelu trajanja akorda (`3 + 1` itd.) i stil sviranja.
  - Automatski razmotava reprize (`|: ... :|`, `xN`), višestruke završetke i ugniježđene volte (`[1-2.]`, `[1.]`, `[2.] :|`, `[3.]`), `Segno`, `Coda`, `To Coda`, `D.S.` / `D.S. con rep.`, `D.C.` / `D.C. con rep.`, `Fine`, pauze (`N.C.`) i oznake ponavljanja prethodnog takta (`%`).
  - Podržava podesive mjere (`4/4`, `3/4`, `2/4`, `6/8`, `12/8`, `5/4`, `7/8`, prilagođene), tempo (`BPM`), metronom i isticanje trenutnog takta uživo.
- **Stilovi sviranja za žičane instrumente s pragovima**:
  - **Trzanje (Strum)** — ugrađeni šabloni i uređivač mreže koraka (`↓`, `↓s`, `↑`, `✕`, `B`, prigušenje).
  - **Fingerpicking** — matrični uređivač uloga žica (`1`, `2`, `3`, `B2`, `B`).
  - **Udarac** ili **Arpeđo** — jednom na početku akorda **ili se ponavlja u odabranom ritmičkom trajanju** (`1/1`, `1/2.`, `1/2`, `1/4.`, `1/4`, `1/8.`, `1/8`, `1/8T`, `1/16`), uz podesiv smjer i trajanje razlaganja.
- **Stilovi sviranja za klavir**:
  - **Blok akord**, **Arpeggio** ili **Razloženi akord** (uređivač matrice glasova).
  - Svaki način svira ili **jednom na početku svakog akorda** ili se **ponavlja u odabranom ritmičkom trajanju** (cijela, polovina, četvrtina, osmina, punktirana i triolna trajanja).
- **48 kHz studijski semplovi i podesiva brzina uzorkovanja**:
  - 10 ugrađenih 48 kHz studijskih banaka semplova (akustične gitare s čeličnim i najlonskim žicama, električna gitara, ukulele, bas, koncertni klavir, električni klavir, harfa/trzalački instrument) + rezervni sintisajzer bez kašnjenja.
  - **3 načina rada brzine uzorkovanja uživo**: **Automatski** (`48 kHz` uz automatski prelazak na sistemsku stopu drajvera OS-a), **Sistemski** i **Ručni** (uz siguran povratak na sistemsku stopu ako audio drajver OS-a odbije traženu stopu).
- **Offline izvoz audio datoteka**:
  - Izvoz jednim klikom u **WAV** (`16-bit` / `24-bit PCM` uz izbor brzine uzorkovanja), **MP3** (`128 / 192 / 256 / 320 kbps`) i **MIDI** (`.mid`).

---

## Jezik interfejsa i automatsko ažuriranje

- **Izvor jezika** (*Postavke → Jezik interfejsa*):
  - **Prati jezik programa Excel** (zadano), **Prati jezik operativnog sistema** ili **Ručno** (85 jezika).
  - Nepodržani jezici Excela/OS automatski se prebacuju na **engleski**.
  - Kada se ruski otkrije kao jezik Excela/OS, prozor nudi **ukrajinski**, **engleski** ili **jezik zemlje korisnika** (ako je podržan).
- **Automatsko ažuriranje** (*Postavke → Automatsko ažuriranje*):
  - Automatski provjerava `version.json` pri pokretanju.
  - Primjenjuje web ažuriranja neprimjetno (ili putem **Ažuriraj sada**); vodi direktno na najnoviji instalacijski program kada se manifest ažurira.

---

## Lokalni razvoj i izdanja

Zahtijeva **Node.js 20+**.

```bash
npm install
npm test              # Pokreni sve Vitest testove
npm run dev           # Lokalni HTTPS razvojni server na https://localhost:3443
npm run build:pages   # Izgradi statički GitHub Pages paket + manifest.xml + version.json
```

### Objavljivanje novog izdanja

1. Povećajte verziju u `package.json`, uradite commit i pošaljite na `main` — GitHub Pages se objavljuje automatski.
2. Kreirajte oznaku (tag) i pošaljite je da bi se izgradili i priložili `ExcelChordDiagrams-Setup-win.exe`, `ExcelChordDiagrams-Installer-macos.dmg`, `manifest.xml` i `SHA256SUMS.txt` na **GitHub Releases**:

```bash
git tag v1.4.0
git push origin v1.4.0
```

---

## Licenca

Kod: [MIT License](../../LICENSE).
Ugrađeni PDF fontovi (`Liberation Sans`): [SIL Open Font License 1.1](../../assets/fonts/OFL.txt).
Studijski audio semplovi: CC0 1.0 Public Domain i `jlearman.jRhodes3c` (CC BY 4.0) — pogledajte [assets/samples/LICENSES.md](../../assets/samples/LICENSES.md).
