/**
 * Shared Audio Player & Exporter panel HTML template.
 * Mirrors the exact DOM structure of #page-audio in taskpane.html so AudioPageController
 * works identically inside both the Excel Taskpane and the standalone Web/PWA Studio.
 */
export function createAudioPanelMarkup(): string {
  return `
<!-- 1. Source & Transport + Interactive Timeline -->
      <section class="card audio-card">
        <div class="audio-top-row">
          <select id="aud-scope" class="compact-select" data-i18n-title="audio.scopeTitle">
            <option value="selection" data-i18n="audio.scope.selection">Виділення</option>
            <option value="sheet" data-i18n="audio.scope.sheet">Весь аркуш</option>
          </select>
          <button id="aud-btn-refresh" class="btn btn-mini" type="button" data-i18n-title="audio.refreshTitle">
            <span class="ui-ico" data-icon="refresh"></span> <span data-i18n="audio.refresh">Зчитати</span>
          </button>
        </div>
        <div id="aud-summary" class="audio-summary" data-i18n="audio.empty">
          Виділіть клітинки з акордами або натисніть «Зчитати».
        </div>

        <!-- Transport Bar -->
        <div class="transport-row">
          <button id="aud-btn-restart" class="btn btn-icon" type="button" data-i18n-title="audio.restartTitle"><span class="ui-ico" data-icon="skip-back"></span></button>
          <button id="aud-btn-play" class="btn btn-primary transport-play" type="button">
            <span id="aud-play-icon" class="ui-ico" data-icon="play"></span> <span id="aud-play-label" data-i18n="audio.play">Грати</span>
          </button>
          <button id="aud-btn-stop" class="btn btn-icon" type="button" data-i18n-title="audio.stopTitle"><span class="ui-ico" data-icon="stop"></span></button>
          <button id="aud-btn-loop" class="btn btn-icon btn-toggle" type="button" data-i18n-title="audio.loopTitle"><span class="ui-ico" data-icon="repeat"></span></button>
          <button id="aud-btn-metro" class="btn btn-icon btn-toggle" type="button" data-i18n-title="audio.metroTitle"><span class="ui-ico" data-icon="metronome"></span></button>
          <button id="aud-btn-countin" class="btn btn-icon btn-toggle" type="button" data-i18n-title="audio.countInTitle">123</button>
        </div>

        <!-- Progress Scrubber -->
        <div class="scrubber-row">
          <span id="aud-time-cur" class="time-mono">0:00</span>
          <input id="aud-scrubber" class="audio-range" type="range" min="0" max="1000" value="0" />
          <span id="aud-time-tot" class="time-mono">0:00</span>
        </div>

        <div id="aud-status" class="status-banner hidden" role="status" aria-live="polite"></div>

        <!-- Timeline Target Selection Bar -->
        <div id="aud-tl-toolbar" class="tl-toolbar hidden">
          <span id="aud-tl-target" class="scope-pill">—</span>
          <div class="tl-toolbar-actions">
            <button id="aud-tl-multi" class="btn btn-mini btn-toggle" type="button" data-i18n-title="audio.multiSelectTitle" aria-pressed="false"><span class="ui-ico" data-icon="check-square"></span> <span data-i18n="audio.multiSelect">Кілька</span></button>
            <button id="aud-tl-select-all" class="btn btn-mini hidden" type="button" data-i18n="audio.selectAll">Усі</button>
            <button id="aud-tl-reset-sel" class="btn btn-mini hidden" type="button" data-i18n-title="audio.measReset"><span class="ui-ico" data-icon="reset"></span></button>
          </div>
        </div>

        <!-- Interactive Measure Timeline -->
        <div id="aud-timeline" class="audio-timeline"></div>
        <div id="aud-tl-hint" class="field-hint tl-hint hidden" data-i18n="audio.timelineSelHint">
          Клік — такт • Shift — діапазон • Ctrl — кілька • Заголовок — секція
        </div>
      </section>

      <!-- 2. Tempo, Time Signature, Per-Cell Chord Split & Musical Form -->
      <section class="card audio-card">
        <div class="audio-section-head">
          <span class="card-title" data-i18n="audio.secTempoMeter">Темп і розмір такту</span>
          <div class="audio-head-right">
            <span id="aud-tempo-mixed" class="mixed-pill hidden" data-i18n="audio.mixed">Різні</span>
            <span id="aud-tempo-scope-badge" class="scope-pill hidden"></span>
          </div>
        </div>

        <div class="tempo-row">
          <label class="inline-label" for="aud-bpm" data-i18n="audio.bpm">Темп (BPM)</label>
          <input id="aud-bpm" class="num-compact" type="number" min="30" max="240" step="1" value="100" />
          <button id="aud-btn-tap" class="btn btn-mini" type="button" data-i18n="audio.tap">Tap</button>
        </div>
        <input id="aud-bpm-slider" class="audio-range" type="range" min="30" max="240" step="1" value="100" />

        <label class="field-row">
          <span data-i18n="audio.timeSignature">Розмір такту</span>
          <select id="aud-ts-preset">
            <option value="4/4">4/4</option>
            <option value="3/4">3/4</option>
            <option value="2/4">2/4</option>
            <option value="6/8">6/8</option>
            <option value="12/8">12/8</option>
            <option value="9/8">9/8</option>
            <option value="5/4">5/4</option>
            <option value="7/8">7/8</option>
            <option value="2/2">2/2</option>
            <option value="custom" data-i18n="audio.tsCustom">Власний...</option>
          </select>
        </label>

        <div id="aud-ts-custom-row" class="ts-custom-row hidden">
          <input id="aud-ts-num" class="num-compact" type="number" min="1" max="16" step="1" value="4" />
          <span class="ts-slash">/</span>
          <select id="aud-ts-den" class="compact-select">
            <option value="2">2</option>
            <option value="4" selected>4</option>
            <option value="8">8</option>
            <option value="16">16</option>
          </select>
        </div>

        <label id="aud-tempo-unit-row" class="field-row hidden">
          <span data-i18n="audio.tempoUnit">Пульсація BPM</span>
          <select id="aud-tempo-unit">
            <option value="quarter" data-i18n="audio.tempoUnitQuarter">♩ (четвертна)</option>
            <option value="dotted_quarter" data-i18n="audio.tempoUnitDotted">♩. (пунктирна четвертна)</option>
          </select>
        </label>

        <!-- Per-Cell Multi-Chord Duration Split (shown when selected cells have >=2 chords) -->
        <div id="aud-meas-multi-wrap" class="sub-panel-divider hidden">
          <div class="group-label" data-i18n="audio.secMeasure">Тривалості в клітинці</div>
          <div class="mini-seg full-seg">
            <button id="aud-dur-equal" class="mini-seg-btn active" type="button" data-i18n="audio.durEqual">Рівні частини</button>
            <button id="aud-dur-custom" class="mini-seg-btn" type="button" data-i18n="audio.durCustom">Власні тривалості</button>
          </div>

          <div id="aud-dur-custom-panel" class="sub-panel hidden">
            <div id="aud-dur-presets" class="quick-splits"></div>
            <div id="aud-dur-slots" class="dur-slots-list"></div>
            <div id="aud-dur-bar" class="dur-prop-bar"></div>
            <div id="aud-dur-sum" class="field-hint"></div>
          </div>
        </div>

        <label class="check-row">
          <input id="aud-respect-form" type="checkbox" checked />
          <span data-i18n="audio.respectForm">Враховувати знаки форми (репризи, вольти, D.S./Coda)</span>
        </label>
      </section>

      <!-- 3. Playing Technique (Fretted / Piano) — Applies to Selected Cells -->
      <section class="card audio-card">
        <div class="audio-section-head">
          <span class="card-title" data-i18n="audio.secTechnique">Спосіб виконання</span>
          <div class="audio-head-right">
            <span id="aud-tech-mixed" class="mixed-pill hidden" data-i18n="audio.mixed">Різні</span>
            <span id="aud-tech-scope-badge" class="scope-pill hidden"></span>
            <div id="aud-family-switch" class="mini-seg hidden">
              <button id="aud-fam-fretted" class="mini-seg-btn active" type="button" data-i18n="audio.family.fretted">Струнні</button>
              <button id="aud-fam-piano" class="mini-seg-btn" type="button" data-i18n="audio.family.piano">Фортепіано</button>
            </div>
          </div>
        </div>

        <!-- 3A. FRETTED INSTRUMENTS PANEL -->
        <div id="aud-fretted-panel" class="tech-panel">
          <div class="mode-pills" id="aud-fretted-modes">
            <button class="mode-pill" data-mode="strum_pattern" type="button" data-i18n="audio.fretted.strum">Бій</button>
            <button class="mode-pill" data-mode="fingerpick_pattern" type="button" data-i18n="audio.fretted.pick">Перебір</button>
            <button class="mode-pill" data-mode="single_strum" type="button" data-i18n="audio.fretted.single">Удар</button>
            <button class="mode-pill" data-mode="opening_arpeggio" type="button" data-i18n="audio.fretted.arp">Арпеджіо</button>
          </div>

          <!-- Single Strum options (Once or Repeating at chosen duration) -->
          <div id="aud-fr-single-opts" class="sub-panel hidden">
            <div class="repeat-box">
              <label class="field-row">
                <span data-i18n="audio.piano.repeatMode">Повторення</span>
                <select id="aud-fr-single-rep-mode">
                  <option value="once" data-i18n="audio.piano.once">Один раз на початку</option>
                  <option value="repeat" data-i18n="audio.piano.repeat">Повторювати з тривалістю</option>
                </select>
              </label>
              <label id="aud-fr-single-rep-dur-row" class="field-row hidden">
                <span data-i18n="audio.piano.repeatDur">Тривалість повтору</span>
                <select id="aud-fr-single-rep-dur">
                  <option value="1/1">1/1</option>
                  <option value="1/2.">1/2.</option>
                  <option value="1/2">1/2</option>
                  <option value="1/4.">1/4.</option>
                  <option value="1/4" selected>1/4</option>
                  <option value="1/8.">1/8.</option>
                  <option value="1/8">1/8</option>
                  <option value="1/8T">1/8T</option>
                  <option value="1/16">1/16</option>
                </select>
              </label>
            </div>
            <label class="field-row">
              <span data-i18n="audio.strumDir">Напрямок удару</span>
              <select id="aud-fr-single-dir">
                <option value="down" data-i18n="audio.dirDown">↓ Вниз (бас → верх)</option>
                <option value="up" data-i18n="audio.dirUp">↑ Вгору (верх → бас)</option>
              </select>
            </label>
            <label class="field-row">
              <span><span data-i18n="audio.strumSpread">Плавність удару</span> (<span id="aud-fr-spread-val">24</span> ms)</span>
              <input id="aud-fr-spread" type="range" min="8" max="65" step="2" value="24" class="slider-inline" />
            </label>
          </div>

          <!-- Arpeggio options (Once or Repeating at chosen duration) -->
          <div id="aud-fr-arp-opts" class="sub-panel hidden">
            <div class="repeat-box">
              <label class="field-row">
                <span data-i18n="audio.piano.repeatMode">Повторення</span>
                <select id="aud-fr-arp-rep-mode">
                  <option value="once" data-i18n="audio.piano.once">Один раз на початку</option>
                  <option value="repeat" data-i18n="audio.piano.repeat">Повторювати з тривалістю</option>
                </select>
              </label>
              <label id="aud-fr-arp-rep-dur-row" class="field-row hidden">
                <span data-i18n="audio.piano.repeatDur">Тривалість повтору</span>
                <select id="aud-fr-arp-rep-dur">
                  <option value="1/1">1/1</option>
                  <option value="1/2.">1/2.</option>
                  <option value="1/2">1/2</option>
                  <option value="1/4.">1/4.</option>
                  <option value="1/4" selected>1/4</option>
                  <option value="1/8.">1/8.</option>
                  <option value="1/8">1/8</option>
                  <option value="1/8T">1/8T</option>
                  <option value="1/16">1/16</option>
                </select>
              </label>
            </div>
            <label class="field-row">
              <span data-i18n="audio.arpDir">Напрямок арпеджіо</span>
              <select id="aud-fr-arp-dir">
                <option value="up" data-i18n="audio.arpUp">↑ Вгору (бас → верх)</option>
                <option value="down" data-i18n="audio.arpDown">↓ Вниз (верх → бас)</option>
                <option value="up_down" data-i18n="audio.arpUpDown">↑↓ Вгору і вниз</option>
              </select>
            </label>
            <label class="field-row">
              <span data-i18n="audio.arpSpeedMode">Інтервал нот</span>
              <select id="aud-fr-arp-speed-mode">
                <option value="ms" data-i18n="audio.speedMs">У мілісекундах</option>
                <option value="rhythmic" data-i18n="audio.speedRhythmic">Ритмічно (за темпом)</option>
              </select>
            </label>
            <label id="aud-fr-arp-ms-row" class="field-row">
              <span><span data-i18n="audio.arpStepMs">Крок</span> (<span id="aud-fr-arp-ms-val">85</span> ms)</span>
              <input id="aud-fr-arp-ms" type="range" min="25" max="240" step="5" value="85" class="slider-inline" />
            </label>
            <label id="aud-fr-arp-rhythm-row" class="field-row hidden">
              <span data-i18n="audio.arpRhythm">Тривалість кроку</span>
              <select id="aud-fr-arp-rhythm">
                <option value="1/16">1/16</option>
                <option value="1/8" selected>1/8</option>
                <option value="1/8T">1/8T</option>
              </select>
            </label>
          </div>

          <!-- Strumming Pattern options -->
          <div id="aud-fr-strum-opts" class="sub-panel">
            <div class="preset-control">
              <div class="field-row preset-select-row">
                <label for="aud-strum-preset" data-i18n="audio.presetLabel">Пресет бою</label>
                <div class="preset-select-wrap">
                  <select id="aud-strum-preset"></select>
                  <button id="aud-strum-save" class="btn btn-icon-sm" type="button" data-i18n-title="audio.preset.saveTitle"><span class="ui-ico" data-icon="save"></span></button>
                  <button id="aud-strum-rename" class="btn btn-icon-sm hidden" type="button" data-i18n-title="audio.preset.renameTitle"><span class="ui-ico" data-icon="edit"></span></button>
                  <button id="aud-strum-delete" class="btn btn-icon-sm btn-danger-ghost hidden" type="button" data-i18n-title="audio.preset.deleteTitle"><span class="ui-ico" data-icon="trash"></span></button>
                </div>
              </div>
              <div id="aud-strum-inline" class="preset-inline-bar hidden"></div>
            </div>
            <div class="pattern-toolbar">
              <label class="inline-mini">
                <span data-i18n="audio.subdivision">Сітка</span>
                <select id="aud-strum-subdiv" class="compact-select">
                  <option value="8">1/8</option>
                  <option value="16">1/16</option>
                </select>
              </label>
              <button id="aud-strum-reset" class="btn btn-mini" type="button" data-i18n="btn.tuneReset">Скинути</button>
            </div>
            <div id="aud-strum-grid" class="strum-grid"></div>
            <div class="field-hint" data-i18n="audio.strumGridHint">
              Натискайте на кроки, щоб змінювати: — / ↓ / ↓s / ↑ / ✕ (глушіння) / Б (бас) / 🔇.
            </div>
          </div>

          <!-- Fingerpicking Pattern options -->
          <div id="aud-fr-pick-opts" class="sub-panel hidden">
            <div class="preset-control">
              <div class="field-row preset-select-row">
                <label for="aud-pick-preset" data-i18n="audio.pickPresetLabel">Пресет перебору</label>
                <div class="preset-select-wrap">
                  <select id="aud-pick-preset"></select>
                  <button id="aud-pick-save" class="btn btn-icon-sm" type="button" data-i18n-title="audio.preset.saveTitle"><span class="ui-ico" data-icon="save"></span></button>
                  <button id="aud-pick-rename" class="btn btn-icon-sm hidden" type="button" data-i18n-title="audio.preset.renameTitle"><span class="ui-ico" data-icon="edit"></span></button>
                  <button id="aud-pick-delete" class="btn btn-icon-sm btn-danger-ghost hidden" type="button" data-i18n-title="audio.preset.deleteTitle"><span class="ui-ico" data-icon="trash"></span></button>
                </div>
              </div>
              <div id="aud-pick-inline" class="preset-inline-bar hidden"></div>
            </div>
            <div class="pattern-toolbar">
              <label class="inline-mini">
                <span data-i18n="audio.subdivision">Сітка</span>
                <select id="aud-pick-subdiv" class="compact-select">
                  <option value="8">1/8</option>
                  <option value="12">1/8T</option>
                  <option value="16">1/16</option>
                </select>
              </label>
              <button id="aud-pick-reset" class="btn btn-mini" type="button" data-i18n="btn.tuneReset">Скинути</button>
            </div>
            <div id="aud-pick-matrix" class="pattern-matrix"></div>
          </div>

          <!-- Shared pattern alignment options (shown for strum & pick) -->
          <div id="aud-fr-pattern-shared" class="sub-panel-divider">
            <label class="field-row">
              <span data-i18n="audio.patternAlign">Прив'язка патерну</span>
              <select id="aud-fr-align">
                <option value="measure" data-i18n="audio.alignMeasure">До сітки такту (грув)</option>
                <option value="chord" data-i18n="audio.alignChord">Спочатку на кожному акорді</option>
              </select>
            </label>
            <label class="check-row">
              <input id="aud-fr-attack-change" type="checkbox" checked />
              <span data-i18n="audio.attackOnChange">Атака при зміні акорду</span>
            </label>
          </div>
        </div>

        <!-- 3B. PIANO PANEL -->
        <div id="aud-piano-panel" class="tech-panel hidden">
          <div class="mode-pills mode-pills-3" id="aud-piano-modes">
            <button class="mode-pill" data-mode="block" type="button" data-i18n="audio.piano.block">Акорд разом</button>
            <button class="mode-pill" data-mode="arpeggio" type="button" data-i18n="audio.piano.arp">Арпеджіо</button>
            <button class="mode-pill" data-mode="broken_pattern" type="button" data-i18n="audio.piano.broken">Перебір</button>
          </div>

          <!-- Axis 2: Once at start vs Repeating with chosen duration -->
          <div class="repeat-box">
            <label class="field-row">
              <span data-i18n="audio.piano.repeatMode">Повторення</span>
              <select id="aud-pn-repeat-mode">
                <option value="once" data-i18n="audio.piano.once">Один раз на початку</option>
                <option value="repeat" data-i18n="audio.piano.repeat">Повторювати з тривалістю</option>
              </select>
            </label>
            <label id="aud-pn-repeat-dur-row" class="field-row hidden">
              <span data-i18n="audio.piano.repeatDur">Тривалість повтору</span>
              <select id="aud-pn-repeat-dur">
                <option value="1/1">1/1</option>
                <option value="1/2.">1/2.</option>
                <option value="1/2">1/2</option>
                <option value="1/4.">1/4.</option>
                <option value="1/4" selected>1/4</option>
                <option value="1/8.">1/8.</option>
                <option value="1/8">1/8</option>
                <option value="1/8T">1/8T</option>
                <option value="1/16">1/16</option>
              </select>
            </label>
          </div>

          <!-- Piano Arpeggio options -->
          <div id="aud-pn-arp-opts" class="sub-panel hidden">
            <label class="field-row">
              <span data-i18n="audio.arpDir">Напрямок арпеджіо</span>
              <select id="aud-pn-arp-dir">
                <option value="up" data-i18n="audio.arpUp">↑ Вгору (бас → верх)</option>
                <option value="down" data-i18n="audio.arpDown">↓ Вниз (верх → бас)</option>
                <option value="up_down" data-i18n="audio.arpUpDown">↑↓ Вгору і вниз</option>
                <option value="down_up" data-i18n="audio.arpDownUp">↓↑ Вниз і вгору</option>
              </select>
            </label>
            <label class="field-row">
              <span data-i18n="audio.arpSpeedMode">Інтервал нот</span>
              <select id="aud-pn-arp-speed-mode">
                <option value="ms" data-i18n="audio.speedMs">У мілісекундах</option>
                <option value="rhythmic" data-i18n="audio.speedRhythmic">Ритмічно (за темпом)</option>
              </select>
            </label>
            <label id="aud-pn-arp-ms-row" class="field-row">
              <span><span data-i18n="audio.arpStepMs">Крок</span> (<span id="aud-pn-arp-ms-val">55</span> ms)</span>
              <input id="aud-pn-arp-ms" type="range" min="15" max="200" step="5" value="55" class="slider-inline" />
            </label>
            <label id="aud-pn-arp-rhythm-row" class="field-row hidden">
              <span data-i18n="audio.arpRhythm">Тривалість кроку</span>
              <select id="aud-pn-arp-rhythm">
                <option value="1/16">1/16</option>
                <option value="1/8" selected>1/8</option>
                <option value="1/8T">1/8T</option>
              </select>
            </label>
          </div>

          <!-- Piano Broken-Chord Pattern options -->
          <div id="aud-pn-broken-opts" class="sub-panel hidden">
            <div class="preset-control">
              <div class="field-row preset-select-row">
                <label for="aud-pn-broken-preset" data-i18n="audio.piano.brokenPreset">Пресет перебору</label>
                <div class="preset-select-wrap">
                  <select id="aud-pn-broken-preset"></select>
                  <button id="aud-pn-broken-save" class="btn btn-icon-sm" type="button" data-i18n-title="audio.preset.saveTitle"><span class="ui-ico" data-icon="save"></span></button>
                  <button id="aud-pn-broken-rename" class="btn btn-icon-sm hidden" type="button" data-i18n-title="audio.preset.renameTitle"><span class="ui-ico" data-icon="edit"></span></button>
                  <button id="aud-pn-broken-delete" class="btn btn-icon-sm btn-danger-ghost hidden" type="button" data-i18n-title="audio.preset.deleteTitle"><span class="ui-ico" data-icon="trash"></span></button>
                </div>
              </div>
              <div id="aud-pn-broken-inline" class="preset-inline-bar hidden"></div>
            </div>
            <div class="pattern-toolbar">
              <label class="inline-mini">
                <span data-i18n="audio.subdivision">Сітка</span>
                <select id="aud-pn-broken-subdiv" class="compact-select">
                  <option value="8">1/8</option>
                  <option value="12">1/8T</option>
                  <option value="16">1/16</option>
                </select>
              </label>
              <button id="aud-pn-broken-reset" class="btn btn-mini" type="button" data-i18n="btn.tuneReset">Скинути</button>
            </div>
            <div id="aud-pn-broken-matrix" class="pattern-matrix"></div>
          </div>

          <!-- Piano Sustain & Left-hand Bass Octave -->
          <div class="sub-panel-divider">
            <label class="check-row">
              <input id="aud-pn-sustain" type="checkbox" checked />
              <span data-i18n="audio.piano.sustain">Педаль сустейну (авто-перенатискання)</span>
            </label>
            <label class="check-row">
              <input id="aud-pn-bass-oct" type="checkbox" />
              <span data-i18n="audio.piano.bassOctave">Підсилювати бас (октавою нижче)</span>
            </label>
          </div>
        </div>
      </section>

      <!-- 4. Sound, Feel & Live Sample Rate -->
      <details class="card settings-card audio-card">
        <summary class="card-title" data-i18n="audio.secSound">Звук і частота дискретизації</summary>
        <div class="settings-body">
          <label class="field-row">
            <span data-i18n="audio.timbre">Тембр семплів</span>
            <select id="aud-timbre"></select>
          </label>
          <label class="field-row">
            <span><span data-i18n="audio.volume">Гучність</span> (<span id="aud-vol-val">85</span>%)</span>
            <input id="aud-vol" type="range" min="0" max="100" step="1" value="85" class="slider-inline" />
          </label>
          <label class="field-row">
            <span><span data-i18n="audio.reverb">Реверберація</span> (<span id="aud-reverb-val">22</span>%)</span>
            <input id="aud-reverb" type="range" min="0" max="100" step="1" value="22" class="slider-inline" />
          </label>
          <label class="field-row">
            <span><span data-i18n="audio.swing">Свінг</span> (<span id="aud-swing-val">0</span>%)</span>
            <input id="aud-swing" type="range" min="0" max="50" step="1" value="0" class="slider-inline" />
          </label>
          <label class="field-row">
            <span><span data-i18n="audio.humanize">Живість (Humanize)</span> (<span id="aud-human-val">25</span>%)</span>
            <input id="aud-human" type="range" min="0" max="100" step="5" value="25" class="slider-inline" />
          </label>

          <div class="setting-group">
            <div class="group-label" data-i18n="audio.liveSrGroup">Частота дискретизації відтворення</div>
            <label class="field-row">
              <span data-i18n="audio.liveSrMode">Режим частоти</span>
              <select id="aud-live-sr-mode">
                <option value="auto" data-i18n="audio.srModeAuto">Авто (48 кГц)</option>
                <option value="system" data-i18n="audio.srModeSystem">Системна (ОС)</option>
                <option value="manual" data-i18n="audio.srModeManual">Ручна</option>
              </select>
            </label>
            <label id="aud-live-sr-manual-row" class="field-row hidden">
              <span data-i18n="audio.sampleRate">Частота (Гц)</span>
              <select id="aud-live-sr-manual">
                <option value="22050">22.05 кГц</option>
                <option value="32000">32 кГц</option>
                <option value="44100">44.1 кГц</option>
                <option value="48000" selected>48 кГц</option>
                <option value="88200">88.2 кГц</option>
                <option value="96000">96 кГц</option>
              </select>
            </label>
            <div id="aud-live-sr-actual" class="field-hint"></div>
          </div>
        </div>
      </details>

      <!-- 6. Export Audio File (WAV / MP3 / MIDI) -->
      <section class="card audio-card">
        <div class="card-title" data-i18n="audio.secExport">Експорт аудіофайлу</div>

        <label class="field-row">
          <span data-i18n="audio.exportFormat">Формат файлу</span>
          <select id="aud-exp-format">
            <option value="wav" data-i18n="audio.fmtWav">WAV (без втрат)</option>
            <option value="mp3" data-i18n="audio.fmtMp3">MP3 (компактний)</option>
            <option value="midi" data-i18n="audio.fmtMidi">MIDI (.mid)</option>
          </select>
        </label>

        <label id="aud-exp-sr-row" class="field-row">
          <span data-i18n="audio.sampleRate">Частота (Гц)</span>
          <select id="aud-exp-sr">
            <option value="22050">22.05 кГц</option>
            <option value="32000">32 кГц</option>
            <option value="44100">44.1 кГц</option>
            <option value="48000" selected>48 кГц</option>
            <option value="88200">88.2 кГц</option>
            <option value="96000">96 кГц</option>
          </select>
        </label>

        <label id="aud-exp-wav-bits-row" class="field-row">
          <span data-i18n="audio.wavBitDepth">Розрядність WAV</span>
          <select id="aud-exp-wav-bits">
            <option value="16">16-bit PCM</option>
            <option value="24">24-bit PCM</option>
          </select>
        </label>

        <label id="aud-exp-mp3-br-row" class="field-row hidden">
          <span data-i18n="audio.mp3Bitrate">Бітрейт MP3</span>
          <select id="aud-exp-mp3-br">
            <option value="128">128 kbps</option>
            <option value="192" selected>192 kbps</option>
            <option value="320">320 kbps</option>
          </select>
        </label>

        <label class="field-row">
          <span data-i18n="audio.exportRepeats">Повторів твору</span>
          <select id="aud-exp-repeats">
            <option value="1" selected>1×</option>
            <option value="2">2×</option>
            <option value="3">3×</option>
            <option value="4">4×</option>
          </select>
        </label>

        <label class="check-row">
          <input id="aud-exp-metro" type="checkbox" />
          <span data-i18n="audio.exportMetronome">Включити метроном у файл</span>
        </label>

        <label class="check-row">
          <input id="aud-exp-countin" type="checkbox" />
          <span data-i18n="audio.exportCountIn">Включити відлік 1 такт перед стартом</span>
        </label>

        <div class="export-filename-col">
          <label class="inline-label" for="aud-exp-filename" data-i18n="audio.exportFileName">Назва файлу</label>
          <div class="export-filename-row">
            <input id="aud-exp-filename" class="export-filename-input" type="text" maxlength="120" spellcheck="false" />
            <span id="aud-exp-ext" class="export-ext-badge">.wav</span>
            <button id="aud-exp-filename-reset" class="btn btn-mini hidden" type="button" data-i18n-title="audio.exportFileNameReset"><span class="ui-ico" data-icon="reset"></span></button>
          </div>
        </div>

        <button id="aud-btn-export" class="btn btn-primary btn-export-audio" type="button">
          <span class="ui-ico" data-icon="download"></span> <span data-i18n="audio.btnExport">Створити аудіофайл</span>
        </button>

        <div id="aud-exp-progress-wrap" class="export-progress-wrap hidden">
          <div class="export-progress-track">
            <div id="aud-exp-progress-fill" class="export-progress-fill"></div>
          </div>
          <span id="aud-exp-progress-pct" class="export-progress-pct">0%</span>
        </div>
        <div id="aud-exp-status" class="status-banner hidden" role="status" aria-live="polite"></div>
      </section>
`;
}
