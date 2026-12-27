# Архітектура плагіна Excel «Excel Chord Diagrams» (Office.js) — Версія 1.4.3

> [!IMPORTANT]
> Документ описує актуальну архітектуру релізу **`v1.4.3`**: вбудовування акордових сіток у клітинки Excel (підтверджено емпірично в настільному Excel `ExcelApi 1.20` / `ImageCoercion 1.2`), 100% векторний Майстер PDF (`src/pdf/`), локалізацію на 85 мов (`src/i18n/`) та клієнтську аудіопідсистему відтворення й експорту (`src/audio/`).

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

### 7.2. Бокова панель (Taskpane — 2 вкладки)
Бокова панель розділена на дві незалежні вкладки (**«Діаграми»** | **«Аудіо»**), щоб елементи відтворення не перевантажували екран створення сіток:

#### Вкладка 1 — «Діаграми» (`src/taskpane/main.ts`)
1. **Live Selection Inspector** (підписаний на `worksheet.onSelectionChanged`):
   - Працює і на текстових клітинках (`Am7`), і на **вже перетворених клітинках із сітками** (декодує `altText`).
   - Показує векторний SVG-перегляд у реальному часі.
   - Для кожного акорду в клітинці (навіть у послідовності `Am F C G`) дозволяє вибрати альтернативну аплікатуру `< 1 / 5 >` і кнопкою **«Застосувати»** миттєво оновити цю клітинку.
2. **Пакетні дії**:
   - **«Перетворити виділення в сітки»**, **«Повернути цифровку (з `altText`)»**, **«Скасувати останню дію»** (Plugin Undo на 15 кроків), **транспонування (`-2`, `-1`, `+1`, `+2`)** поверх тексту й готових сіток, **«Майстер векторного PDF»** (`src/taskpane/pdfStudio.ts`).
3. **Налаштування**:
   - Інструмент (15 інструментів) і довільний пострунний стрій / ±½ тону; великий палець `0` на 6-й струні; нотація `Міжнародна (B / Bb)` | `Європейська (H / B)`; тема, `dprScale`, номери пальців / підсвічування тоніки, режим ліворукого гітариста, автопідгін висоти рядків, вибір мови (85 мов: Excel / ОС / вручну) та автооновлення (`src/app/autoUpdater.ts`).
   - Усі налаштування зберігаються у `Workbook.settings` + `localStorage`.
4. **Діагностика**:
   - Список пропущених клітинок (формули, нерозпізнані токени на кшталт `Am99`) із клікабельним переходом (`range.select()`).

#### Вкладка 2 — «Аудіо» (`src/taskpane/audioPage.ts`)
- Зчитує виділені клітинки (`1 клітинка = 1 такт`) — готові діаграми з їхніми точними збереженими аплікатурами та строєм або звичайний акордовий текст.
- Керування транспортом (Play / Pause / Stop, цикл, метроном, темп `BPM`, розмір такту, вкл./викл. обліку знаків форми), підсвічування поточного такту та інтерактивний редактор тривалостей акордів усередині клітинки.
- Контекстні режими гри: для струнних (*Бій*, *Перебір*, *Одноразовий удар*, *Арпеджіо* + покрокові редактори патернів), для фортепіано (*Акорд*, *Арпеджіо*, *Перебір* — одноразово або циклічно з обраною тривалістю).
- Вибір одного з 10 вбудованих 48 кГц семплових банків (або синтезатора), 3 режими частоти дискретизації живого відтворення (*Авто 48 кГц*, *Системна*, *Ручна* з фолбеком) і блок офлайн-експорту в **WAV (16/24-bit)**, **MP3 (CBR)** та **MIDI**.

---

## 8. Актуальна структура проєкту

```text
excel-chord-diagrams/
├── manifest.xml                       # Dev-маніфест Office Add-in (localhost:3443)
├── package.json                       # Vite 6 + TypeScript + Vitest + JSZip + wasm-media-encoders
├── tsconfig.json                      # TypeScript strict
├── vite.config.ts                     # HTTPS dev server + production build
├── scripts/
│   ├── build-pages.mjs                # Production-збірка GitHub Pages + dist/manifest.xml + version.json
│   ├── generate-manifest.mjs          # Генерація production manifest.xml з версією з package.json
│   └── prepare-samples.mjs            # Підготовка 48 кГц семплових банків у assets/samples/
├── installers/                        # Windows (Inno Setup / install.ps1) та macOS (.dmg) інсталятори
├── assets/
│   ├── fonts/                         # Liberation Sans (TrueType для векторного PDF, OFL 1.1)
│   └── samples/                       # 10 студійних 48 кГц MP3-банків + LICENSES.md (~6,56 МБ)
├── docs/
│   ├── ARCHITECTURE.md                # Цей документ
│   └── readme/README.*.md             # 84 переклади документації (+ кореневий український README.md)
├── src/
│   ├── chords/                        # [Pure Domain — 0 залежностей від Office.js]
│   │   ├── types.ts                   # ChordSymbol, ChordVoicing, NavMarkKind, RenderConfig
│   │   ├── parser/
│   │   │   ├── normalizer.ts          # Очистка, кирилиця → латиниця, типографіка
│   │   │   ├── notationMarks.ts       # Репризи, вольти [1-2.]/[3.], Segno, Coda, D.S./D.C. con rep., Fine
│   │   │   ├── tokenizer.ts           # Одиночний акорд vs послідовність vs standalone notation
│   │   │   └── chordParser.ts         # Граматика акордів (intl за замовчуванням + eu_h)
│   │   ├── voicings/
│   │   │   ├── chordFormulas.ts       # Інтервальні формули акордів
│   │   │   ├── instruments.ts         # 15 інструментів і пресети строїв
│   │   │   ├── guitarDb.ts            # Кураторська база 6-струнної гітари (у т.ч. великий палець 0)
│   │   │   ├── ukuleleDb.ts           # Кураторська база укулеле
│   │   │   ├── pianoVoicings.ts       # 2-октавна плаваюча клавіатура (C/F), 1-ручні обернення
│   │   │   ├── voicingSolver.ts       # Універсальний CSP-генератор аплікатур для довільних строїв
│   │   │   ├── voicingResolver.ts     # Пошук, суворий слеш-бас, сортування та вибір позиції
│   │   │   └── progressionOptimizer.ts # Алгоритм Вітербі (LTR / RTL глобальна оптимізація)
│   │   ├── transpose/
│   │   │   └── transposer.ts          # Транспонування ±N півтонів зі збереженням знаків форми
│   │   └── renderer/
│   │       ├── themes.ts              # Світла, ЧБ для друку, темна, прозора
│   │       ├── notationSvg.ts         # Чистий векторний рендер реприз, вольт, Coda/Segno/D.S. con rep.
│   │       ├── svgRenderer.ts         # Одиночна сітка + композитна стрічка послідовностей
│   │       ├── pngRasterizer.ts       # SVG → Canvas Hi-DPI PNG (Base64 + Uint8Array)
│   │       └── renderCache.ts         # LRU-кеш результатів растеризації
│   ├── audio/                         # [Audio Playback & Export Subsystem — v1.3.0+]
│   │   ├── types.ts                   # AudioPlaybackSettings, ScoreMeasure, Strum/Pick/Piano patterns
│   │   ├── scoreExtractor.ts          # Зчитування ReadRangeSnapshot / сітки у масив тактів (1 клітинка = 1 такт)
│   │   ├── formUnroller.ts            # Розгортання реприз, вкладених/багатоваріантних вольт, D.S./D.C. con rep., Coda
│   │   ├── timingEngine.ts            # Метр, PPQ (480 тіків/чверть), кастомний розподіл тривалостей у такті
│   │   ├── patternPresets.ts          # Вбудовані патерни бою, перебору та фортепіанного акомпанементу
│   │   ├── patternCompiler.ts         # Компіляція тактів у MIDI-подібні нотні події з humanize і voice-stealing
│   │   ├── voicingToPitches.ts        # Перетворення ChordVoicing + tuningMidi у точні MIDI-ноти й ролі струн
│   │   ├── engine/
│   │   │   ├── sampleCatalog.ts       # Каталог 10 студійних 48 кГц банків і мапінг на 15 інструментів
│   │   │   ├── sampleLoader.ts        # Ліниве завантаження, декодування та LRU-кеш AudioBuffer
│   │   │   ├── webAudioSampler.ts     # Мультисемплер із pitch-shift, ADSR-огинаючими, пулом StereoPannerNode та демпфуванням
│   │   │   ├── fallbackSynth.ts       # Нульово-латентний резервний синтезатор (Karplus-Strong / FM)
│   │   │   ├── livePlayer.ts          # Look-ahead Web Audio планувальник + 3 режими частоти дискретизації
│   │   │   └── offlineRenderer.ts     # Прямий O(N) Float32 мікшер + стерео-ревербератор Freeverb і лімітер для експорту PCM
│   │   └── exporters/
│   │       ├── wavEncoder.ts          # Стерео WAV (16-bit / 24-bit PCM)
│   │       ├── mp3Encoder.ts          # Стерео MP3 CBR (128–320 kbps через WASM libmp3lame / wasm-media-encoders)
│   │       ├── midiEncoder.ts         # Standard MIDI File Type 1 (.mid) із темпом і розміром такту
│   │       └── audioFileSaver.ts      # Збереження файлів у браузері / Excel WebView2
│   ├── pdf/                           # [100% Vector Multi-Range PDF Studio]
│   │   ├── excelPdfReader.ts          # Зчитування діапазонів, меж і стилів Excel
│   │   ├── paperFormats.ts            # ISO, US, ANSI, ARCH, fit-to-selection, комбіновані формати
│   │   ├── pdfFonts.ts                # Вбудовування шрифтів Liberation Sans (UTF-8 / кирилиця)
│   │   ├── svgToPdfVector.ts          # Пряма трансляція SVG-примітивів у векторні команди PDF
│   │   └── vectorPdfExporter.ts       # Мультидіапазонна верстка й взаємне вирівнювання сторінок
│   ├── i18n/                          # [85-language Localization]
│   │   ├── languages.ts               # Метадані 85 мов (LTR / RTL, fallback-політика)
│   │   ├── index.ts                   # Автовибір (Excel / ОС / вручну) + динамічне завантаження локалей
│   │   └── locales/*.json             # 85 JSON-словників зі 100% паритетом ключів
│   ├── excel/                         # [Infrastructure — Office.js]
│   │   ├── altTextCodec.ts            # Кодування/декодування метаданих у altText
│   │   ├── rangeReader.ts             # Двостороннє читання (текст + LocalImage + формули)
│   │   ├── layoutCalculator.ts        # Автопідгін висоти рядків і ширини колонок (pt)
│   │   ├── rollbackManager.ts         # Стек Plugin Undo (до 15 батч-операцій)
│   │   ├── settingsStore.ts           # Workbook.settings + localStorage (у т.ч. аудіо-перевизначення тактів)
│   │   └── adapters/                  # LocalImage (Tier 1), OOXML Tunnel (Tier 2), XmlSvg (Tier 3), Shape (Tier 4)
│   ├── app/
│   │   ├── conversionOrchestrator.ts  # Convert / Revert / Update / ApplyVoicing / Transpose
│   │   └── autoUpdater.ts             # Перевірка version.json на GitHub Pages
│   └── taskpane/
│       ├── taskpane.html / styles.css # Двовкладковий Taskpane (Діаграми | Аудіо)
│       ├── main.ts                    # Контролер вкладки «Діаграми»
│       ├── audioPage.ts               # Контролер вкладки «Аудіо»
│       └── pdf-studio.html / pdfStudio.ts / pdfStudio.css # Майстер векторного PDF
└── tests/
    ├── unit/                          # 15 файлів Vitest (парсер, вольти, оптимізатор, PDF, i18n, аудіо)
    └── integration/                   # Інтеграційні тести Conversion Orchestrator
```

---

## 9. Підсистема аудіовідтворення та експорту (`src/audio/`, v1.3.0–v1.4.3)

### 9.1. Конвеєр обробки звуку

```mermaid
flowchart LR
    Range["Excel Range / Snapshot"] --> Extract["scoreExtractor.ts<br/>(1 клітинка = 1 такт)"]
    Extract --> Unroll["formUnroller.ts<br/>(репризи, вольти, D.S. con rep., Coda)"]
    Unroll --> Timing["timingEngine.ts<br/>(метр, BPM, кастомні долі)"]
    Timing --> Compile["patternCompiler.ts + voicingToPitches.ts<br/>(бій / перебір / фортепіано → NoteEvent[])"]
    Compile --> Live["livePlayer.ts<br/>(Web Audio + 3 режими Fs)"]
    Compile --> Offline["offlineRenderer.ts<br/>(Stereo Float32 PCM)"]
    Live --> Sampler["webAudioSampler.ts<br/>(10 банків 48 кГц / fallbackSynth)"]
    Offline --> Sampler
    Offline --> Wav["wavEncoder.ts<br/>(16 / 24-bit WAV)"]
    Offline --> Mp3["mp3Encoder.ts<br/>(CBR MP3 / WASM libmp3lame)"]
    Compile --> Midi["midiEncoder.ts<br/>(SMF Type 1 .mid)"]
```

### 9.2. Розгортання музичної форми (`formUnroller.ts`)
- Підтримує повний набір класичних повторів і переходів: `|:`, `:|`, `:|:`, `:| xN`, `Segno`, `Coda`, `To Coda`, `Fine`, `D.S.`, `D.C.`, а з `v1.3.1` — також **`D.S. con rep.`** / **`D.C. con rep.`** (включно з `al Coda` / `al Fine`), **вкладені та багатоваріантні вольти** (`[1-2.]`, `[1.]`, `[2.] :|`, `[3.]`), паузи `N.C.` і повтори такту `%` / `𝄎`.
- При виході з повторюваного розділу через `D.S. con rep.` (наприклад із 1-ї вольти приспіву назад до `Segno` куплету) рушій скидає лічильники внутрішніх реприз у пройденому діапазоні та зберігає відкладений номер наступного проходу (`pendingPassOnReentry`), щоб при повторному вході у приспів коректно перейти на `[2.]`, а після `[2.] :|` — на `[3.]`.
- Захист від нескінченних циклів обмежує розгортання лімітом `MAX_UNROLLED_MEASURES = 500`.

### 9.3. Семплові банки (48 кГц) і керування частотою дискретизації
- **10 вбудованих 48 кГц MP3-банків** (`assets/samples/`, загалом ~6,56 МБ, CC0-1.0 та CC BY 4.0 — див. `assets/samples/LICENSES.md`): сталеві й нейлонові акустичні гітари, електрогітара (clean), укулеле, акустичний та електробас, концертний рояль, електропіано (Rhodes), арфа/щипкові. Завантажуються ліниво за вимогою.
- **3 режими частоти дискретизації живого відтворення** (`livePlayer.ts`):
  1. **`auto` (за замовчуванням)** — запитує `AudioContext({ sampleRate: 48000 })` із прозорим фолбеком на системну частоту драйвера ОС, якщо браузер/драйвер не підтримує 48 кГц.
  2. **`system`** — використовує нативну частоту аудіодрайвера ОС (`new AudioContext()`).
  3. **`manual`** — дозволяє обрати частоту вручну (`22050 / 44100 / 48000 / 88200 / 96000 Гц`) із тим самим безпечним фолбеком на системну частоту у разі відхилення драйвером.
- **Офлайн-експорт** має незалежний вибір частоти дискретизації (`44.1 / 48 / 96 кГц` для WAV 16/24-bit; `44.1 / 48 кГц` і `128–320 kbps` для MP3; незалежний від частоти дискретизації експорт `.mid`).

---

## 10. Історія еволюції версій

- **v1.0**: базове ядро конвертації `Цифровка ⇄ Сітка` (`LocalImage` + `OOXML Tunnel`), кураторська база 6-струнної гітари, Вітербі-оптимізація, транспонування, Plugin Undo.
- **v1.1**: 15 інструментів + довільні строї (CSP-солвер), фортепіано з плаваючою 2-октавною клавіатурою `C/F`, суворий слеш-бас, репризи/вольти/коди, великий палець `0` на 6-й струні.
- **v1.2**: 100% векторний Майстер PDF із мультидіапазонами та взаємним вирівнюванням, 85 мов інтерфейсу (LTR / RTL), автооновлення, інсталятори Windows `.exe` та macOS `.dmg`.
- **v1.3.0**: друга вкладка «Аудіо», 10 студійних 48 кГц семплових банків, режими гри для струнних і фортепіано, налаштовуваний метр і тривалості акордів, 3 режими частоти дискретизації, офлайн-експорт WAV / MP3 / MIDI.
- **v1.3.1**: підтримка `D.S. con rep.` / `D.C. con rep.` (парсинг, SVG-бейджі, розгортання форми) та багатоваріантних/вкладених вольт (`[1-2.] / [1.] / [2.] :| / [3.]`).
- **v1.4.0**: єдина по-клітинкова модель аудіоналаштувань (видалено дублюючу картку «Тривалості в клітинці»; «Темп і розмір такту» та «Спосіб виконання» застосовуються до виділених клітинок із збереженням індивідуальних параметрів кожного такту та MIDI tempo map), а також повторення з обраною тривалістю для струнних режимів «Удар» та «Арпеджіо».
- **v1.4.1**: нормальна модель пресетів патернів (локальні чернетки `inline*Pattern` без автостворення дублікатів + явні інлайн-дії збереження, оновлення, перейменування та видалення пресетів зі збереженням локальної чернетки на клітинках).
- **v1.4.2**: перехід із JS-кодека `lamejs` на WebAssembly C `libmp3lame` (`wasm-media-encoders`, ~10× швидше кодування MP3 з асинхронним прогресом), пул спільних стерео-шин `StereoPannerNode` за квантованим панорамуванням без втрати стереокартини, а також анімований прогрес-бар (0–100%) і статус експорту безпосередньо під кнопкою «Створити аудіофайл».
- **v1.4.3**: заміна повільного $O(T^2)$ графа `OfflineAudioContext` на прямий $O(N)$ `Float32Array` поліфонічний мікшер + студійний стерео-ревербератор (Freeverb) і м'який лімітер (~200× швидший рендеринг: ~14 с на повний 8-хвилинний 48 кГц MP3 замість >10 хв) із кешуванням декодованих семплів по частоті; додано 1-тактовий відлік у експорт WAV/MP3/MIDI (синхронізований чекбокс), миттєве відкриття діалогу «Зберегти як» при кліку (до старту рендерингу), поле редагування назви файлу та автоматичне включення назви книги Excel у ім'я файлу (синхронізовано 85 локалей).
