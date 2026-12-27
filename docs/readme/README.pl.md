# Excel Chord Diagrams

**[Українська (головна)](../../README.md)** | **[English](README.en.md)** | **Polski** | [Wszystkie 85 języków](../../README.md)

Dodatek do Microsoft Excel, który zamienia zapis akordów, progresje i znaki formy muzycznej w **diagramy akordów osadzone bezpośrednio w komórkach** — z niezależnym **Wektorowym studiem PDF dla wielu zakresów** (zero rasteryzacji, zero artefaktów JPEG, bez serwera), wbudowaną kartą **Audio** do realistycznego odtwarzania i eksportu do **WAV / MP3 / MIDI**, **85 językami interfejsu** i **automatycznymi aktualizacjami**.

---

## Funkcje

- **Osadzanie bezpośrednio w komórkach**: diagramy zastępują tekst wewnątrz komórek (`LocalImage` / *Umieść w komórce*) z automatycznym trybem zapasowym OOXML.
- **Dwukierunkowa zamiana Notacja ⇄ Diagram**: oryginalny tekst, wybrane układy, blokady, instrument i strój są zapisywane w `altText` obrazu — w każdej chwili możesz przywrócić tekst, transponować diagramy bezpośrednio lub zmienić układ akordu.
- **15 instrumentów + własne stroje**: gitary 6/7/8-strunowe, gitalele, ukulele, mandolina, banjo 4/5-strunowe, bas 4/5-strunowy, domra, bałałajka oraz fortepian 2-oktawowy. Edytuj każdą strunę osobno lub przesuń cały strój o ±½ tonu.
- **Globalna optymalizacja przejść (algorytm Viterbiego)**: dobiera najpłynniejszą sekwencję chwytów w całym zaznaczonym zakresie zgodnie z kierunkiem czytania aktywnego języka interfejsu (LTR / RTL), włącznie z pierwszym akordem.
- **Kciuk (`0`) na 6. strunie**: opcjonalny (domyślnie włączony) chwyt kciukiem od góry gryfu na 6. strunie dla ergonomicznych układów gitary 6-strunowej (np. `D/F#`: `6→0`, `5–4` puste, `3→1`, `2→3`, `1→2`).
- **Ścisły dźwięk basowy dla akordów łamanych**: w zapisach typu `C/G`, `D/F#`, `Am/F#` dźwięk basowy jest gwarantowanie najniższym brzmiącym dźwiękiem.
- **Repetycje, wolty, cody i segno**: wyraźne znaki wektorowe (`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.S. con rep.`, `D.C.`, `D.C. con rep.`, `Fine`). Wiersze z górnymi znakami powiększają się automatycznie, a sąsiednie akordy otrzymują przezroczysty górny margines, dzięki czemu wszystkie siatki akordów zachowują identyczny rozmiar.
- **Odtwarzanie i eksport audio (karta Audio)**: odtwarza zaznaczone komórki Excel (`1 cell = 1 measure`) z uwzględnieniem wszystkich repetycji i skoków, oferując 10 wbudowanych banków próbek studyjnych 48 kHz, style gry na instrumentach progowych (*bicie / strum*, *fingerpicking*, *pojedyncze uderzenie*, *arpeggio*), style fortepianowe (*akord*, *arpeggio*, *akord rozłożony* jednorazowo lub powtarzalnie), konfigurowalne metrum i czasy trwania akordów, 3 tryby częstotliwości próbkowania oraz eksport offline do **WAV (16/24-bit)**, **MP3** i **MIDI**.
- **W 100% Wektorowe studio PDF (wiele zakresów)**: podgląd strona po stronie na żywo, 0% szumu rastrowego/JPEG, dodawanie **wielu zakresów Excel** na tę samą lub osobne strony, **wyrównywanie zakresów względem siebie** lub marginesów strony, wszystkie formaty ISO / US / ANSI / ARCH, dopasowanie strony do zaznaczenia, formaty własne i łączone, 4-stronne marginesy i krawędzie komórek.
- **85 języków interfejsu**: automatyczne dopasowanie do **języka Excel**, **języka systemu** lub wybór **ręczny** (automatyczny powrót do angielskiego dla nieobsługiwanych języków).
- **Automatyczne aktualizacje**: sprawdza `version.json` w tle i instaluje aktualizacje jednym kliknięciem (lub kieruje do najnowszego instalatora przy zmianie manifestu).
- **Wbudowane Cofnij**: 15-krokowa historia przywracająca zawartość komórek, wysokości wierszy i szerokości kolumn.

---

## Instalacja

Pobierz instalator dla swojego systemu operacyjnego z [**GitHub Releases**](https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest).
Nie wymaga Node.js, lokalnego serwera ani uprawnień administratora.

### Windows (Excel na komputerze)

1. Pobierz **`ExcelChordDiagrams-Setup-win.exe`**.
2. Uruchom instalator (jeśli Windows SmartScreen ostrzeże o niepodpisanym pliku: *Więcej informacji → Uruchom mimo to*).
3. Uruchom ponownie Microsoft Excel.
4. Kliknij **Chord Diagrams** na karcie **Narzędzia główne** (lub *Wstawianie → Dodatki → Dodatki dewelopera*).

**Odinstalowanie**: *Ustawienia Windows → Aplikacje → Excel Chord Diagrams (Excel Add-in) → Odinstaluj*.

### macOS (Excel na komputerze)

1. Pobierz **`ExcelChordDiagrams-Installer-macos.dmg`**.
2. Otwórz plik `.dmg`, kliknij prawym przyciskiem **`Install Excel Chord Diagrams.app`** → **Otwórz**.
3. Uruchom ponownie Microsoft Excel.
4. Otwórz **Wstawianie → Dodatki → Moje dodatki** (lub **Narzędzia główne → Chord Diagrams**).

**Odinstalowanie**: otwórz `.dmg` i uruchom **`Uninstall Excel Chord Diagrams.app`** (lub usuń `~/Library/Containers/com.microsoft.Excel/Data/Documents/wef/excel-chord-diagrams.xml`) i uruchom ponownie Excel.

### Excel dla sieci Web / Linux

1. Pobierz **`manifest.xml`** z najnowszego wydania (lub bezpośrednio z `https://mykola-lyutenko.github.io/excel-chord-diagrams/manifest.xml`).
2. Otwórz skoroszyt w Excel dla sieci Web.
3. Przejdź do **Narzędzia główne → Dodatki → Więcej dodatków → Moje dodatki → Przekaż mój dodatek** i wybierz `manifest.xml`.

---

## Szybki start

1. Wpisz akordy lub progresje w komórkach Excel (pojedynczy akord lub kilka taktów w komórce).
2. Otwórz panel zadań **Chord Diagrams** i wybierz instrument oraz strój.
3. Zaznacz komórki lub cały zapis utworu (zwykłe nagłówki jak `INTRO` czy `VERSE` są automatycznie ignorowane) i kliknij **Konwertuj zaznaczenie na diagramy**.
4. Kliknij dowolną komórkę z akordem, aby zmienić układ w **Inspektorze komórki**, transponować zaznaczenie (`-2`, `-1`, `+1`, `+2`) lub otworzyć **Wektorowe studio PDF**.
5. Przejdź na kartę **Audio**, aby odsłuchać zaznaczony zakres, wybrać bicie, fingerpicking lub akompaniament fortepianowy, dostosować metrum oraz czasy trwania akordów w komórkach i wyeksportować do **WAV**, **MP3** lub **MIDI**.

---

## Składnia notacji

### Akordy i progresje

| Składnia | Znaczenie |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Pojedynczy akord (domyślnie międzynarodowa `B`/`Bb`; europejska `H`/`B` w Ustawieniach) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Akord łamany (dźwięk basowy ściśle najniższy) |
| `Am F C G` lub `\| Am \| F \| C \| G \|` | Progresja w jednej komórce (`\|` rysuje przerywaną kreskę taktową) |
| `N.C.` / `%` (lub `𝄎`) | Pauza bez akordu / powtórzenie poprzedniego taktu na karcie Audio |

### Repetycje, wolty, cody i nawigacja (notacja międzynarodowa)

| Składnia | Wyświetlany znak |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Kreska repetycji początkowa / końcowa / podwójna |
| `:\| x2` / `:\| ×3` / `:\| 4x` | Koniec repetycji z liczbą powtórzeń |
| `[1.]`, `[2.]`, `[1-2.]`, `[3.]`, `1. Am7` | Klamra wolty nad akordem (w tym wolty wielokrotne i zagnieżdżone) |
| `Segno` lub `𝄋` | Znak Segno |
| `Coda` lub `𝄌` lub `⊕` | Znak Coda z etykietą |
| `To Coda` / `al Coda` / `→ Coda` | Skok do Cody |
| `D.S.`, `D.S. con rep.`, `D.S. al Coda`, `D.S. al Fine` | Powrót do Segno (`con rep.` ponownie odtwarza wewnętrzne repetycje przy powrocie) |
| `D.C.`, `D.C. con rep.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | Powrót na początek (`con rep.` z repetycjami) i zakończenie |

Znaki działają zarówno **obok akordów** (`Segno |: Cmaj9 C`, `[1.] Am7`, `G/B :| x2`, `G/B (To Coda)`), jak i w **osobnych komórkach** (`Coda`, `D.S. al Coda`, `|:`).

### Przykładowy arkusz utworu w Excel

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

## Obsługiwane instrumenty

| Kategoria | Instrumenty |
| --- | --- |
| **Gitary** | Gitara 6-strunowa (Standard, Eb, D, Drop D, Double Drop D, Drop C, DADGAD, Open G/D/E), Gitara klasyczna 7-strunowa (Open G), Gitara elektryczna 7-strunowa, Gitara 8-strunowa, Gitalele |
| **Folk / Małe** | Ukulele (High-G, Low-G, strój D, Baryton), Mandolina / 4-strunowa domra, 4-strunowe banjo tenorowe / buzuki, 5-strunowe banjo, 3-strunowa domra, 3-strunowa bałałajka |
| **Bas** | Bas 4-strunowy, Bas 5-strunowy |
| **Instrumenty klawiszowe** | Fortepian / syntezator (ruchoma 2-oktawowa klawiatura zakotwiczona na `C/F`, układy na 1 rękę do 5 dźwięków w obrębie nony, prawdziwe przewroty z basem ukośnym i prowadzenie głosów) |

Strój pojedynczych strun lub transpozycję całego stroju o ±½ tonu ustawisz bezpośrednio w panelu zadań.

---

## Wektorowe studio PDF (wiele zakresów)

Wbudowany eksport PDF w Excel oraz *Microsoft Print to PDF* ponownie kompresują obrazy komórek do stratnego JPEG, tworząc widoczne artefakty wokół linii.
**Wektorowe studio PDF** generuje **w 100% wektorowe pliki PDF** bezpośrednio z prymitywów SVG i osadzonych czcionek TrueType (zero obrazów rastrowych, zero JPEG):

- **Wiele zakresów na jednej lub kilku stronach**:
  - **+ Dodaj zaznaczenie** oraz **+ Dodaj arkusz** przechwytują kolejne zakresy bezpośrednio z Excel na bieżącą lub nową stronę PDF.
  - Każdy zakres ma niezależne wyrównanie, skalę, krawędzie, motyw i stronę docelową.
- **Względne wyrównywanie zakresów**:
  - Gdy 2 lub więcej zakresów znajduje się na jednej stronie, zakotwicz dowolny zakres względem innego: **poniżej**, **powyżej**, **po prawej**, **po lewej** lub **nałożenie / wyrównanie osi**.
  - Wyrównanie w osi poprzecznej: **początek**, **środek**, **koniec** lub **dopasowanie rozmiaru odniesienia**.
  - Regulowany odstęp, precyzyjne przesunięcie `X / Y` i szybkie akcje: **Jeden pod drugim**, **Obok siebie**, **Rozłóż pion. / poz.**
- **Formaty papieru**:
  - **Dopasuj do zaznaczenia** (automatycznie dopasowuje stronę do wszystkich zakresów + marginesów)
  - **Wszystkie standardy ISO**: `A0–A10`, `B0–B10`, `C0–C10`, `RA0–RA4`, `SRA0–SRA4`
  - **Standardy US**: `US Letter`, `Legal`, `Tabloid/Ledger`, `Half Letter`, `Junior Legal`, `Executive`, `Government Letter`, `Folio`, `ANSI A–E`, `ARCH A–E / E1`
  - **Formaty własne i łączone**: `mm / cm / in / pt`, wiele arkuszy (`A4×3`), arkusze łączone (`A4 + A5`), mieszane osie i nadpisania dla pojedynczych stron
- **Marginesy, krawędzie i wyrównanie**: 4-stronne marginesy, wyrównanie `3×3` na stronie dla każdego bloku, krawędzie (brak / subtelna siatka / krawędzie Excel / oba).

---

## Odtwarzanie i eksport audio (karta Audio)

Dedykowana karta **Audio** odtwarza zaznaczone komórki Excel (zarówno przekonwertowane diagramy z wykorzystaniem ich dokładnie zapisanych układów i stroju, jak i zwykły tekst akordów) oraz eksportuje pliki dźwiękowe całkowicie offline, bez żadnego serwera:

- **1 komórka = 1 takt, style dla pojedynczych komórek i rozwijanie formy muzycznej**:
  - **Tempo i metrum** oraz **Styl gry** działają jak formatowanie komórek w Excelu: dotyczą całego zaznaczenia, pojedynczej komórki lub dowolnego podzbioru taktów (w Excelu lub na osi czasu przez kliknięcie, `Shift`, `Ctrl` albo kliknięcie nagłówka sekcji), a każda komórka zachowuje własne BPM, metrum, podział czasu trwania akordów (`3 + 1` itp.) oraz styl gry.
  - Automatycznie rozwija repetycje (`|: ... :|`, `xN`), wolty wielokrotne i zagnieżdżone (`[1-2.]`, `[1.]`, `[2.] :|`, `[3.]`), `Segno`, `Coda`, `To Coda`, `D.S.` / `D.S. con rep.`, `D.C.` / `D.C. con rep.`, `Fine`, pauzy (`N.C.`) oraz powtórzenia taktu simile (`%`).
  - Obsługuje konfigurowalne metrum (`4/4`, `3/4`, `2/4`, `6/8`, `12/8`, `5/4`, `7/8`, własne), tempo (`BPM`), metronom oraz podświetlanie bieżącego taktu na żywo.
- **Style gry na instrumentach progowych**:
  - **Bicie (Strum)** — wbudowane presety oraz edytor siatki kroków (`↓`, `↓s`, `↑`, `✕`, `B`, tłumienie).
  - **Fingerpicking** — macierzowy edytor ról strun (`1`, `2`, `3`, `B2`, `B`).
  - **Uderzenie** lub **Arpeggio** — raz na początku akordu **lub z powtarzaniem w wybranej wartości rytmicznej** (`1/1`, `1/2.`, `1/2`, `1/4.`, `1/4`, `1/8.`, `1/8`, `1/8T`, `1/16`), z konfigurowalnym kierunkiem i czasem rozłożenia.
- **Style gry na fortepianie**:
  - **Akord blokowy**, **Arpeggio** lub **Akord rozłożony** (edytor macierzy głosów).
  - Każdy tryb gra **raz na początku każdego akordu** lub **powtarza się z wybraną wartością rytmiczną** (cała nuta, półnuta, ćwierćnuta, ósemka, wartości z kropką oraz triole).
- **Próbki studyjne 48 kHz i konfigurowalna częstotliwość próbkowania**:
  - 10 wbudowanych banków próbek studyjnych 48 kHz (gitary akustyczne ze strunami stalowymi i nylonowymi, gitara elektryczna, ukulele, bas, fortepian koncertowy, pianino elektryczne, harfa/instrument szarpany) + syntezator zapasowy o zerowym opóźnieniu.
  - **3 tryby częstotliwości próbkowania na żywo**: **Auto** (`48 kHz` z automatycznym przejściem na częstotliwość systemową sterownika OS), **Systemowa** oraz **Ręczna** (z bezpiecznym powrotem do częstotliwości systemowej, jeśli sterownik audio systemu odrzuci żądaną wartość).
- **Eksport plików audio offline**:
  - Eksport jednym kliknięciem do **WAV** (`16-bit` / `24-bit PCM` z możliwością wyboru częstotliwości próbkowania), **MP3** (`128 / 192 / 256 / 320 kbps`) i **MIDI** (`.mid`).

---

## Język interfejsu i automatyczne aktualizacje

- **Źródło języka** (*Ustawienia → Język interfejsu*):
  - **Zgodnie z językiem Excel** (domyślnie), **Zgodnie z językiem systemu** lub **Ręcznie** (85 języków).
  - Nieobsługiwane języki Excel/systemu automatycznie przełączają się na **angielski**.
  - Po wykryciu języka rosyjskiego jako języka Excel/systemu wyświetla się okno wyboru proponujące **ukraiński**, **angielski** lub **język kraju użytkownika** (jeśli jest obsługiwany).
- **Automatyczne aktualizacje** (*Ustawienia → Automatyczne aktualizacje*):
  - Automatycznie sprawdza `version.json` przy uruchomieniu.
  - Bezproblemowo stosuje aktualizacje webowe (lub przez przycisk **Zaktualizuj teraz**); przy zmianie manifestu kieruje bezpośrednio do najnowszego instalatora.

---

## Rozwój lokalny i wydania

Wymaga **Node.js 20+**.

```bash
npm install
npm test              # Uruchom wszystkie testy Vitest
npm run dev           # Lokalny serwer HTTPS pod adresem https://localhost:3443
npm run build:pages   # Zbuduj statyczny pakiet GitHub Pages + manifest.xml + version.json
```

### Publikacja nowego wydania

1. Zwiększ numer wersji w `package.json`, zatwierdź zmiany i wypchnij do `main` — GitHub Pages wdraża się automatycznie.
2. Utwórz tag i wypchnij go, aby zbudować i dołączyć `ExcelChordDiagrams-Setup-win.exe`, `ExcelChordDiagrams-Installer-macos.dmg`, `manifest.xml` oraz `SHA256SUMS.txt` do **GitHub Releases**:

```bash
git tag v1.4.0
git push origin v1.4.0
```

---

## Licencja

Kod: [Licencja MIT](../../LICENSE).
Osadzone czcionki PDF (`Liberation Sans`): [SIL Open Font License 1.1](../../assets/fonts/OFL.txt).
Studyjne próbki audio: CC0 1.0 Public Domain i `jlearman.jRhodes3c` (CC BY 4.0) — zobacz [assets/samples/LICENSES.md](../../assets/samples/LICENSES.md).
