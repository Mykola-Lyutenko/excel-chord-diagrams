# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **[English](README.en.md)** | **Hrvatski** | [Svih 85 jezika](../../README.md)

Dodatak za Microsoft Excel koji pretvara zapise akorda, progresije i oznake glazbene forme u **dijagrame akorda ugrađene izravno unutar ćelija** — uz neovisni **100% Vektorski PDF studio za više raspona** (bez rasterizacije, bez JPEG artefakata, bez poslužitelja), ugrađenu karticu **Audio** za realističnu reprodukciju i izvoz u **WAV / MP3 / MIDI**, **85 jezika sučelja** i **automatsko ažuriranje**.

---

## Značajke

- **Ugrađeno izravno u ćelije**: dijagrami zamjenjuju tekst unutar ćelija (`LocalImage` / *Postavi u ćeliju*) uz automatsku pričuvnu OOXML podršku.
- **Dvosmjerna Notacija ⇄ Dijagram**: izvorni tekst, odabrani hvatovi, zaključavanja, instrument i štim pohranjeni su u atributu `altText` slike — u bilo kojem trenutku vratite tekst, izravno transponirajte dijagrame ili promijenite hvat.
- **15 instrumenata + prilagođeni štimovi**: 6/7/8-žičane gitare, guitalele, ukulele, mandolina, 4/5-žičani bendžo, 4/5-žičani bas, domra, balalajka i 2-oktavni klavir. Uredite svaku žicu pojedinačno ili pomaknite cijeli štim za ±½ tona.
- **Globalna optimizacija prijelaza (Viterbijev algoritam)**: odabire najglađi slijed hvatova kroz cijeli odabrani raspon redoslijedom čitanja aktivnog jezika sučelja (LTR / RTL), uključujući početni akord.
- **Palac (`0`) na 6. žici**: neobavezan (zadano uključen) hvat palcem preko vrata na 6. žici za ergonomske hvatove na 6-žičanoj gitari (npr. `D/F#`: `6→0`, `5–4` prazne, `3→1`, `2→3`, `1→2`).
- **Stroga basovska nota za slash akorde**: kod akorda `C/G`, `D/F#`, `Am/F#` basovska nota zajamčeno je najniži zvučeći ton.
- **Reprize, volte, code i segno**: oštre vektorske oznake (`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.S. con rep.`, `D.C.`, `D.C. con rep.`, `Fine`). Retci s gornjim oznakama automatski se šire, a susjedni akordi dobivaju prozirni gornji razmak kako bi sve mreže akorda zadržale jednaku veličinu.
- **Reprodukcija i izvoz zvuka (kartica Audio)**: reproducira odabrane ćelije Excela (`1 ćelija = 1 takt`) poštujući sva ponavljanja i skokove, uz 10 ugrađenih 48 kHz studijskih banaka uzoraka, stilove sviranja za žičane instrumente s pragovima (*trzanje*, *fingerpicking*, *pojedinačni udarac*, *arpeggio*), stilove za klavir (*akord*, *arpeggio*, *razloženi akord* jednom ili uz ponavljanje), podesive mjere i trajanja akorda, 3 načina brzine uzorkovanja te izvanmrežni izvoz u **WAV (16/24-bit)**, **MP3** i **MIDI**.
- **100% Vektorski PDF studio za više raspona**: pretpregled uživo stranicu po stranicu, 0% rasterskog/JPEG šuma, dodavanje **više Excel raspona** na isti ili zasebne listove, **poravnanje raspona jednog u odnosu na drugi** ili na margine stranice, svi ISO / US / ANSI / ARCH formati, prilagodba veličine odabiru, prilagođeni i kombinirani formati, margine na sve 4 strane i obrubi ćelija.
- **85 jezika sučelja**: automatsko praćenje **jezika Excela**, **jezika sustava** ili **ručni** odabir (automatski povratak na engleski za nepodržane jezike).
- **Automatsko ažuriranje**: u pozadini provjerava `version.json` i primjenjuje ažuriranja jednim klikom (ili povezuje na najnoviji instalacijski program kada se manifest promijeni).
- **Ugrađeno Poništavanje**: povijest od 15 koraka koja vraća sadržaj ćelija, visine redaka i širine stupaca.

---

## Instalacija

Preuzmite instalacijski program za svoj OS na [**GitHub Releases**](https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest).
Nisu potrebni Node.js, lokalni poslužitelj ni administratorska prava.

### Windows (Excel za stolna računala)

1. Preuzmite **`ExcelChordDiagrams-Setup-win.exe`**.
2. Pokrenite instalacijski program (ako Windows SmartScreen upozori na nepotpisanu datoteku: *Dodatne informacije → Svejedno pokreni*).
3. Ponovno pokrenite Microsoft Excel.
4. Kliknite **Chord Diagrams** na kartici **Polazno** (ili *Umetanje → Dodaci → Dodaci za razvojne inženjere*).

**Deinstalacija**: *Postavke sustava Windows → Aplikacije → Excel Chord Diagrams (Excel Add-in) → Deinstaliraj*.

### macOS (Excel za stolna računala)

1. Preuzmite **`ExcelChordDiagrams-Installer-macos.dmg`**.
2. Otvorite `.dmg`, kliknite desnom tipkom miša na **`Install Excel Chord Diagrams.app`** → **Otvori**.
3. Ponovno pokrenite Microsoft Excel.
4. Otvorite **Umetanje → Dodaci → Moji dodaci** (ili **Polazno → Chord Diagrams**).

**Deinstalacija**: otvorite `.dmg` i pokrenite **`Uninstall Excel Chord Diagrams.app`** (ili uklonite `~/Library/Containers/com.microsoft.Excel/Data/Documents/wef/excel-chord-diagrams.xml`) te ponovno pokrenite Excel.

### Excel za web / Linux

1. Preuzmite **`manifest.xml`** iz najnovijeg izdanja (ili izravno s `https://mykola-lyutenko.github.io/excel-chord-diagrams/manifest.xml`).
2. Otvorite radnu knjigu u Excelu za web.
3. Idite na **Polazno → Dodaci → Više dodataka → Moji dodaci → Prenesi moj dodatak** i odaberite `manifest.xml`.

---

## Brzi početak

1. Upišite akorde ili progresije u ćelije Excela (jedan akord ili više taktova po ćeliji).
2. Otvorite okno **Chord Diagrams** i odaberite instrument i štim.
3. Odaberite ćelije ili cijeli zapis pjesme (obični naslovi poput `INTRO` ili `VERSE` automatski se zanemaruju) i kliknite **Pretvori odabir u dijagrame**.
4. Kliknite bilo koju ćeliju s akordom za promjenu hvata u **Inspektoru ćelije**, transponirajte odabir (`-2`, `-1`, `+1`, `+2`) ili otvorite **Vektorski PDF studio**.
5. Prebacite se na karticu **Audio** za preslušavanje odabranog raspona, odabir pratnje trzanjem, fingerpickingom ili na klaviru, prilagodbu mjere i trajanja akorda po ćeliji te izvoz u **WAV**, **MP3** ili **MIDI**.

---

## Sintaksa notacije

### Akordi i progresije

| Sintaksa | Značenje |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Pojedinačni akord (zadana međunarodna `B`/`Bb`; europska `H`/`B` u Postavkama) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Slash akord (basovska nota strogo najniža) |
| `Am F C G` ili `\| Am \| F \| C \| G \|` | Progresija u jednoj ćeliji (`\|` crta isprekidanu taktnu crtu) |
| `N.C.` / `%` (ili `𝄎`) | Stanka bez akorda / ponavljanje prethodnog takta na kartici Audio |

### Reprize, volte, code i navigacija (međunarodna notacija)

| Sintaksa | Prikazana oznaka |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Početna / završna / dvostruka oznaka reprize |
| `:\| x2` / `:\| ×3` / `:\| 4x` | Završetak reprize s brojem ponavljanja |
| `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `1. Am7` | Zagrada volte iznad akorda (uključujući višestruke završetke i ugniježđene volte) |
| `Segno` ili `𝄋` | Oznaka Segno |
| `Coda` ili `𝄌` ili `⊕` | Oznaka Coda s natpisom |
| `To Coda` / `al Coda` / `→ Coda` | Uputa za skok na Codu |
| `D.S.`, `D.S. con rep.`, `D.S. al Coda`, `D.S. al Fine` | Povratak na Segno (`con rep.` pri povratku ponovno svira unutarnje reprize) |
| `D.C.`, `D.C. con rep.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | Povratak na početak (`con rep.` s ponavljanjima) i završetak |

Oznake rade i **uz akorde** (`Segno |: Cmaj9 C`, `[1.] Am7`, `G/B :| x2`, `G/B (To Coda)`) i u **zasebnim ćelijama** (`Coda`, `D.S. al Coda`, `|:`).

### Primjer zapisa pjesme u Excelu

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
| **Gitare** | 6-žičana gitara (Standard, Eb, D, Drop D, Double Drop D, Drop C, DADGAD, Open G/D/E), 7-žičana klasična (Open G), 7-žičana električna, 8-žičana gitara, guitalele |
| **Tradicijski / mali** | Ukulele (High-G, Low-G, D-štim, bariton), mandolina / 4-žičana domra, 4-žičani tenor bendžo / buzuki, 5-žičani bendžo, 3-žičana domra, 3-žičana balalajka |
| **Bas-gitare** | 4-žičani bas, 5-žičani bas |
| **Klavijature** | Klavir / sintisajzer (plutajuća 2-oktavna klavijatura sidrena na `C/F`, jednoručni hvatovi do 5 tonova unutar none, pravi slash obrati i vođenje glasova) |

Ugodite pojedinačne žice ili transponirajte cijeli štim za ±½ tona izravno u oknu dodatka.

---

## Vektorski PDF studio (više raspona)

Ugrađeni PDF izvoz u Excelu i *Microsoft Print to PDF* ponovno sažimaju slike ćelija u JPEG s gubitcima, stvarajući vidljive artefakte oko linija.
**Vektorski PDF studio** stvara **100% vektorske PDF-ove** izravno iz SVG primitiva i ugrađenih TrueType fontova (bez rasterskih slika, bez JPEG-a):

- **Više raspona na jednom ili više listova**:
  - **+ Dodaj odabir** i **+ Dodaj list** snimaju dodatne raspone izravno iz Excela na trenutačnu ili novu PDF stranicu.
  - Svaki raspon ima zasebno poravnanje, mjerilo, obrube, temu i ciljnu stranicu.
- **Relativno poravnanje između raspona**:
  - Kada 2 ili više raspona dijele stranicu, usidrite bilo koji raspon u odnosu na drugi: **ispod**, **iznad**, **desno**, **lijevo** ili **preklapanje / poravnanje po osi**.
  - Poravnanje po osi: **početak**, **sredina**, **kraj** ili **usklađivanje s veličinom sidra**.
  - Podesiv razmak, fini `X / Y` pomak i brze radnje: **Složi okomito**, **Jedno uz drugo**, **Rasporedi okom. / vodor.**
- **Formati papira**:
  - **Prilagodi odabiru** (automatski obuhvaća sve raspone na stranici + margine)
  - **Svi ISO standardi**: `A0–A10`, `B0–B10`, `C0–C10`, `RA0–RA4`, `SRA0–SRA4`
  - **US standardi**: `US Letter`, `Legal`, `Tabloid/Ledger`, `Half Letter`, `Junior Legal`, `Executive`, `Government Letter`, `Folio`, `ANSI A–E`, `ARCH A–E / E1`
  - **Prilagođeni i kombinirani formati**: `mm / cm / in / pt`, više listova (`A4×3`), spojeni listovi (`A4 + A5`), miješane osi i nadjačavanja po stranicama
- **Margine, obrubi i poravnanje**: margine na 4 strane, `3×3` poravnanje na listu po bloku, obrubi (bez obruba / diskretna mreža / Excel obrubi / oboje).

---

## Reprodukcija i izvoz zvuka (kartica Audio)

Namjenska kartica **Audio** reproducira odabrane ćelije Excela (kako pretvorene dijagrame s njihovim točnim pohranjenim hvatovima i štimom, tako i običan tekst akorda) te izvozi zvučne datoteke potpuno izvanmrežno i bez poslužitelja:

- **1 ćelija = 1 takt, oblikovanje po ćeliji i razmotavanje glazbene forme**:
  - Postavke **Tempo i mjera** te **Stil sviranja** ponašaju se poput oblikovanja ćelija u Excelu: primjenjuju se na cijeli odabir, pojedinačnu ćeliju ili bilo koji podskup taktova (u Excelu ili na vremenskoj traci klikom, tipkama `Shift`, `Ctrl` ili klikom na zaglavlje odjeljka), a svaka ćelija zadržava vlastiti BPM, mjeru, podjelu trajanja akorda (`3 + 1` itd.) i stil sviranja.
  - Automatski razmotava ponavljanja (`|: ... :|`, `xN`), volte s više završetaka i ugniježđene volte (`[1-2.]`, `[1.]`, `[2.] :|`, `[3.]`), `Segno`, `Coda`, `To Coda`, `D.S.` / `D.S. con rep.`, `D.C.` / `D.C. con rep.`, `Fine`, stanke (`N.C.`) i simile ponavljanja takta (`%`).
  - Podržava podesive mjere (`4/4`, `3/4`, `2/4`, `6/8`, `12/8`, `5/4`, `7/8`, prilagođene), tempo (`BPM`), metronom i isticanje trenutačnog takta uživo.
- **Stilovi sviranja žičanih instrumenata s pragovima**:
  - **Strum** — ugrađene predložne postavke i uređivač mreže koraka (`↓`, `↓s`, `↑`, `✕`, `B`, prigušeno).
  - **Fingerpicking** — matrični uređivač uloga žica (`1`, `2`, `3`, `B2`, `B`).
  - **Udarac** ili **Arpeggio** — svira jednom na početku akorda **ili se ponavlja u odabranom ritmičkom trajanju** (`1/1`, `1/2.`, `1/2`, `1/4.`, `1/4`, `1/8.`, `1/8`, `1/8T`, `1/16`), s podesivim smjerom i vremenom razlaganja.
- **Stilovi sviranja klavira**:
  - **Blok akord**, **Arpeggio** ili **Razloženi akord** (uređivač matrice glasova).
  - Svaki način svira **jednom na početku svakog akorda** ili **se ponavlja u odabranom ritmičkom trajanju** (cijela, polovinka, četvrtinka, osminka, s točkom i triole).
- **48 kHz studijski uzorci i podesiva brzina uzorkovanja**:
  - 10 ugrađenih 48 kHz studijskih banaka uzoraka (akustične gitare s čeličnim i najlonskim žicama, električna gitara, ukulele, bas, koncertni klavir, električni klavir, harfa/trzaći) + pričuvni sintisajzer bez kašnjenja.
  - **3 načina brzine uzorkovanja uživo**: **Auto** (`48 kHz` s automatskim povratkom na sistemsku brzinu upravljačkog programa OS-a), **System** i **Manual** (sa sigurnim povratkom na sistemsku brzinu ako zvučni upravljački program OS-a odbije traženu brzinu).
- **Izvanmrežni izvoz zvučnih datoteka**:
  - Izvoz jednim klikom u **WAV** (`16-bit` / `24-bit PCM` s odabirom brzine uzorkovanja), **MP3** (`128 / 192 / 256 / 320 kbps`) i **MIDI** (`.mid`).

---

## Jezik sučelja i automatsko ažuriranje

- **Izvor jezika** (*Postavke → Jezik sučelja*):
  - **Prati jezik Excel** (zadano), **Prati jezik sustava** ili **Ručno** (85 jezika).
  - Nepodržani jezici Excela/OS-a automatski se vraćaju na **engleski**.
  - Kada se kao jezik Excela/OS-a otkrije ruski, dijaloški okvir nudi **ukrajinski**, **engleski** ili **jezik zemlje korisnika** (ako je podržan).
- **Automatsko ažuriranje** (*Postavke → Automatsko ažuriranje*):
  - Automatski provjerava `version.json` pri pokretanju.
  - Web-ažuriranja primjenjuje neprimjetno (ili putem **Ažuriraj sada**); pri promjeni manifesta vodi izravno na najnoviji instalacijski program.

---

## Lokalni razvoj i izdanja

Zahtijeva **Node.js 20+**.

```bash
npm install
npm test              # Pokreni sve Vitest testove
npm run dev           # Lokalni HTTPS razvojni poslužitelj na https://localhost:3443
npm run build:pages   # Izgradi statički GitHub Pages paket + manifest.xml + version.json
```

### Objavljivanje novog izdanja

1. Povećajte verziju u `package.json`, napravite commit i push na `main` — GitHub Pages automatski se objavljuje.
2. Označite i pošaljite tag za izradu i prilaganje datoteka `ExcelChordDiagrams-Setup-win.exe`, `ExcelChordDiagrams-Installer-macos.dmg`, `manifest.xml` i `SHA256SUMS.txt` u **GitHub Releases**:

```bash
git tag v1.4.0
git push origin v1.4.0
```

---

## Licenca

Kôd: [MIT License](../../LICENSE).
Ugrađeni PDF fontovi (`Liberation Sans`): [SIL Open Font License 1.1](../../assets/fonts/OFL.txt).
Studijski zvučni uzorci: CC0 1.0 Public Domain & `jlearman.jRhodes3c` (CC BY 4.0) — pogledajte [assets/samples/LICENSES.md](../../assets/samples/LICENSES.md).
