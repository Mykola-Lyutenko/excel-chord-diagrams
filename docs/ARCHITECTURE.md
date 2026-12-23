# Архітектура плагіна Excel «Excel Chord Diagrams» (Office.js) — Версія 2.0 (підтверджена PoC)

> [!IMPORTANT]
> Цю архітектуру оновлено за результатами **емпіричних тестів у реальному настільному Microsoft Excel (`16.0.20625.20232`, `ExcelApi 1.20`, `ImageCoercion 1.2`)**. Усі ключові механізми вставки в клітинку без бекенду перевірені на практиці.

---

## 1. Емпірично підтверджені технічні факти (Базис архітектури)

Перед фіксацією архітектури було проведено серію тестів безпосередньо в Excel:

| Тест | Механізм | Результат | Архітектурне рішення |
|---|---|---|---|
| **Тест 1** | Прямий `.svg` всередині OOXML `xl/richData/` | Excel відхилив файл (*«Видалений засіб: RichData»*, клітинка → `#ЗНАЧЕННЯ!`) | Всередині клітинки (`Place in Cell`) Excel приймає лише растр (`PNG`/`WEBP`/`JPG`). Внутрішній рендер: **векторний SVG → Hi-DPI Canvas PNG (`600×750 px`+, ~10–28 КБ)**. |
| **Тест 2D** | `LocalImageCellValue` через `range.valuesAsJson` | **Миттєво працює в поточній клітинці** (`< 1 с`, чітке зображення, без бекенду й тимчасових аркушів) | **Основний адаптер виводу (Tier 1)** для вбудовування сіток у клітинку. |
| **Тест 2A/2B/2C** | OOXML Tunneling (`JSZip` → `insertWorksheetsFromBase64` → `copyFrom(Values)` → видалення `_xcd_tmp`) | **Працює in-place (~1,4 с)**, `insertWorksheetsFromBase64` повністю зберігає `xl/richData/*` | **Автоматичний fallback (Tier 2)** для старіших збірок Excel (де є `ExcelApi 1.12`, але ще немає `LocalImageCellValue`). |
| **Тест 2E** | `Office.CoercionType.XmlSvg` | **Працює** (чистий векторний SVG, але поверх клітинок, лише Desktop Win/Mac) | **Опційний векторний режим (Tier 3)** для експорту/друку поверх сітки. |
| **Undo (`Ctrl+Z`)** | Перевірено на всіх тестах (2A–2F) | **Нативний `Ctrl+Z` Excel не відкочує програмну вставку зображень** | Обов'язкові модулі першого класу: **власний Rollback/Undo плагіна** та **двостороння конвертація `Цифровка ⇄ Сітка`** через збереження тексту в `altText`. |

---

## 2. Ключові вимоги до першої версії (v1)

- **Вставка прямо в цільову клітинку (In-Place Cell Replacement)**: зображення сітки замінює текст у тій самій клітинці, де був написаний одиночний акорд (`Am7`) або послідовність акордів (`Am F C G`, `| Am | F | C | G |`).
- **Недеструктивність через `altText`**: оригінальний запис акорду/послідовності та параметри аплікатури зберігаються в `altText` самої вбудованої картинки — це забезпечує повторне редагування, зміну аплікатур, транспонування та повне повернення тексту навіть після закриття й повторного відкриття `.xlsx`, копіювання клітинок або сортування!
- **Нульова залежність від бекенду**: 100% клієнтське виконання без відкриття нової книги та без перезаписування цілого аркуша.
- **Музичний скоуп (Мульти-інструментальний рушій + довільні строї)**:
  - **15 інструментів**: гітара 6-стр. (Standard, Eb, D Standard, Drop D/C, Double Drop D, DADGAD, Open G/D/E + довільний пострунний стрій), 7- та 8-струнні гітари (класична Open G й електро), гіталеле, укулеле (High-G / Low-G / баритон), мандоліна / 4-стр. домра, тенор-банджо / бузукі, 5-стр. банджо, бас-гітара 4/5 струн, 3-стр. домра, 3-стр. балалайка та **фортепіано / клавішні** (2-октавна клавіатура з оберненнями та Viterbi-голосоведенням).
  - **Універсальний CSP-солвер аплікатур (`voicingSolver.ts`)**: автоматично генерує ергономічні аплікатури (3–8 струн, баре, пальці `1–4`, баси слеш-акордів) для будь-якого нестандартного або власного строю.
  - Нотація за замовчуванням: **міжнародна (`B` = Сі, `Bb` = Сі-бемоль)** з опційним перемикачем на європейську (`H` / `B`) та автоматичною нормалізацією випадкової кирилиці (`Ам` → `Am`).

---

## 3. Загальна архітектура системи (Layered / Ports & Adapters)

Система складається з **чотирьох ізольованих шарів**. Музичне ядро (`src/chords/`) повністю відокремлене від Office.js і тестується юніт-тестами без запуску Excel.

```mermaid
flowchart TB
    subgraph UI["Шар інтерфейсу (UI Layer — src/taskpane & src/commands)"]
        Ribbon["Excel Ribbon (Швидка конвертація / Відновити текст / Панель)"]
        Taskpane["Taskpane UI (Керування, налаштування, діагностика)"]
        Inspector["Live Selection Inspector (Прев'ю SVG + вибір аплікатури)"]
    end

    subgraph App["Шар оркестрації (Application Services — src/app)"]
        Orch["Conversion Orchestrator (Цифровка ⇄ Сітка)"]
        Rollback["BatchRollbackManager (Власний Undo/Redo)"]
        TransposeSvc["In-Place Transposition Service"]
    end

    subgraph Domain["Музичне ядро (Pure Domain — src/chords)"]
        Parser["Lexer & Chord Parser (Intl B/Bb, кирилиця, послідовності)"]
        Transposer["Transposition & Capo Engine"]
        Voicings["Guitar Voicing Resolver (Curated DB + Fallback Solver)"]
        Optimizer["Progression Optimizer (Viterbi Global DP)"]
        SvgGen["SVG Renderer (Одиночна сітка + Горизонтальна стрічка)"]
        Raster["Canvas Hi-DPI PNG Rasterizer + LRU Cache"]
    end

    subgraph ExcelLayer["Інтеграція з Excel (Infrastructure — src/excel)"]
        Reader["Bidirectional Range Reader (Текст + LocalImage altText + Формули)"]
        AltCodec["AltText Metadata Codec"]
        OutputPort["IExcelOutputAdapter (Port + Auto-Capability Router)"]
        LocalImg["Tier 1: LocalImageOutputAdapter (valuesAsJson)"]
        OoxmlTunnel["Tier 2: OoxmlTunnelOutputAdapter (JSZip + insertWorksheetsFromBase64 + copyFrom)"]
        XmlSvg["Tier 3 (Opt): XmlSvgOutputAdapter (CoercionType.XmlSvg)"]
        ShapeImg["Tier 4 (Legacy): ShapeImageOutputAdapter (shapes.addImage)"]
        Settings["Workbook.settings + localStorage"]
    end

    Ribbon --> Orch
    Taskpane --> Orch
    Taskpane --> Rollback
    Taskpane --> TransposeSvc
    Inspector --> Reader
    Inspector --> Voicings
    Inspector --> SvgGen

    Orch --> Reader
    Orch --> Parser
    Orch --> Voicings
    Voicings --> Optimizer
    Orch --> Optimizer
    Orch --> SvgGen
    SvgGen --> Raster
    Orch --> OutputPort
    Orch --> Rollback
    TransposeSvc --> Reader
    TransposeSvc --> Transposer
    TransposeSvc --> Orch

    Reader --> AltCodec
    OutputPort --> LocalImg
    OutputPort --> OoxmlTunnel
    OutputPort -.-> XmlSvg
    OutputPort -.-> ShapeImg
    LocalImg --> AltCodec
    OoxmlTunnel --> AltCodec
    Orch --> Settings
```

---

## 4. Модель даних і протокол збереження метаданих у клітинці

### 4.1. Класи домену та метаданих

```mermaid
classDiagram
    class ChordSymbol {
        +string raw
        +number rootPitchClass
        +string rootName
        +string quality
        +string extension
        +string[] alterations
        +string[] addedTones
        +number bassPitchClass
        +string bassName
        +string canonicalKey
    }

    class ChordVoicing {
        +Array frets
        +number[] fingers
        +number baseFret
        +BarreSpan[] barres
        +string difficulty
        +number positionIndex
    }

    class CellChordPlan {
        +number rowOffset
        +number colOffset
        +string cellAddress
        +string rawText
        +ChordSymbol[] chords
        +number[] voicingIndices
        +boolean wasAlreadyDiagram
        +boolean hasFormula
    }

    class AltTextPayload {
        +string displayText
        +number schemaVersion
        +string rawText
        +number[] voicingIndices
        +string notation
        +string themeId
    }

    class RollbackSnapshot {
        +string batchId
        +string sheetId
        +string rangeAddress
        +CellBackup[] cells
        +RowHeightBackup[] rowHeights
        +number timestamp
    }

    CellChordPlan "1" --> "1..*" ChordSymbol : parses
    ChordSymbol "1" --> "1..*" ChordVoicing : resolves
    CellChordPlan "1" ..> "1" AltTextPayload : encoded in altText
    RollbackSnapshot "1" ..> "*" CellChordPlan : reverts
```

### 4.2. Кодування `altText` (`AltTextCodec`) — фундамент двосторонньої роботи

Оскільки зображення замінює текст у клітинці, **`altText` стає портативним носієм первинних даних**, який подорожує разом із клітинкою при `Ctrl+C`/`Ctrl+V`, вставці рядків, сортуванні, фільтрації й відкритті файлу на іншому комп'ютері.

**Формат `altText`** (дворядковий — зручний і для людини/читалок екрана, і для точного парсингу):
```text
Am | F | C | G
[xcd:v1|v=0,0,0,0|n=intl]
```
- **Рядок 1**: точний оригінальний текст клітинки (або очищена цифровка). Якщо користувач відкриє панель «Текст заміщення» в Excel, він одразу побачить знайомі акорди `Am | F | C | G`.
- **Рядок 2**: компактний машиночитаний маркер плагіна (`v1`, індекси обраних аплікатур для кожного акорду в клітинці `v=0,0,0,0`, нотація `n=intl`).

**Що це дає**:
1. **«Сітка → Цифровка» (Revert to Text)**: плагін читає `valuesAsJson`, знаходить клітинки `type === "LocalImage"`, декодує `rawText` із `altText` і повертає точний початковий текст у клітинку — працює навіть після закриття та повторного відкриття `.xlsx`!
2. **Оновлення вже перетворених клітинок**: змінили тему (світла → для друку), розмір шрифту чи номери пальців — виділили клітинки із сітками й натиснули «Оновити»: плагін прочитав акорди з `altText` і перерендерив їх із новими налаштуваннями.
3. **Live Selection Inspector для готових сіток**: клікнули на клітинку із сіткою `Am` → панель прочитала `altText` → показала перемикач аплікатур `< 1 / 5 >` → обрали баре на 5-му ладу → клітинка миттєво оновилася з `v=2` у `altText`.
4. **Транспонування готових сіток**: виділили діапазон із сітками → натиснули `+2 півтони` → акорди з `altText` транспонувалися (`Am → Bm`), і сітки миттєво перерендерилися in-place!
5. **Захист формул**: якщо клітинка містить формулу (`=IF(...)`), `Bidirectional Range Reader` бачить `formula.startsWith("=")` і за замовчуванням **попереджає в діагностиці та пропускає її**, щоб не знищити формулу заміною на `LocalImage` (з опцією примусової конвертації за бажанням користувача).

---

## 5. Детальна архітектура модулів

### 5.1. Парсер акордової цифровки (`src/chords/parser/`)

Конвеєр обробки тексту клітинки:
1. **Normalizer**:
   - Прибирає зайві пробіли, нерозривні пробіли (`\u00A0`), zero-width символи.
   - Замінює кириличні омогліфи всередині акордових токенів (`А→A`, `В→B`, `С→C`, `Е→E`, `Н→H`, `М→M`, `м→m`).
   - Нормалізує музичну типографіку (`♭→b`, `♯→#`, `°→dim`, `ø→m7b5`, `Δ→maj7`, `−`/`–`→`-`).
2. **Tokenizer & Cell Classifier**:
   - Розбиває клітинку на токени за роздільниками (`пробіл`, `|`, `,`, `;`, ` - `, `→`, перенос рядка `\n`).
   - Підтримує як **одиночний акорд** (`F#m7`, `Cadd9/E`), так і **послідовність акордів в одній клітинці** (`Am F C G`, `| Am7 | D9 | Gmaj7 |`).
   - Підтримує опційні інлайн-підказки позиції/аплікатури: `Am(5)` (позиція від 5-го ладу), `C [x32010]` (кастомна аплікатура).
   - **Захист від хибних спрацьовувань**: клітинка конвертується лише тоді, коли **всі** значущі токени клітинки валідно розбираються граматикою акордів (тому рядки типу `"Приспів 1"`, `"Куплет"`, `"A song about C"` ігноруються й залишаються текстом).
3. **Chord Grammar Parser**:
   - За замовчуванням працює в **міжнародній нотації (`intl`)**: `B` = 11 (Сі), `Bb` = 10 (Сі-бемоль).
   - Опційний режим **`eu_h`**: `H` = 11, `B` = 10.
   - Повертає канонічний `ChordSymbol` із ключем `canonicalKey` (наприклад, `C#min7/G#` і `C#-7/G#` → `1:m7/8`).

### 5.2. Рушій аплікатур для 6-струнної гітари (`src/chords/voicings/`)

- **Рівень 1 (v1 Core) — Кураторська база `guitarDb.ts`**:
  - Усі 12 тонік × основні якості (`maj`, `m`, `5`, `6`, `m6`, `7`, `m7`, `maj7`, `mMaj7`, `dim`, `dim7`, `m7b5`, `aug`, `sus2`, `sus4`, `7sus4`, `add9`, `madd9`, `9`, `m9`, `maj9`, `11`, `13`, `6/9`, альтерації `7b9`, `7#9`, `7b5`, `7#5`, популярні слеш-акорди).
  - По 3–5 практичних позицій на акорд (відкриті позиції + CAGED / стандартні баре форми E-типу й A-типу), щоб оптимізатор мав реальний простір для вибору найзручніших переходів.
  - Кожна аплікатура зберігає `frets`, `fingers`, `baseFret`, `barres`, `difficulty`, `handCenterFret`.
- **Рівень 2 (Fallback Solver — v1.1 / v2)**:
  - CSP-генератор аплікатур для рідкісних слеш-акордів і джазових альтерацій, яких немає в базі (пошук у вікні `maxFretSpan = 4` з ергономічним скорингом).

### 5.3. Глобальна оптимізація послідовностей акордів (`progressionOptimizer.ts` — Алгоритм Вітербі)

> [!IMPORTANT]
> **Чому «жадібний» підбір (від першого акорду) дає поганий результат?**
> Якщо зафіксувати перший акорд у базовому варіанті (наприклад, відкрита позиція на 1-му ладу), а потім підбирати наступні лише відносно попереднього, вся послідовність може потрапити в локальний мінімум із незручними стрибками по грифу (наприклад, у `D → F#m → Bm → G` або `A → C#m → F#m → B`).

**Архітектурне рішення — динамічне програмування (алгоритм Вітербі) по всій послідовності**:

Замість фіксації першого акорду оптимізатор будує направлений ациклічний граф (DAG) усіх кандидатів аплікатур $V(c_i)$ для кожного акорду $c_0, c_1, \dots, c_{n-1}$ і знаходить **глобально оптимальний шлях** із мінімальною сумарною вартістю:

$$J(v_0, v_1, \dots, v_{n-1}) = \sum_{i=0}^{n-1} \text{PlayabilityCost}(v_i) + \sum_{i=0}^{n-2} \text{TransitionCost}(v_i \to v_{i+1}) + \lambda_{\text{loop}} \cdot \text{TransitionCost}(v_{n-1} \to v_0)$$

- **Перший акорд $c_0$ оптимізується нарівні з усіма іншими** — алгоритм обирає для нього саме ту аплікатуру, яка робить максимально зручною **всю послідовність загалом**, а не лише перший такт.
- **Складові вартості вузла $\text{PlayabilityCost}(v_i)$**:
  - Складність самої аплікатури: `open` (`0.0`), `easy` (`0.5`), `barre` (`1.3`), `jazz` (`2.2`).
  - Легкий пріоритет звичних позицій (`0.2 * positionIndex`) при рівній вартості переходів.
  - Комфорт регістру грифа: штраф за високі позиції (`baseFret > 9`), якщо вони не дають помітної економії переходу.
- **Складові вартості переходу $\text{TransitionCost}(v_{i-1} \to v_i)$**:
  1. **Зміщення центру кисті** `|handCenter(v_i) - handCenter(v_{i-1})|` (обчислюється по затиснутих ладах; відкриті струни не «тягнуть» центр кисті).
  2. **Бонус за спільні («якірні») пальці / точки** (`anchorBonus`): якщо одна й та сама струна+лад утримуються в обох акордах (наприклад, `Am → C`, де вказівний на 2-й струні й середній на 4-й струні залишаються на місці, або `D → G` з 3-м пальцем на 2-й струні) — значна знижка вартості.
  3. **Середнє переміщення пальців (Fretboard Finger Distance)**: сумарна відстань перестановки пальців `1..4` по струнах і ладах.
  4. **Ковзання однакової форми баре (Same-Shape Slide Bonus)**: переміщення спорідненої баре-форми на 1–3 лади (наприклад, `F → G` або `Bm → C#m`) оцінюється помітно дешевше, ніж повна перебудова постановки кисті.
  5. **Штраф перемикання режиму (Open ↔ Barre)** при непотрібній зміні постановки руки.
  6. **М'яке замикання петлі** ($\lambda_{\text{loop}} \approx 0.25$, опційно): враховує повернення з останнього акорду прогресії на перший (типово для циклічних куплетів і приспівів).
- **Область дії та ручні перевизначення (Pinned Voicings)**:
  - Працює як **усередині однієї клітинки з послідовністю** (`| Am | F | C | G |`), так і **між сусідніми клітинками виділеного діапазону** в порядку читання (зліва направо, рядок за рядком).
  - Якщо користувач вручну зафіксував аплікатуру для якоїсь клітинки в Live Inspector (`pinnedVoicingIndex`), для цього кроку множина кандидатів звужується до одного елемента $V(c_k) = \{v_k^*\}$, і Вітербі автоматично перераховує оптимальний шлях для сусідніх акордів навколо зафіксованої точки!
- **Продуктивність**: складність $O(N \cdot K^2)$ (при $N = 100$ акордів і $K = 5$ аплікатур — лише ~2 500 операцій, час виконання **< 0,5 мс**).

### 5.4. Рендерер сіток і послідовностей (`src/chords/renderer/`)

1. **Векторний генератор `SvgChordRenderer`**:
   - **Режим одиночного акорду**: полотно `200×250` логічних одиниць (пропорція 4:5): назва акорду, відкриті/заглушені струни (`○`/`×`), верхній поріжок або індикатор ладу (`3fr`, `5fr`), 6 струн зі змінною товщиною, 4–5 ладів, точки пальців із номерами (`1–4`) або нотами, дуги/плашки баре, опційне підсвічування тоніки.
   - **Режим послідовності акордів в одній клітинці (Composite Strip)**:
     - Для `2–4` акордів у клітинці (наприклад `Am F C G`): генерує **єдину горизонтальну стрічку** `K` сіток із рівним відступом (і опційним тонким роздільником тактів, якщо в тексті були `|`).
     - Для `5+` акордів в одній клітинці: опційне **автоперенесення в 2 ряди** (сітка `ceil(K/2) × 2`), щоб діаграми залишалися читабельними без екстремального розтягування ширини колонки!
   - Усі текстові підписи проходять суворе XML-екранування (`&`, `<`, `>`, `"`, `'`).
   - Теми: `light` (білий фон), `print-bw` (контрастна ЧБ), `dark`, `transparent`.
2. **Hi-DPI Растеризатор `PngRasterizer` + `RenderCache` (LRU)**:
   - Рендерить SVG у `<canvas>` із коефіцієнтом **`dprScale = 3`** (`600×750 px` для одиночної сітки, пропорційно для стрічок; розмір одного PNG ~10–28 КБ — ідеальна чіткість при зумі й друці, перевірено в Тесті 2).
   - **LRU-кеш** (ключ: `hash(canonicalKeys + voicingIndices + renderConfig)`): однакові акорди й послідовності растеризуються **лише один раз**.

---

## 6. Багаторівневий адаптер виводу в Excel (`src/excel/`)

### 6.1. Автоматичний вибір стратегії (`OutputAdapterRouter`)

| Пріоритет | Адаптер | Як працює | Переваги / Обмеження |
|---|---|---|---|
| **Tier 1 (Основний)** | **`LocalImageOutputAdapter`** | Пише матрицю `{ type: "LocalImage", image: { type: "PNG", data }, altText }` через `range.valuesAsJson` | Найшвидший (`< 300 мс`), 100% in-place, працює батчем на цілий діапазон, підтримує `cachedUid`-дедуплікацію. Перевірено на ExcelApi 1.20. |
| **Tier 2 (In-Cell Fallback)** | **`OoxmlTunnelOutputAdapter`** | Збирає міні-`.xlsx` у пам'яті (`JSZip`) із `xl/richData/*` + `Text` (altText) → `insertWorksheetsFromBase64` → `copyFrom(Values)` у цільові клітинки → видаляє `_xcd_tmp` | 100% in-place без нової книги й перезапису аркуша! Автоматично підхоплює, якщо старіший Excel відхилить `LocalImageCellValue` (`~1,4 с`). Перевірено в Тесті 2A. |
| **Tier 3 (Опційний вектор)** | **`XmlSvgOutputAdapter`** | Вставляє чистий векторний SVG через `setSelectedDataAsync(..., XmlSvg)` поверх клітинки | Лише за явним вибором користувача («Вектор поверх клітинок»), лише Desktop Win/Mac. |
| **Tier 4 (Legacy Fallback)** | **`ShapeImageOutputAdapter`** | Вставляє Hi-DPI PNG через `shapes.addImage(base64)` з `Excel.Placement.oneCell` | Безпечна деградація для старих Excel або Excel Web, якщо жоден in-cell механізм недоступний. |

### 6.2. Конвеєр конвертації та оптимізація `cachedUid` (Sequence Diagram)

```mermaid
sequenceDiagram
    actor User as Користувач
    participant UI as Taskpane / Ribbon
    participant Orch as Conversion Orchestrator
    participant Core as Chord Engine + LRU Cache
    participant Rollback as BatchRollbackManager
    participant Excel as Excel Host (Office.js)

    User->>UI: Виділяє діапазон і натискає "У сітки"
    UI->>Orch: convertSelection(renderConfig)

    Note over Orch,Excel: Фаза 1 — Читання (1 context.sync)
    Orch->>Excel: Load range (values, formulas, valuesAsJson, address, rowHeights)
    Excel-->>Orch: Матриця тексту + наявні LocalImage (altText) + формули

    Note over Orch,Core: Фаза 2 — Обчислення (0 запитів до Excel)
    Orch->>Core: Parse cells (plain text або altText) -> Voicings -> SVG -> PNG (LRU Cache)
    Core-->>Orch: Список CellChordPlan + унікальні Base64 PNG + діагностика

    Note over Orch,Rollback: Збереження знімка для Plugin Undo
    Orch->>Rollback: pushSnapshot(previousValuesAsJson, previousRowHeights)

    Note over Orch,Excel: Фаза 3 — Запис in-place (1–2 context.sync)
    alt Tier 1: LocalImageOutputAdapter (основний)
        Orch->>Excel: Запис LocalImageCellValue (valuesAsJson + altText) батчем (+ автопідгін rowHeight)
        Excel-->>Orch: OK (з cachedUid для дедуплікації великих діапазонів)
    else Tier 2: OoxmlTunnelOutputAdapter (якщо LocalImage не підтримано)
        Orch->>Core: JSZip міні-.xlsx з унікальними сітками у _xcd_tmp
        Orch->>Excel: insertWorksheetsFromBase64 -> copyFrom(Values) по клітинках -> delete _xcd_tmp
        Excel-->>Orch: OK
    end

    Orch-->>UI: Звіт (конвертовано, пропущено, формули/одруківки)
    UI-->>User: Оновлені клітинки + кнопка "Скасувати останню дію"
```

> [!TIP]
> **Оптимізація для великих аркушів (`cachedUid` Deduplication)**:
> Якщо у виділенні 200 клітинок із 10 унікальними акордами, `LocalImageOutputAdapter` може:
> 1. У першому `sync` записати перші входження 10 унікальних акордів із `image: { type: "PNG", data: base64 }` і одразу завантажити їхні `valuesAsJson` (Excel повертає `image: { cachedUid: "{GUID}" }`).
> 2. У другому `sync` записати решту 190 клітинок, передаючи лише **`image: { cachedUid }`** без повторної передачі мегабайтів Base64 через IPC!
> А для малих діапазонів (`≤ 25` клітинок) усе летить в **одному `context.sync()`**!

### 6.3. Власний Undo (`BatchRollbackManager`)

Оскільки емпірично підтверджено, що **нативний `Ctrl+Z` Excel не працює після програмної вставки `LocalImage`**, `BatchRollbackManager` підтримує стек останніх **15 операцій** у межах сесії:
- Перед записом зберігає `sheetId`, `rangeAddress`, попередні `valuesAsJson` (тексти, числа або старі `LocalImage` із їхніми `cachedUid`!) та попередні `rowHeight` змінених рядків.
- Кнопка **«Скасувати останню дію»** у Taskpane (і на Ribbon) одним кліком повертає клітинки й висоту рядків у точний попередній стан.
- Крім сесійного Undo, для будь-якого збереженого файлу завжди доступна постійна кнопка **«Повернути текст акордів»** (на основі `altText`).

### 6.4. Автопідгін розміру клітинок (`LayoutCalculator`)

Оскільки `LocalImage` масштабується всередині клітинки згідно з її розмірами, маленька стандартна висота рядка (`15 pt`) зробить акордову сітку занадто дрібною.
- За замовчуванням увімкнено опцію **«Автопідгін висоти рядка»** (наприклад, підіймає висоту рядка до налаштованого мінімуму — `65–90 pt`, якщо поточна висота менша; ніколи не *зменшує* вже високі рядки).
- Для клітинок із послідовністю `K` акордів опційно розширює колонку пропорційно до `K`, щоб горизонтальна стрічка не стискалася.

---

## 7. Інтерфейс користувача (UI/UX)

### 7.1. Кнопки на стрічці Excel (Ribbon — вкладка «Основне»)
1. **«Сітки акордів»** — відкриває бокову панель (Taskpane).
2. **«У сітки»** — миттєва конвертація виділених клітинок (1 клік).
3. **«У текст»** — миттєве повернення тексту акордів із виділених сіток (читає `altText`).

### 7.2. Бокова панель (Taskpane)
1. **Live Selection Inspector** (підписаний на `worksheet.onSelectionChanged`):
   - Працює і на текстових клітинках (`Am7`), і на **вже перетворених клітинках із сітками** (декодує `altText`).
   - Показує векторний SVG-перегляд у реальному часі.
   - Для кожного акорду в клітинці (навіть у послідовності `Am F C G`) дозволяє вибрати альтернативну аплікатуру `< 1 / 5 >` і кнопкою **«Застосувати»** миттєво оновити цю клітинку.
2. **Пакетні дії**:
   - **«Перетворити виділення в сітки»**
   - **«Повернути цифровку (з `altText`)»**
   - **«Скасувати останню дію»** (кнопка Plugin Undo із лічильником кроків)
   - **Транспонування (`-1` / `+1` півтон)** — працює прямо поверх виділених клітинок (і текстових, і вже перетворених у сітки!).
3. **Налаштування**:
   - Нотація: `Міжнародна (B / Bb)` (за замовчуванням) | `Європейська (H / B)`.
   - Тема сітки (`Світла`, `ЧБ для друку`, `Темна`, `Прозора`), якість рендеру (`2x` / `3x`), показ номерів пальців / підсвічування тоніки, режим ліворукого гітариста, автопідгін висоти рядків.
   - Усі налаштування книги зберігаються у `Workbook.settings`.
4. **Діагностика**:
   - Список пропущених клітинок (формули, нерозпізнані токени на кшталт `Am99`) із клікабельним переходом на клітинку (`range.select()`).

---

## 8. Чиста структура проєкту та інфраструктура збірки

Після завершення PoC-етапу тимчасова папка `poc/` і тестові `.xlsx` видаляються, і репозиторій [excel-chord-diagrams](..) переходить на чисту структуру:

```text
excel-chord-diagrams/
├── manifest.xml                       # Офіційний маніфест Office Add-in (Ribbon + Taskpane)
├── package.json                       # Vite + TypeScript + Vitest + JSZip
├── tsconfig.json                      # TypeScript strict
├── vite.config.ts                     # HTTPS dev server (з dotnet dev-certs) + production build
├── assets/                            # Іконки для стрічки Excel (16, 32, 64, 80 px)
├── src/
│   ├── chords/                        # [Pure Domain — 0 залежностей від Office.js]
│   │   ├── types.ts                   # ChordSymbol, ChordVoicing, RenderConfig, CellChordPlan
│   │   ├── parser/
│   │   │   ├── normalizer.ts          # Очистка, кирилиця → латиниця, типографіка
│   │   │   ├── tokenizer.ts           # Одиночний акорд vs послідовність vs ігнорування тексту
│   │   │   └── chordParser.ts         # Граматика акордів (intl за замовчуванням + eu_h)
│   │   ├── voicings/
│   │   │   ├── guitarDb.ts            # Кураторська база 6-струнної гітари (EADGBE, 3–5 позицій)
│   │   │   ├── voicingResolver.ts     # Пошук, сортування та вибір позиції
│   │   │   ├── progressionOptimizer.ts # Алгоритм Вітербі (глобальна оптимізація переходів)
│   │   │   └── voicingSolver.ts       # [v1.1+] CSP-генератор для рідкісних/слеш-акордів
│   │   ├── transpose/
│   │   │   └── transposer.ts          # Транспонування ±N півтонів, енгармоніка
│   │   └── renderer/
│   │       ├── themes.ts              # Світла, ЧБ для друку, темна, прозора
│   │       ├── svgRenderer.ts         # Одиночна сітка + композитна стрічка послідовностей
│   │       ├── pngRasterizer.ts       # SVG → Canvas Hi-DPI PNG (Base64 + Uint8Array)
│   │       └── renderCache.ts         # LRU-кеш результатів растеризації
│   ├── excel/                         # [Infrastructure — Office.js]
│   │   ├── altTextCodec.ts            # Кодування/декодування метаданих у altText
│   │   ├── rangeReader.ts             # Двостороннє читання (текст + LocalImage + формули)
│   │   ├── layoutCalculator.ts        # Автопідгін висоти рядків і ширини колонок (pt)
│   │   ├── rollbackManager.ts         # Стек Plugin Undo (до 15 батч-операцій)
│   │   ├── settingsStore.ts           # Workbook.settings + localStorage
│   │   └── adapters/
│   │       ├── outputAdapter.ts       # Інтерфейс IExcelOutputAdapter + роутер можливостей
│   │       ├── localImageAdapter.ts   # Tier 1: LocalImageCellValue (+ cachedUid dedup)
│   │       ├── ooxmlTunnelAdapter.ts  # Tier 2: JSZip + insertWorksheetsFromBase64 + copyFrom
│   │       ├── xmlSvgAdapter.ts       # Tier 3: CoercionType.XmlSvg (опційний вектор)
│   │       └── shapeImageAdapter.ts   # Tier 4: shapes.addImage (legacy fallback)
│   ├── app/                           # [Application Services]
│   │   ├── conversionOrchestrator.ts  # Convert / Revert / Update / ApplyVoicing
│   │   └── transposeService.ts        # Транспонування тексту й готових сіток in-place
│   └── taskpane/                      # [UI Layer]
│       ├── taskpane.html
│       ├── main.ts
│       ├── styles.css
│       └── components/                # SelectionInspector, ActionBar, Settings, Diagnostics
└── tests/
    ├── unit/                          # Vitest: парсер, altTextCodec, транспонування, SVG
    └── integration/                   # Моки Office.js для Orchestrator, Rollback, Adapters
```

> [!NOTE]
> **Середовище розробки**: зараз на машині встановлено Python 3.11 та .NET 11 (і вже довірений локальний HTTPS-сертифікат `dotnet dev-certs`), але немає Node.js у `PATH`. Для повноцінної розробки на TypeScript + Vite + Vitest найкраще встановити Node.js LTS (наприклад, `winget install OpenJS.NodeJS.LTS`), або на старті можна працювати й без збирача на чистому модульному JS (ESM) + Python HTTPS-сервері — рішення залежить від того, чи комфортно встановити Node.js.

---

## 9. План реалізації

### Етап 1 — Каркас і музичне ядро (`src/chords/`)
1. Очистити `poc/` і тестові `.xlsx`, налаштувати збірку та `manifest.xml`.
2. Реалізувати парсер акордів і послідовностей (`normalizer`, `tokenizer`, `chordParser`) + набір юніт-тестів (міжнародна нотація, кирилиця, слеш-акорди, захист від тексту).
3. Сформувати кураторську базу аплікатур 6-струнної гітари (`guitarDb.ts`), `voicingResolver` та **Viterbi-оптимізатор послідовностей (`progressionOptimizer.ts`)**.
4. Реалізувати `SvgChordRenderer` (одиночні сітки + горизонтальні стрічки для послідовностей) і `PngRasterizer` + `RenderCache`.

### Етап 2 — Інтеграція з Excel (`src/excel/` і `src/app/`)
1. Реалізувати `AltTextCodec` та `Bidirectional RangeReader` (з виявленням формул).
2. Реалізувати `LocalImageOutputAdapter` (з `cachedUid`-дедуплікацією) + `OoxmlTunnelOutputAdapter` (з `Text` altText у `rdrichvaluestructure.xml`) + `OutputAdapterRouter`.
3. Реалізувати `ConversionOrchestrator` (`Convert`, `Revert to Text`, `Re-render`), `LayoutCalculator` (автопідгін рядків/колонок) і `BatchRollbackManager` (Plugin Undo).

### Етап 3 — Інтерфейс бокової панелі та полірування (`src/taskpane/`)
1. Реалізувати `Live Selection Inspector` (перемикання аплікатур прямо на готових сітках і текстових клітинках).
2. Додати інструмент транспонування (`-1` / `+1` півтон in-place), налаштування тем/відображення (`Workbook.settings`) і панель діагностики.
3. Тестування на реальних таблицях пісенників (поодинокі акорди, послідовності, об'єднані клітинки, копіювання/сортування, збереження й повторне відкриття `.xlsx`).
