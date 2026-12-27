/**
 * Unified, lightweight inline SVG icon library for Chord Diagrams Studio (Web/PWA + Excel Add-in).
 * Replaces OS-dependent emojis with crisp, consistent 1.75px-stroke vector icons.
 */

export type UiIconName =
  | "chord-logo"
  | "menu"
  | "grid"
  | "audio"
  | "file-pdf"
  | "sliders"
  | "settings"
  | "eye"
  | "close"
  | "download"
  | "upload"
  | "install"
  | "printer"
  | "undo"
  | "redo"
  | "refresh"
  | "reset"
  | "select-box"
  | "check-square"
  | "text-edit"
  | "save"
  | "edit"
  | "trash"
  | "pin"
  | "link"
  | "chevron-left"
  | "chevron-right"
  | "arrow-right"
  | "swap"
  | "select-all"
  | "portrait"
  | "landscape"
  | "spreadsheet"
  | "image"
  | "vector"
  | "backup"
  | "windows"
  | "apple"
  | "globe"
  | "skip-back"
  | "play"
  | "pause"
  | "stop"
  | "repeat"
  | "metronome"
  | "mute";

const ICON_PATHS: Record<UiIconName, string> = {
  // Custom branded mini chord fretboard badge
  "chord-logo":
    `<rect x="3" y="2.5" width="18" height="19" rx="3.5" fill="currentColor" fill-opacity="0.1" stroke="currentColor" stroke-width="1.75"/>` +
    `<line x1="6.5" y1="6.5" x2="17.5" y2="6.5" stroke="currentColor" stroke-width="2.4"/>` +
    `<line x1="7.5" y1="6.5" x2="7.5" y2="18.5" stroke="currentColor" stroke-width="1.4"/>` +
    `<line x1="12" y1="6.5" x2="12" y2="18.5" stroke="currentColor" stroke-width="1.4"/>` +
    `<line x1="16.5" y1="6.5" x2="16.5" y2="18.5" stroke="currentColor" stroke-width="1.4"/>` +
    `<line x1="7.5" y1="11.5" x2="16.5" y2="11.5" stroke="currentColor" stroke-width="1.3"/>` +
    `<line x1="7.5" y1="16" x2="16.5" y2="16" stroke="currentColor" stroke-width="1.3"/>` +
    `<circle cx="7.5" cy="13.75" r="1.7" fill="currentColor"/>` +
    `<circle cx="12" cy="13.75" r="1.7" fill="currentColor"/>` +
    `<circle cx="16.5" cy="9" r="1.7" fill="currentColor"/>`,

  menu:
    `<line x1="4" y1="6" x2="20" y2="6"/>` +
    `<line x1="4" y1="12" x2="20" y2="12"/>` +
    `<line x1="4" y1="18" x2="20" y2="18"/>`,

  grid:
    `<rect x="3" y="3" width="7.5" height="7.5" rx="1.5"/>` +
    `<rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5"/>` +
    `<rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5"/>` +
    `<rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5"/>`,

  audio:
    `<polygon points="11 5 6 9 2.5 9 2.5 15 6 15 11 19 11 5"/>` +
    `<path d="M15.5 8.5a5 5 0 0 1 0 7"/>` +
    `<path d="M18.8 5.8a9 9 0 0 1 0 12.4"/>`,

  "file-pdf":
    `<path d="M14 2.5H6a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8.5z"/>` +
    `<polyline points="14 2.5 14 8.5 20 8.5"/>` +
    `<line x1="8" y1="13.5" x2="16" y2="13.5"/>` +
    `<line x1="8" y1="17" x2="13.5" y2="17"/>`,

  sliders:
    `<line x1="4" y1="21" x2="4" y2="14"/>` +
    `<line x1="4" y1="10" x2="4" y2="3"/>` +
    `<line x1="12" y1="21" x2="12" y2="12"/>` +
    `<line x1="12" y1="8" x2="12" y2="3"/>` +
    `<line x1="20" y1="21" x2="20" y2="16"/>` +
    `<line x1="20" y1="12" x2="20" y2="3"/>` +
    `<line x1="1.5" y1="14" x2="6.5" y2="14"/>` +
    `<line x1="9.5" y1="8" x2="14.5" y2="8"/>` +
    `<line x1="17.5" y1="16" x2="22.5" y2="16"/>`,

  settings:
    `<circle cx="12" cy="12" r="3.2"/>` +
    `<path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>`,

  eye:
    `<path d="M2 12s3.8-7 10-7 10 7 10 7-3.8 7-10 7-10-7-10-7z"/>` +
    `<circle cx="12" cy="12" r="3"/>`,

  close:
    `<line x1="18" y1="6" x2="6" y2="18"/>` +
    `<line x1="6" y1="6" x2="18" y2="18"/>`,

  download:
    `<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>` +
    `<polyline points="7 10 12 15 17 10"/>` +
    `<line x1="12" y1="15" x2="12" y2="3"/>`,

  upload:
    `<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>` +
    `<polyline points="9 14 12 11 15 14"/>` +
    `<line x1="12" y1="11" x2="12" y2="17"/>`,

  install:
    `<rect x="5" y="2.5" width="14" height="19" rx="2.5"/>` +
    `<polyline points="9 11.5 12 14.5 15 11.5"/>` +
    `<line x1="12" y1="7" x2="12" y2="14.5"/>` +
    `<line x1="10" y1="18" x2="14" y2="18"/>`,

  printer:
    `<polyline points="6 9 6 3 18 3 18 9"/>` +
    `<path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/>` +
    `<rect x="6" y="14" width="12" height="7" rx="1"/>`,

  undo:
    `<polyline points="9 14 4 9 9 4"/>` +
    `<path d="M20 20v-7a4 4 0 0 0-4-4H4"/>`,

  redo:
    `<polyline points="15 14 20 9 15 4"/>` +
    `<path d="M4 20v-7a4 4 0 0 1 4-4h12"/>`,

  refresh:
    `<polyline points="23 4 23 10 17 10"/>` +
    `<path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>`,

  reset:
    `<polyline points="1 4 1 10 7 10"/>` +
    `<path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>`,

  "select-box":
    `<rect x="4" y="4" width="16" height="16" rx="2.5" stroke-dasharray="3.5 2.5"/>`,

  "check-square":
    `<rect x="3.5" y="3.5" width="17" height="17" rx="3"/>` +
    `<polyline points="8.5 12.2 11 14.7 16 9.5"/>`,

  "text-edit":
    `<path d="M12 20h9"/>` +
    `<path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/>`,

  save:
    `<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/>` +
    `<polyline points="17 21 17 13 7 13 7 21"/>` +
    `<polyline points="7 3 7 8 15 8"/>`,

  edit:
    `<path d="M17 3a2.83 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z"/>`,

  trash:
    `<polyline points="3 6 5 6 21 6"/>` +
    `<path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>` +
    `<path d="M10 11v6"/>` +
    `<path d="M14 11v6"/>` +
    `<path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>`,

  pin:
    `<path d="M12 17v5"/>` +
    `<path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/>`,

  link:
    `<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>` +
    `<path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>`,

  "chevron-left": `<polyline points="15 18 9 12 15 6"/>`,
  "chevron-right": `<polyline points="9 18 15 12 9 6"/>`,
  "arrow-right":
    `<line x1="5" y1="12" x2="19" y2="12"/>` +
    `<polyline points="13 6 19 12 13 18"/>`,

  swap:
    `<polyline points="17 2 21 6 17 10"/>` +
    `<line x1="3" y1="6" x2="21" y2="6"/>` +
    `<polyline points="7 22 3 18 7 14"/>` +
    `<line x1="21" y1="18" x2="3" y2="18"/>`,

  "select-all":
    `<rect x="3" y="3" width="18" height="18" rx="2.5"/>` +
    `<line x1="3" y1="9" x2="21" y2="9"/>` +
    `<line x1="9" y1="3" x2="9" y2="21"/>`,

  portrait: `<rect x="6" y="2.5" width="12" height="19" rx="2"/>`,
  landscape: `<rect x="2.5" y="6" width="19" height="12" rx="2"/>`,

  spreadsheet:
    `<rect x="3" y="3" width="18" height="18" rx="2.5"/>` +
    `<line x1="3" y1="9" x2="21" y2="9"/>` +
    `<line x1="3" y1="15" x2="21" y2="15"/>` +
    `<line x1="9.5" y1="9" x2="9.5" y2="21"/>`,

  image:
    `<rect x="3" y="3" width="18" height="18" rx="2.5"/>` +
    `<circle cx="8.5" cy="8.5" r="1.5"/>` +
    `<polyline points="21 15 16 10 5 21"/>`,

  vector:
    `<path d="M12 19l7-7 3 3-7 7-3-3z"/>` +
    `<path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/>` +
    `<path d="M2 2l7.586 7.586"/>` +
    `<circle cx="11" cy="11" r="2"/>`,

  backup:
    `<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>` +
    `<polyline points="14 2 14 8 20 8"/>` +
    `<path d="M9.5 12.5c-1 0-1.5.5-1.5 1.5s.5 1.5 1.5 1.5"/>` +
    `<path d="M14.5 12.5c1 0 1.5.5 1.5 1.5s-.5 1.5-1.5 1.5"/>`,

  windows:
    `<rect x="3" y="3" width="8" height="8" rx="1" fill="currentColor" stroke="none"/>` +
    `<rect x="13" y="3" width="8" height="8" rx="1" fill="currentColor" stroke="none"/>` +
    `<rect x="3" y="13" width="8" height="8" rx="1" fill="currentColor" stroke="none"/>` +
    `<rect x="13" y="13" width="8" height="8" rx="1" fill="currentColor" stroke="none"/>`,

  apple:
    `<path fill="currentColor" stroke="none" d="M16.6 12.7c0-2.1 1.7-3.1 1.8-3.2-1-1.4-2.5-1.6-3-1.6-1.3-.1-2.5.8-3.2.8-.7 0-1.7-.7-2.8-.7-1.4 0-2.7.8-3.5 2.1-1.5 2.6-.4 6.4 1.1 8.5.7 1 1.6 2.2 2.7 2.1 1.1 0 1.5-.7 2.8-.7 1.3 0 1.7.7 2.8.7 1.2 0 1.9-1 2.6-2 .8-1.2 1.2-2.4 1.2-2.5-.1 0-2.5-1-2.5-3.5zM14.5 6.3c.6-.7 1-1.7.9-2.8-.9 0-2 .6-2.6 1.3-.5.6-1 1.7-.9 2.7 1 .1 2-.5 2.6-1.2z"/>`,

  globe:
    `<circle cx="12" cy="12" r="9.5"/>` +
    `<line x1="2.5" y1="12" x2="21.5" y2="12"/>` +
    `<path d="M12 2.5a14.5 14.5 0 0 1 3.8 9.5A14.5 14.5 0 0 1 12 21.5 14.5 14.5 0 0 1 8.2 12 14.5 14.5 0 0 1 12 2.5z"/>`,

  "skip-back":
    `<polygon points="19 20 9 12 19 4 19 20" fill="currentColor"/>` +
    `<line x1="5" y1="5" x2="5" y2="19" stroke-width="2.2"/>`,

  play: `<polygon points="6.5 4.5 20 12 6.5 19.5 6.5 4.5" fill="currentColor" stroke-linejoin="round"/>`,

  pause:
    `<rect x="6" y="4.5" width="4.2" height="15" rx="1.2" fill="currentColor" stroke="none"/>` +
    `<rect x="13.8" y="4.5" width="4.2" height="15" rx="1.2" fill="currentColor" stroke="none"/>`,

  stop: `<rect x="5.5" y="5.5" width="13" height="13" rx="2.2" fill="currentColor" stroke="none"/>`,

  repeat:
    `<polyline points="17 2 21 6 17 10"/>` +
    `<path d="M3 11V9a4 4 0 0 1 4-4h14"/>` +
    `<polyline points="7 22 3 18 7 14"/>` +
    `<path d="M21 13v2a4 4 0 0 1-4 4H3"/>`,

  metronome:
    `<path d="M5 20h14l-2.8-15.5A1.5 1.5 0 0 0 14.7 3h-5.4a1.5 1.5 0 0 0-1.5 1.5L5 20z"/>` +
    `<line x1="12" y1="16.5" x2="17.5" y2="7.5"/>` +
    `<circle cx="15.5" cy="10.8" r="1.4" fill="currentColor" stroke="none"/>`,

  mute:
    `<polygon points="11 5 6 9 2.5 9 2.5 15 6 15 11 19 11 5"/>` +
    `<line x1="21.5" y1="9" x2="15.5" y2="15"/>` +
    `<line x1="15.5" y1="9" x2="21.5" y2="15"/>`,
};

/**
 * Returns an inline crisp SVG icon string inheriting `currentColor`.
 */
export function svgIcon(name: UiIconName, className = "ui-svg"): string {
  const body = ICON_PATHS[name] ?? "";
  return `<svg class="${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}

/**
 * Updates the CSS `--range-pct` variable on a range input so Chromium/WebKit tracks
 * display an active blue fill up to the thumb position.
 */
export function syncRangeFill(input: HTMLInputElement): void {
  const min = Number.parseFloat(input.min);
  const max = Number.parseFloat(input.max);
  const val = Number.parseFloat(input.value);
  const lo = Number.isFinite(min) ? min : 0;
  const hi = Number.isFinite(max) ? max : 100;
  const cur = Number.isFinite(val) ? val : lo;
  const pct = hi > lo ? Math.max(0, Math.min(100, ((cur - lo) / (hi - lo)) * 100)) : 0;
  input.style.setProperty("--range-pct", `${pct.toFixed(2)}%`);
}

/**
 * Syncs and binds active fill tracks for all `<input type="range">` elements under `root`.
 */
export function initRangeFills(root: ParentNode = document): void {
  const ranges = root.querySelectorAll<HTMLInputElement>('input[type="range"]');
  for (const r of ranges) {
    syncRangeFill(r);
    if (r.dataset.xcdRangeBound === "1") continue;
    r.dataset.xcdRangeBound = "1";
    const onUpdate = () => syncRangeFill(r);
    r.addEventListener("input", onUpdate);
    r.addEventListener("change", onUpdate);
  }
}

/**
 * Replaces every `[data-icon="<name>"]` placeholder element inside `root` with its inline SVG icon
 * and initializes custom range fills. Safe to run multiple times (idempotent).
 */
export function hydrateIcons(root: ParentNode = document): void {
  const nodes = root.querySelectorAll<HTMLElement>("[data-icon]");
  for (const el of nodes) {
    const name = el.dataset.icon as UiIconName | undefined;
    if (!name || !(name in ICON_PATHS)) continue;
    el.innerHTML = svgIcon(name);
    el.setAttribute("aria-hidden", "true");
  }
  // Replace inline mute emoji in translated strum hint text with crisp inline mute SVG
  for (const hint of root.querySelectorAll<HTMLElement>('[data-i18n="audio.strumGridHint"]')) {
    if (hint.textContent && hint.textContent.includes("🔇")) {
      const escaped = hint.textContent
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
      hint.innerHTML = escaped.replace(
        /🔇/g,
        `<span class="ui-ico ui-ico-xs" style="vertical-align:-2px">${svgIcon("mute")}</span>`
      );
    }
  }
  initRangeFills(root);
}
