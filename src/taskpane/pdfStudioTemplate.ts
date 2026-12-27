/**
 * Shared HTML template for the Vector PDF Studio UI.
 * Used by both `src/taskpane/pdf-studio.html` (Excel Add-in dialog & standalone page)
 * and the embedded PDF tab of the Web/PWA Studio (`index.html`).
 */
export function createPdfStudioMarkup(): string {
  return `
    <!-- Top Bar -->
    <header class="topbar">
      <div class="topbar-main">
        <div class="topbar-brand">
          <span class="ui-ico ui-ico-lg topbar-icon" data-icon="file-pdf"></span>
          <div class="topbar-brand-text">
            <div class="topbar-title" data-i18n="studio.title">Майстер векторного PDF</div>
            <div id="studio-stats" class="topbar-sub" data-i18n="studio.loading">Завантаження...</div>
          </div>
        </div>

        <div class="topbar-tools">
          <div class="topbar-preview-controls">
            <label class="inline-check">
              <input id="opt-show-guides" type="checkbox" checked />
              <span data-i18n="studio.guides">Лінії полів</span>
            </label>

            <select id="opt-preview-zoom" class="zoom-select">
              <option value="fit" data-i18n="studio.zoomFit">Підігнати</option>
              <option value="0.5">50%</option>
              <option value="0.75">75%</option>
              <option value="1">100%</option>
              <option value="1.25">125%</option>
              <option value="1.5">150%</option>
            </select>
          </div>

          <div class="topbar-actions">
            <button id="btn-studio-print" class="btn btn-sec" type="button" data-i18n-title="studio.print">
              <span class="ui-ico" data-icon="printer"></span> <span class="btn-print-label" data-i18n="studio.print">Друк</span>
            </button>
            <button id="btn-studio-save" class="btn btn-primary" type="button" data-i18n-title="studio.savePdf">
              <span class="ui-ico" data-icon="download"></span> <span class="btn-save-full" data-i18n="studio.savePdf">Зберегти векторний PDF</span><span class="btn-save-short">PDF</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Mobile View Switcher (visible on <= 860px) -->
      <div class="mobile-view-tabs" role="tablist">
        <button id="btn-mobile-tab-settings" class="mobile-view-tab active" type="button" role="tab" aria-selected="true">
          <span class="ui-ico" data-icon="settings"></span> <span data-i18n="studio.mobileSettings">Налаштування</span>
        </button>
        <button id="btn-mobile-tab-preview" class="mobile-view-tab" type="button" role="tab" aria-selected="false">
          <span class="ui-ico" data-icon="eye"></span> <span data-i18n="studio.mobilePreview">Прев’ю</span>
          <span id="studio-pages-badge" class="mobile-tab-badge">1</span>
        </button>
      </div>
    </header>

    <div id="studio-status" class="studio-status hidden" role="status" aria-live="polite"></div>

    <!-- Main Split Workspace -->
    <div class="studio-body">
      <!-- Left Settings Sidebar -->
      <aside class="controls-panel">
        <!-- 1. Multi-Range Composer -->
        <section class="ctrl-section">
          <div class="sec-title" data-i18n="studio.secRanges">1. Діапазони на сторінках</div>

          <div class="range-add-row">
            <button id="btn-add-selection" class="btn btn-sec btn-small" type="button" data-i18n="studio.addSelection" data-i18n-title="studio.addSelectionTitle">+ Додати виділення</button>
            <button id="btn-add-sheet" class="btn btn-sec btn-small" type="button" data-i18n="studio.addSheet" data-i18n-title="studio.addSheetTitle">+ Додати аркуш</button>
          </div>

          <div id="st-ranges-list" class="ranges-list"></div>

          <!-- Quick arrange buttons when >= 2 ranges share the active range's page -->
          <div id="st-quick-arrange" class="quick-arrange hidden">
            <span class="sub-label" data-i18n="studio.quickArrange">Швидке розташування на сторінці</span>
            <div class="arrange-grid">
              <button id="btn-arr-stack-v" class="chip-btn" type="button" data-i18n="studio.stackVert">Стек вертикально</button>
              <button id="btn-arr-stack-h" class="chip-btn" type="button" data-i18n="studio.stackHoriz">Поруч горизонтально</button>
              <button id="btn-arr-dist-v" class="chip-btn" type="button" data-i18n="studio.distVert">Розподілити верт.</button>
              <button id="btn-arr-dist-h" class="chip-btn" type="button" data-i18n="studio.distHoriz">Розподілити гориз.</button>
            </div>
          </div>

          <!-- Per-Range Inspector -->
          <div id="st-range-inspector" class="range-inspector">
            <div class="sub-title" data-i18n="studio.rangeProps">Параметри вибраного діапазону</div>

            <div class="two-col">
              <label class="mini-field">
                <span data-i18n="studio.rangeLabel">Назва блоку</span>
                <input id="rng-label" type="text" />
              </label>
              <label class="mini-field">
                <span data-i18n="studio.rangePage">Сторінка</span>
                <select id="rng-page"></select>
              </label>
            </div>

            <!-- Alignment target: Page vs Another Range on the same page -->
            <label class="field-label">
              <span data-i18n="studio.alignRelativeTo">Вирівнювати відносно</span>
              <select id="rng-align-target" class="full-select">
                <option value="page" data-i18n="studio.alignToPage">Полів сторінки</option>
                <option value="range" data-i18n="studio.alignToRange">Іншого діапазону на цій сторінці</option>
              </select>
            </label>

            <!-- Relative-to-Range Controls -->
            <div id="rng-rel-box" class="rel-box hidden">
              <label class="field-label">
                <span data-i18n="studio.anchorRange">Опорний діапазон</span>
                <select id="rng-anchor" class="full-select"></select>
              </label>
              <label class="field-label">
                <span data-i18n="studio.relation">Розташування</span>
                <select id="rng-relation" class="full-select">
                  <option value="below" data-i18n="studio.relBelow">Під діапазоном</option>
                  <option value="above" data-i18n="studio.relAbove">Над діапазоном</option>
                  <option value="right_of" data-i18n="studio.relRight">Праворуч від діапазону</option>
                  <option value="left_of" data-i18n="studio.relLeft">Ліворуч від діапазону</option>
                  <option value="align_only" data-i18n="studio.relAlignOnly">Накладання / лише вирівнювання осей</option>
                </select>
              </label>
              <label id="rng-cross-row" class="field-label">
                <span data-i18n="studio.crossAlign">Вирівнювання по осі</span>
                <select id="rng-cross" class="full-select">
                  <option value="start" data-i18n="studio.crossStart">По початку (лівий / верхній край)</option>
                  <option value="center" data-i18n="studio.crossCenter">По центру</option>
                  <option value="end" data-i18n="studio.crossEnd">По кінцю (правий / нижній край)</option>
                  <option value="match_size" data-i18n="studio.crossMatch">Підігнати розмір під опорний</option>
                </select>
              </label>
              <div id="rng-gap-row" class="two-col">
                <label class="mini-field">
                  <span data-i18n="studio.gap">Відступ між діапазонами</span>
                  <input id="rng-gap" type="number" min="-100" max="300" step="1" value="6" />
                </label>
                <label class="mini-field">
                  <span data-i18n="studio.unit">Од.</span>
                  <select id="rng-gap-unit">
                    <option value="mm">мм</option>
                    <option value="cm">см</option>
                    <option value="in">in</option>
                    <option value="pt">pt</option>
                  </select>
                </label>
              </div>
            </div>

            <!-- 3x3 Alignment Matrix (for Page alignment OR align_only relative axes) -->
            <div id="st-align-block" class="align-block">
              <div class="align-info">
                <span class="sub-label" data-i18n="studio.alignOnSheet">Вирівнювання на аркуші</span>
                <div id="st-align-label" class="ctrl-hint">—</div>
              </div>
              <div class="align-matrix" id="st-align-matrix" role="group">
                <button type="button" class="align-cell" data-h="left" data-v="top">↖</button>
                <button type="button" class="align-cell" data-h="center" data-v="top">↑</button>
                <button type="button" class="align-cell" data-h="right" data-v="top">↗</button>
                <button type="button" class="align-cell" data-h="left" data-v="center">←</button>
                <button type="button" class="align-cell" data-h="center" data-v="center">•</button>
                <button type="button" class="align-cell" data-h="right" data-v="center">→</button>
                <button type="button" class="align-cell" data-h="left" data-v="bottom">↙</button>
                <button type="button" class="align-cell" data-h="center" data-v="bottom">↓</button>
                <button type="button" class="align-cell" data-h="right" data-v="bottom">↘</button>
              </div>
            </div>

            <!-- Fine X/Y Offset & Per-Range Overrides -->
            <div class="two-col">
              <label class="mini-field">
                <span data-i18n="studio.offsetX">Зсув X</span>
                <input id="rng-off-x" type="number" min="-500" max="500" step="1" value="0" />
              </label>
              <label class="mini-field">
                <span data-i18n="studio.offsetY">Зсув Y</span>
                <input id="rng-off-y" type="number" min="-500" max="500" step="1" value="0" />
              </label>
            </div>

            <div class="two-col">
              <label class="mini-field">
                <span data-i18n="studio.scaleLabel">Масштабування</span>
                <select id="rng-scale-mode">
                  <option value="inherit" data-i18n="studio.inherit">Як у документі</option>
                  <option value="fit_width" data-i18n="studio.scaleFitW">Вписати ширину</option>
                  <option value="fill_width" data-i18n="studio.scaleFillW">На всю ширину</option>
                  <option value="fit_page" data-i18n="studio.scaleFitPage">На 1 сторінку</option>
                  <option value="custom" data-i18n="studio.scaleCustom">Власний (%)</option>
                </select>
              </label>
              <label class="mini-field">
                <span data-i18n="label.pdfBorders">Межі клітинок</span>
                <select id="rng-border-mode">
                  <option value="inherit" data-i18n="studio.inherit">Як у документі</option>
                  <option value="none" data-i18n="borders.none">Не друкувати</option>
                  <option value="gridlines" data-i18n="borders.gridlines">Тонка сітка</option>
                  <option value="excel" data-i18n="borders.excel">Рамки Excel</option>
                  <option value="both" data-i18n="borders.both">Сітка + рамки</option>
                </select>
              </label>
            </div>

            <div id="rng-custom-scale-wrap" class="scale-slider-row hidden">
              <input id="rng-scale-range" type="range" min="25" max="250" step="5" value="100" />
              <div class="scale-num-box">
                <input id="rng-scale-num" type="number" min="25" max="300" step="5" value="100" />
                <span>%</span>
              </div>
            </div>
          </div>
        </section>

        <!-- 2. Paper Format -->
        <section class="ctrl-section">
          <div class="sec-title" data-i18n="studio.secPaper">2. Формат паперу</div>
          <div class="mode-tabs" id="st-paper-mode-tabs">
            <button type="button" class="mode-tab" data-mode="content" data-i18n="studio.modeContent">За виділенням</button>
            <button type="button" class="mode-tab active" data-mode="standard" data-i18n="studio.modeStandard">Стандарт</button>
            <button type="button" class="mode-tab" data-mode="custom" data-i18n="studio.modeCustom">Власний</button>
            <button type="button" class="mode-tab" data-mode="combined" data-i18n="studio.modeCombined">Комбінований</button>
          </div>

          <div id="pane-paper-content" class="paper-subpane hidden">
            <div class="ctrl-hint" data-i18n="studio.contentHint">
              Розмір аркуша PDF визначається автоматично точно за габаритами всіх діапазонів сторінки плюс задані поля.
            </div>
          </div>

          <div id="pane-paper-standard" class="paper-subpane">
            <label class="field-label">
              <span data-i18n="studio.stdLabel">Стандарт (ISO / US / ANSI / ARCH)</span>
              <select id="st-std-format" class="full-select"></select>
            </label>
            <div class="orient-row">
              <button type="button" class="orient-btn active" id="st-orient-p" data-orient="portrait"><span class="ui-ico ui-ico-sm" data-icon="portrait"></span> <span data-i18n="studio.portrait">Книжкова</span></button>
              <button type="button" class="orient-btn" id="st-orient-l" data-orient="landscape"><span class="ui-ico ui-ico-sm" data-icon="landscape"></span> <span data-i18n="studio.landscape">Альбомна</span></button>
            </div>
          </div>

          <div id="pane-paper-custom" class="paper-subpane hidden">
            <div class="custom-size-row">
              <label class="mini-field">
                <span data-i18n="studio.width">Ширина</span>
                <input id="st-custom-w" type="number" min="10" max="5000" step="1" value="210" />
              </label>
              <button id="btn-swap-custom" class="btn-swap" type="button"><span class="ui-ico ui-ico-sm" data-icon="swap"></span></button>
              <label class="mini-field">
                <span data-i18n="studio.height">Висота</span>
                <input id="st-custom-h" type="number" min="10" max="5000" step="1" value="297" />
              </label>
              <label class="mini-field unit-col">
                <span data-i18n="studio.unit">Од.</span>
                <select id="st-custom-unit">
                  <option value="mm">мм</option>
                  <option value="cm">см</option>
                  <option value="in">in</option>
                  <option value="pt">pt</option>
                </select>
              </label>
            </div>
          </div>

          <div id="pane-paper-combined" class="paper-subpane hidden">
            <label class="field-label">
              <span data-i18n="studio.combStrategy">Спосіб комбінування</span>
              <select id="st-comb-strategy" class="full-select">
                <option value="tile" data-i18n="studio.combTile">Кратний аркуш (N × M, напр. A4×3)</option>
                <option value="join_horizontal" data-i18n="studio.combJoinH">Стикувати горизонтально (Формат 1 + 2)</option>
                <option value="join_vertical" data-i18n="studio.combJoinV">Стикувати вертикально (Формат 1 + 2)</option>
                <option value="mix_axes" data-i18n="studio.combMix">Ширина формату 1 × Висота формату 2</option>
              </select>
            </label>

            <div class="comb-block">
              <span class="sub-label" data-i18n="studio.combPrimary">Основний формат</span>
              <div class="comb-format-row">
                <select id="st-comb-f1"></select>
                <select id="st-comb-o1">
                  <option value="portrait" data-i18n="studio.portrait">Книж.</option>
                  <option value="landscape" data-i18n="studio.landscape">Альб.</option>
                </select>
              </div>
            </div>

            <div id="comb-tile-wrap" class="comb-tile-row">
              <label class="mini-field">
                <span data-i18n="studio.combCols">По ширині (×)</span>
                <input id="st-comb-cols" type="number" min="1" max="8" step="1" value="2" />
              </label>
              <label class="mini-field">
                <span data-i18n="studio.combRows">По висоті (×)</span>
                <input id="st-comb-rows" type="number" min="1" max="8" step="1" value="1" />
              </label>
            </div>

            <div id="comb-second-wrap" class="comb-block hidden">
              <span class="sub-label" data-i18n="studio.combSecondary">Другий формат</span>
              <div class="comb-format-row">
                <select id="st-comb-f2"></select>
                <select id="st-comb-o2">
                  <option value="portrait" data-i18n="studio.portrait">Книж.</option>
                  <option value="landscape" data-i18n="studio.landscape">Альб.</option>
                </select>
              </div>
            </div>
          </div>

          <div id="st-paper-summary" class="size-pill">—</div>
        </section>

        <!-- 3. Margins -->
        <section class="ctrl-section">
          <div class="sec-head-row">
            <span class="sec-title" data-i18n="studio.secMargins">3. Поля сторінки</span>
            <select id="st-margin-unit" class="compact-select">
              <option value="mm">мм</option>
              <option value="cm">см</option>
              <option value="in">in</option>
              <option value="pt">pt</option>
            </select>
          </div>
          <div class="preset-chips">
            <button type="button" class="chip-btn" data-margin-mm="0">0</button>
            <button type="button" class="chip-btn" data-margin-mm="5">5</button>
            <button type="button" class="chip-btn" data-margin-mm="10">10</button>
            <button type="button" class="chip-btn" data-margin-mm="15">15</button>
            <button type="button" class="chip-btn" data-margin-mm="20">20</button>
          </div>
          <div class="margins-grid">
            <label class="mini-field">
              <span data-i18n="studio.mTop">Верх</span>
              <input id="st-m-top" type="number" min="0" max="200" step="0.5" value="10" />
            </label>
            <label class="mini-field">
              <span data-i18n="studio.mRight">Право</span>
              <input id="st-m-right" type="number" min="0" max="200" step="0.5" value="10" />
            </label>
            <label class="mini-field">
              <span data-i18n="studio.mBottom">Низ</span>
              <input id="st-m-bottom" type="number" min="0" max="200" step="0.5" value="10" />
            </label>
            <label class="mini-field">
              <span data-i18n="studio.mLeft">Ліво</span>
              <input id="st-m-left" type="number" min="0" max="200" step="0.5" value="10" />
            </label>
          </div>
        </section>

        <!-- 4. Document Default Scale & Borders -->
        <section class="ctrl-section">
          <div class="sec-title" data-i18n="studio.secBorders">4. Загальний масштаб, межі та тема</div>
          <label class="field-label">
            <span data-i18n="studio.scaleLabel">Масштабування</span>
            <select id="st-scale-mode" class="full-select">
              <option value="fit_width" data-i18n="studio.scaleFitW">Вписати ширину в сторінку</option>
              <option value="fill_width" data-i18n="studio.scaleFillW">Розтягнути на всю ширину</option>
              <option value="fit_page" data-i18n="studio.scaleFitPage">Вписати все на 1 сторінку</option>
              <option value="custom" data-i18n="studio.scaleCustom">Власний масштаб (%)</option>
            </select>
          </label>

          <div id="st-custom-scale-wrap" class="scale-slider-row hidden">
            <input id="st-scale-range" type="range" min="25" max="250" step="5" value="100" />
            <div class="scale-num-box">
              <input id="st-scale-num" type="number" min="25" max="300" step="5" value="100" />
              <span>%</span>
            </div>
          </div>

          <label class="field-label">
            <span data-i18n="label.pdfBorders">Межі клітинок</span>
            <select id="st-border-mode" class="full-select">
              <option value="none" data-i18n="borders.none">Не друкувати межі</option>
              <option value="gridlines" data-i18n="borders.gridlines">Тонка сітка всіх клітинок</option>
              <option value="excel" data-i18n="borders.excel">Лише рамки з Excel</option>
              <option value="both" data-i18n="borders.both">Сітка + рамки з Excel</option>
            </select>
          </label>

          <label class="field-label">
            <span data-i18n="label.pdfTheme">Тема сіток у PDF</span>
            <select id="st-theme" class="full-select">
              <option value="current" data-i18n="pdfTheme.current">Як у налаштуваннях</option>
              <option value="light" data-i18n="theme.light">Світла</option>
              <option value="print-bw" data-i18n="theme.printBw">ЧБ для друку</option>
              <option value="dark" data-i18n="theme.dark">Темна</option>
              <option value="transparent" data-i18n="theme.transparent">Прозора</option>
            </select>
          </label>

          <label class="inline-check">
            <input id="st-page-numbers" type="checkbox" checked />
            <span data-i18n="studio.pageNumbers">Нумерація сторінок (для багатосторінкових)</span>
          </label>

          <button id="btn-reset-overrides" class="btn btn-sec btn-small hidden" type="button" data-i18n="studio.resetOverrides">
            Скинути окремі формати сторінок
          </button>
        </section>
      </aside>

      <!-- Right Live Vector Preview Area -->
      <main class="preview-stage" id="preview-stage">
        <div id="preview-mobile-bar" class="preview-mobile-bar">
          <label class="inline-check">
            <input id="opt-show-guides-mob" type="checkbox" checked />
            <span data-i18n="studio.guides">Лінії полів</span>
          </label>
          <select id="opt-preview-zoom-mob" class="zoom-select">
            <option value="fit" data-i18n="studio.zoomFit">Підігнати</option>
            <option value="0.5">50%</option>
            <option value="0.75">75%</option>
            <option value="1">100%</option>
            <option value="1.25">125%</option>
            <option value="1.5">150%</option>
          </select>
        </div>
        <div id="preview-pages" class="preview-pages"></div>
        <div id="mobile-range-pill" class="mobile-range-pill hidden">
          <span id="mobile-range-pill-name" class="mobile-range-pill-name"></span>
          <button id="btn-mobile-edit-range" class="btn btn-sec btn-xs" type="button" data-i18n="studio.mobileEditRange">Налаштувати →</button>
        </div>
      </main>
    </div>
  `;
}
