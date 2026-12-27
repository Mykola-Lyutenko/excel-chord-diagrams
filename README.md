# Excel Chord Diagrams

**Українська** | **[English](docs/readme/README.en.md)**

<details>
<summary>🌍 Усі 85 мов документації (All 85 languages)</summary>

**Українська** · [English](docs/readme/README.en.md) · [Polski](docs/readme/README.pl.md) · [Deutsch](docs/readme/README.de.md) · [Français](docs/readme/README.fr.md) · [Español](docs/readme/README.es.md) · [Italiano](docs/readme/README.it.md) · [Português](docs/readme/README.pt.md) · [Nederlands](docs/readme/README.nl.md) · [Čeština](docs/readme/README.cs.md) · [Slovenčina](docs/readme/README.sk.md) · [Română](docs/readme/README.ro.md) · [Magyar](docs/readme/README.hu.md) · [Български](docs/readme/README.bg.md) · [Hrvatski](docs/readme/README.hr.md) · [Српски](docs/readme/README.sr.md) · [Slovenščina](docs/readme/README.sl.md) · [Bosanski](docs/readme/README.bs.md) · [Македонски](docs/readme/README.mk.md) · [Shqip](docs/readme/README.sq.md) · [Ελληνικά](docs/readme/README.el.md) · [Lietuvių](docs/readme/README.lt.md) · [Latviešu](docs/readme/README.lv.md) · [Eesti](docs/readme/README.et.md) · [Suomi](docs/readme/README.fi.md) · [Svenska](docs/readme/README.sv.md) · [Norsk](docs/readme/README.nb.md) · [Dansk](docs/readme/README.da.md) · [Íslenska](docs/readme/README.is.md) · [Gaeilge](docs/readme/README.ga.md) · [Cymraeg](docs/readme/README.cy.md) · [Català](docs/readme/README.ca.md) · [Euskara](docs/readme/README.eu.md) · [Galego](docs/readme/README.gl.md) · [Malti](docs/readme/README.mt.md) · [Lëtzebuergesch](docs/readme/README.lb.md) · [Беларуская](docs/readme/README.be.md) · [ქართული](docs/readme/README.ka.md) · [Հայերեն](docs/readme/README.hy.md) · [Azərbaycan](docs/readme/README.az.md) · [Қазақша](docs/readme/README.kk.md) · [Монгол](docs/readme/README.mn.md) · [Türkçe](docs/readme/README.tr.md) · [עברית](docs/readme/README.he.md) · [العربية](docs/readme/README.ar.md) · [हिन्दी](docs/readme/README.hi.md) · [বাংলা](docs/readme/README.bn.md) · [ਪੰਜਾਬੀ](docs/readme/README.pa.md) · [ગુજરાતી](docs/readme/README.gu.md) · [मराठी](docs/readme/README.mr.md) · [தமிழ்](docs/readme/README.ta.md) · [తెలుగు](docs/readme/README.te.md) · [ಕನ್ನಡ](docs/readme/README.kn.md) · [മലയാളം](docs/readme/README.ml.md) · [ଓଡ଼ିଆ](docs/readme/README.or.md) · [অসমীয়া](docs/readme/README.as.md) · [සිංහල](docs/readme/README.si.md) · [नेपाली](docs/readme/README.ne.md) · [ไทย](docs/readme/README.th.md) · [Tiếng Việt](docs/readme/README.vi.md) · [Bahasa Indonesia](docs/readme/README.id.md) · [Bahasa Melayu](docs/readme/README.ms.md) · [Filipino](docs/readme/README.fil.md) · [မြန်မာ](docs/readme/README.my.md) · [ខ្មែរ](docs/readme/README.km.md) · [ລາວ](docs/readme/README.lo.md) · [简体中文](docs/readme/README.zh-Hans.md) · [繁體中文](docs/readme/README.zh-Hant.md) · [日本語](docs/readme/README.ja.md) · [한국어](docs/readme/README.ko.md) · [Kiswahili](docs/readme/README.sw.md) · [አማርኛ](docs/readme/README.am.md) · [Afrikaans](docs/readme/README.af.md) · [isiZulu](docs/readme/README.zu.md) · [isiXhosa](docs/readme/README.xh.md) · [Yorùbá](docs/readme/README.yo.md) · [Igbo](docs/readme/README.ig.md) · [Hausa](docs/readme/README.ha.md) · [Soomaali](docs/readme/README.so.md) · [Malagasy](docs/readme/README.mg.md) · [Kinyarwanda](docs/readme/README.rw.md) · [Te Reo Māori](docs/readme/README.mi.md) · [Kreyòl Ayisyen](docs/readme/README.ht.md) · [Runasimi](docs/readme/README.qu.md) · [Avañe'ẽ](docs/readme/README.gn.md)

</details>

Надбудова для Microsoft Excel, яка перетворює акордову цифровку, послідовності та знаки музичної форми в клітинках на **акордові сітки всередині клітинок** — із незалежним **Майстром 100% векторного PDF** (підтримка декількох діапазонів і взаємного вирівнювання), **85 мовами інтерфейсу** та **автооновленням**.

---

## Можливості

- **Вбудовування прямо в клітинки**: сітки замінюють текст всередині клітинок (`LocalImage` / *В клітинку*) з автоматичним резервним режимом OOXML.
- **Двосторонній режим Цифровка ⇄ Сітка**: вихідний текст, вибрані аплікатури, закріплення, інструмент і стрій зберігаються в `altText` зображення — можна будь-коли повернути текст, транспонувати прямо на сітках або змінити аплікатуру.
- **15 інструментів + довільний стрій**: 6/7/8-струнні гітари, гіталеле, укулеле, мандоліна, 4/5-струнне банджо, 4/5-струнний бас, домра, балалайка та 2-октавне фортепіано. Є редактор кожної струни окремо та зсув строю на ±½ тону.
- **Глобальна оптимізація переходів (алгоритм Вітербі)**: підбирає найзручнішу послідовність аплікатур по всьому виділеному діапазону в порядку читання обраної мови інтерфейсу (LTR / RTL), включно з першим акордом.
- **Великий палець (`0`) на 6-й струні**: опційне (увімкнене за замовчуванням) використання великого пальця на 6-й струні для зручних гітарних аплікатур (наприклад `D/F#`: `6→0`, `5–4` відкриті, `3→1`, `2→3`, `1→2`).
- **Суворий бас для слеш-акордів**: у `C/G`, `D/F#`, `Am/F#` бас-нота гарантовано є найнижчим звуком аплікатури.
- **Репризи, вольти, коди та сеньйо**: чисті векторні знаки (`|:`, `:|`, `:|:`, `x2`, `[1.]`, `[2.]`, `Segno`, `Coda`, `To Coda`, `D.S.`, `D.C.`, `Fine`). Рядки зі знаками зверху автоматично збільшуються, а сусідні акорди отримують прозорий відступ вгору — усі сітки на аркуші однакового розміру.
- **Майстер 100% векторного PDF із мультидіапазонами**: живе посторінкове прев’ю, 0% растру й JPEG-шумів, додавання **декількох діапазонів** на одну або різні сторінки, **вирівнювання діапазонів відносно один одного** та полів аркуша, усі стандарти ISO / US / ANSI / ARCH, розмір аркуша за виділеною областю, власні й комбіновані формати, поля з 4 боків, межі клітинок.
- **85 мов інтерфейсу**: автоматичний вибір за мовою **Excel**, за мовою **ОС** або **вручну** (з автоматичним переходом на англійську для непідтримуваних мов).
- **Автооновлення**: автоматична перевірка нових версій у фоні та оновлення одним кліком без повторного встановлення (для змін маніфесту — пряме посилання на інсталятор).
- **Вбудоване скасування (Undo)**: історія на 15 кроків із відновленням клітинок, висот рядків і ширин стовпців.

---

## Встановлення

Завантажте інсталятор для вашої ОС на сторінці [**GitHub Releases**](https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest).
Node.js, локальний сервер і права адміністратора **не потрібні**.

### Windows (Настільний Excel)

1. Завантажте **`ExcelChordDiagrams-Setup-win.exe`**.
2. Запустіть інсталятор (якщо Windows SmartScreen покаже попередження для непідписаного файлу: *Докладніше → Виконати в будь-якому разі*).
3. Перезапустіть Microsoft Excel.
4. Натисніть **Сітки акордів** на вкладці **Основне** (або *Вставлення → Надбудови → Надбудови розробника*).

**Видалення**: *Настройки Windows → Програми → Excel Chord Diagrams (Excel Add-in) → Видалити*.

### macOS (Настільний Excel)

1. Завантажте **`ExcelChordDiagrams-Installer-macos.dmg`**.
2. Відкрийте `.dmg`, натисніть правою кнопкою по **`Install Excel Chord Diagrams.app`** → **Відкрити**.
3. Перезапустіть Microsoft Excel.
4. Відкрийте **Вставлення → Надбудови → Мої надбудови** (або **Основне → Сітки акордів**).

**Видалення**: відкрийте `.dmg` і запустіть **`Uninstall Excel Chord Diagrams.app`** (або видаліть `~/Library/Containers/com.microsoft.Excel/Data/Documents/wef/excel-chord-diagrams.xml`) і перезапустіть Excel.

### Excel for the Web / Linux

1. Завантажте **`manifest.xml`** з останнього релізу (або напряму за посиланням `https://mykola-lyutenko.github.io/excel-chord-diagrams/manifest.xml`).
2. Відкрийте книгу в Excel у браузері.
3. Перейдіть у **Основне → Надбудови → Додаткові надбудови → Мої надбудови → Завантажити мою надбудову** та оберіть `manifest.xml`.

---

## Швидкий старт

1. Впишіть акорди або послідовності у клітинки Excel (один акорд чи кілька тактів в одній клітинці).
2. Відкрийте бічну панель **Сітки акордів** та оберіть інструмент і стрій.
3. Виділіть клітинки або всю таблицю (заголовки на кшталт `ВСТУП` чи `КУПЛЕТИ` ігноруються автоматично) та натисніть **«Перетворити виділення в сітки»**.
4. Натисніть на будь-яку клітинку з акордом, щоб змінити аплікатуру в **Інспекторі клітинки**, транспонуйте виділення (`-2`, `-1`, `+1`, `+2`) або натисніть **«Майстер векторного PDF»**.

---

## Синтаксис запису

### Акорди та послідовності

| Запис | Значення |
| --- | --- |
| `Am`, `C`, `G7`, `Cmaj9`, `Dsus4`, `F#m7b5`, `Bdim7` | Одиночний акорд (міжнародна нотація `B`/`Bb` за замовчуванням; європейська `H`/`B` у налаштуваннях) |
| `D/F#`, `C/G`, `Cadd9/E`, `Am/G` | Слеш-акорд (басова нота обов’язково знизу) |
| `Am F C G` або `\| Am \| F \| C \| G \|` | Послідовність в одній клітинці (`\|` малює пунктирну тактову риску) |

### Репризи, вольти, коди та навігація (міжнародна нотація)

| Запис | Що малюється |
| --- | --- |
| `\|:` / `:\|` / `:\|:` | Початок / кінець / подвійна реприза |
| `:\| x2` / `:\| ×3` / `:\| 4x` | Кінець репризи з кількістю повторів |
| `[1.]`, `[2.]`, `[1-2.]`, `1. Am7` | Дужка вольти над акордом |
| `Segno` або `𝄋` | Знак сеньйо |
| `Coda` або `𝄌` або `⊕` | Знак коди з підписом |
| `To Coda` / `al Coda` / `→ Coda` | Перехід на коду |
| `D.S.`, `D.S. al Coda`, `D.S. al Fine` | Повернення до сеньйо |
| `D.C.`, `D.C. al Coda`, `D.C. al Fine`, `Fine` | Повернення на початок і фінал |

Знаки працюють як **разом з акордами** (`Segno |: Cmaj9 C`, `[1.] Am7`, `G/B :| x2`, `G/B (To Coda)`), так і в **окремій клітинці** (`Coda`, `D.S. al Coda`, `|:`).

### Приклад таблиці композиції в Excel

| | A | B | C | D |
| --- | --- | --- | --- | --- |
| **1** | `ВСТУП` | | | |
| **2** | `G` | `D/F#` | `Cadd9/E` | `Dsus4 D` |
| **3** | `КУПЛЕТИ` | | | |
| **4** | `Segno \|: Cmaj9 C` | `Dsus4 D` | `G` | `G/B (To Coda)` |
| **5** | `[1.] Am7` | `C/G` | `D/F#` | `G/B :\| x2` |
| **6** | `[2.] Am7` | `C/G` | `B7sus4/F#` | `B7` |
| **7** | `Coda` | `Em7` | `G/D` | `G Fine` |

---

## Підтримувані інструменти

| Категорія | Інструменти |
| --- | --- |
| **Гітари** | Гітара 6 струн (Standard, Eb, D, Drop D, Double Drop D, Drop C, DADGAD, Open G/D/E), 7-струнна класична (Open G), 7-струнна електро, 8-струнна гітара, гіталеле |
| **Народні / малі** | Укулеле (High-G, Low-G, D-стрій, баритон), мандоліна / 4-струнна домра, 4-струнне тенор-банджо / бузукі, 5-струнне банджо, 3-струнна домра, 3-струнна балалайка |
| **Бас** | 4-струнна бас-гітара, 5-струнна бас-гітара |
| **Клавішні** | Фортепіано / синтезатор (плаваюча 2-октавна клавіатура з прив’язкою `C/F`, акорди до 5 нот у межах нони для 1 руки, точні обернення для слеш-акордів і голосоведення) |

У бічній панелі можна змінити стрій кожної струни окремо або зсунути весь стрій на ±½ тону.

---

## Майстер векторного PDF (Мультидіапазони)

Вбудований експорт Excel та *Microsoft Print to PDF* примусово перетискають зображення у JPEG із втратами, через що на лініях з’являються шуми.
**Майстер векторного PDF** формує **100% векторний PDF** напряму з SVG-примітивів і вбудованих шрифтів TrueType (жодного растру й жодного JPEG):

- **Декілька діапазонів на одній або різних сторінках**:
  - Кнопки **«+ Додати виділення»** та **«+ Додати аркуш»** додають нові блоки прямо з відкритої книги Excel на поточну або нову сторінку PDF.
  - Кожен діапазон має власне вирівнювання, масштаб, межі клітинок, тему та цільову сторінку.
- **Вирівнювання діапазонів відносно один одного**:
  - Коли на одній сторінці 2+ діапазони, доступне прив’язування до будь-якого іншого діапазону: **під**, **над**, **праворуч**, **ліворуч** або **накладання/вирівнювання осей**.
  - Вирівнювання по поперечній осі: **по початку**, **по центру**, **по кінцю** або **підігнати розмір під опорний**.
  - Налаштування відступу між діапазонами, точного зсуву `X / Y` та швидкі кнопки: **Стек вертикально**, **Поруч горизонтально**, **Розподілити верт. / гориз.**
- **Формати паперу**:
  - **За розміром виділеної області** (автоматично охоплює всі діапазони сторінки + поля)
  - **Усі стандарти ISO**: `A0–A10`, `B0–B10`, `C0–C10`, `RA0–RA4`, `SRA0–SRA4`
  - **Американські стандарти**: `US Letter`, `Legal`, `Tabloid/Ledger`, `Half Letter`, `Junior Legal`, `Executive`, `Government Letter`, `Folio`, `ANSI A–E`, `ARCH A–E / E1`
  - **Власні та комбіновані формати**: `мм / см / in / pt`, кратні аркуші (`A4×3`), стикування (`A4 + A5`), змішані осі та окремі формати для кожної сторінки
- **Поля, межі, вирівнювання**: поля з 4 боків, матриця `3×3` для кожного блоку, межі (без меж / тонка сітка / рамки Excel / сітка + рамки).

---

## Мова інтерфейсу та автооновлення

- **Джерело мови** (*Налаштування → Мова інтерфейсу*):
  - **За мовою Excel** (за замовчуванням), **За мовою ОС** або **Вручну** (85 мов).
  - Якщо мова Excel/ОС відсутня у списку, автоматично обирається англійська (`English`).
  - Якщо мова Excel/ОС визначена як російська, надбудова пропонує обрати **українську**, **англійську** або **мову країни користувача** (якщо вона є у списку).
- **Автооновлення** (*Налаштування → Автооновлення*):
  - Під час відкриття панелі плагін перевіряє `version.json` на GitHub Pages.
  - За наявності нової версії веб-частина оновлюється автоматично (або за кнопкою **«Оновити зараз»**); якщо змінився маніфест, пропонується завантаження нового інсталятора.

---

## Локальна розробка та випуск релізів

Потрібен **Node.js 20+**.

```bash
npm install
npm test              # Запуск усіх тестів Vitest
npm run dev           # Локальний HTTPS dev-сервер на https://localhost:3443
npm run build:pages   # Збірка статики для GitHub Pages + production manifest.xml + version.json
```

### Публікація нової версії

1. Оновіть версію в `package.json`, зробіть коміт і `git push` у `main` — GitHub Pages оновиться автоматично.
2. Створіть і відправте тег версії — GitHub Actions збере та опублікує в **GitHub Releases** файли `ExcelChordDiagrams-Setup-win.exe`, `ExcelChordDiagrams-Installer-macos.dmg`, `manifest.xml` та `SHA256SUMS.txt`:

```bash
git tag v1.2.0
git push origin v1.2.0
```

---

## Ліцензія

Код: [MIT License](LICENSE).
Вбудовані PDF-шрифти (`Liberation Sans`): [SIL Open Font License 1.1](assets/fonts/OFL.txt).
Студійні аудіосемпли: CC0 1.0 Public Domain та `jlearman.jRhodes3c` (CC BY 4.0) — див. [assets/samples/LICENSES.md](assets/samples/LICENSES.md).
