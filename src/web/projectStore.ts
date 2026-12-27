import {
  cloneProject,
  type WebGridCell,
  type WebProject,
  type WebSheet,
} from "./types";

const DB_NAME = "xcd-web-studio-db";
const DB_VERSION = 1;
const STORE_PROJECTS = "projects";
const FALLBACK_LS_KEY = "excel-chord-diagrams:web-projects:v1";
const ACTIVE_PROJECT_KEY = "excel-chord-diagrams:web-active-project:v1";

function uid(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function createStarterDemoProject(): WebProject {
  const now = Date.now();
  const sheetId = "sheet_main";

  const hdr = (text: string): WebGridCell => ({
    text,
    style: { isHeader: true, bold: true },
  });
  const ch = (text: string): WebGridCell => ({ text });
  const empty = (): WebGridCell => ({ text: "" });

  const sheet: WebSheet = {
    id: sheetId,
    name: "Пісня 1",
    cells: [
      [hdr("ВСТУП"), empty(), empty(), empty()],
      [ch("G"), ch("D/F#"), ch("Cadd9/E"), ch("Dsus4 D")],
      [hdr("КУПЛЕТИ"), empty(), empty(), empty()],
      [ch("Segno |: Cmaj9 C"), ch("Dsus4 D"), ch("G"), ch("G/B (To Coda)")],
      [ch("[1.] Am7"), ch("C/G"), ch("D/F#"), ch("G/B :| x2")],
      [ch("[2.] Am7"), ch("C/G"), ch("N.C."), ch("B7 D.S. al Coda")],
      [ch("Coda"), ch("Em7"), ch("%"), ch("G Fine")],
    ],
  };

  return {
    id: "proj_demo_starter",
    name: "Приклад пісні (Demo)",
    createdAt: now,
    updatedAt: now,
    activeSheetId: sheetId,
    sheets: [sheet],
  };
}

export function createBlankSheet(name: string, rows = 4, cols = 4): WebSheet {
  const cells: WebGridCell[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({ text: "" }))
  );
  return {
    id: uid("sh"),
    name: name.trim() || "Аркуш",
    cells,
  };
}

export function createBlankProject(name: string, sheetName = "Аркуш 1"): WebProject {
  const now = Date.now();
  const sheet = createBlankSheet(sheetName, 4, 4);
  return {
    id: uid("proj"),
    name: name.trim() || "Нова пісня",
    createdAt: now,
    updatedAt: now,
    activeSheetId: sheet.id,
    sheets: [sheet],
  };
}

function openDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === "undefined") {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_PROJECTS)) {
          db.createObjectStore(STORE_PROJECTS, { keyPath: "id" });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

function readLocalFallback(): WebProject[] {
  try {
    const raw = globalThis.localStorage?.getItem(FALLBACK_LS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as WebProject[]) : [];
  } catch {
    return [];
  }
}

function writeLocalFallback(projects: WebProject[]): void {
  try {
    globalThis.localStorage?.setItem(FALLBACK_LS_KEY, JSON.stringify(projects));
  } catch {
    // Ignore storage quota error
  }
}

export function getSavedActiveProjectId(): string | null {
  try {
    return globalThis.localStorage?.getItem(ACTIVE_PROJECT_KEY) ?? null;
  } catch {
    return null;
  }
}

export function setSavedActiveProjectId(id: string): void {
  try {
    globalThis.localStorage?.setItem(ACTIVE_PROJECT_KEY, id);
  } catch {
    // Ignore
  }
}

export async function loadAllProjects(): Promise<WebProject[]> {
  const db = await openDb();
  if (!db) {
    const ls = readLocalFallback();
    return ls.length > 0 ? ls.map(cloneProject) : [createStarterDemoProject()];
  }

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_PROJECTS, "readonly");
      const store = tx.objectStore(STORE_PROJECTS);
      const req = store.getAll();
      req.onsuccess = () => {
        const list = (req.result as WebProject[] | undefined) ?? [];
        if (list.length > 0) {
          list.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
          resolve(list.map(cloneProject));
        } else {
          const fallback = readLocalFallback();
          resolve(fallback.length > 0 ? fallback.map(cloneProject) : [createStarterDemoProject()]);
        }
      };
      req.onerror = () => {
        const fallback = readLocalFallback();
        resolve(fallback.length > 0 ? fallback.map(cloneProject) : [createStarterDemoProject()]);
      };
    } catch {
      const fallback = readLocalFallback();
      resolve(fallback.length > 0 ? fallback.map(cloneProject) : [createStarterDemoProject()]);
    }
  });
}

export async function saveProject(project: WebProject): Promise<void> {
  const copy = cloneProject(project);
  copy.updatedAt = Date.now();

  const db = await openDb();
  if (db) {
    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(STORE_PROJECTS, "readwrite");
        tx.objectStore(STORE_PROJECTS).put(copy);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  }

  // Keep lightweight localStorage mirror for quick resilience
  const existing = readLocalFallback().filter((p) => p.id !== copy.id);
  existing.unshift(copy);
  writeLocalFallback(existing.slice(0, 20));
}

export async function deleteProjectById(projectId: string): Promise<void> {
  const db = await openDb();
  if (db) {
    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(STORE_PROJECTS, "readwrite");
        tx.objectStore(STORE_PROJECTS).delete(projectId);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  }

  const remaining = readLocalFallback().filter((p) => p.id !== projectId);
  writeLocalFallback(remaining);
}

/**
 * Encodes a WebProject into a compact URL-safe hash string (`#xcd=...`) using Deflate when supported
 * or UTF-8 base64url fallback, so users can share songs directly via a link with zero backend.
 */
export async function encodeProjectShareHash(project: WebProject): Promise<string> {
  const compact = {
    v: 1,
    n: project.name,
    i: project.instrument,
    s: project.sheets.map((sh) => ({
      n: sh.name,
      c: sh.cells.map((row) =>
        row.map((cell) => {
          const out: Record<string, unknown> = { t: cell.text };
          if (cell.pinned && Object.keys(cell.pinned).length > 0) out.p = cell.pinned;
          if (cell.style?.isHeader) out.h = 1;
          if (cell.instrument) out.i = cell.instrument;
          return out;
        })
      ),
    })),
  };

  const jsonBytes = new TextEncoder().encode(JSON.stringify(compact));
  let payloadBytes = jsonBytes;
  let prefix = "u.";

  if (typeof CompressionStream !== "undefined") {
    try {
      const cs = new CompressionStream("deflate-raw");
      const writer = cs.writable.getWriter();
      await writer.write(jsonBytes);
      await writer.close();
      const buf = await new Response(cs.readable).arrayBuffer();
      payloadBytes = new Uint8Array(buf);
      prefix = "z.";
    } catch {
      payloadBytes = jsonBytes;
      prefix = "u.";
    }
  }

  let bin = "";
  for (let i = 0; i < payloadBytes.length; i++) {
    bin += String.fromCharCode(payloadBytes[i]);
  }
  const b64 = btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return `${prefix}${b64}`;
}

export async function decodeProjectShareHash(hashValue: string): Promise<WebProject | null> {
  try {
    const clean = hashValue.replace(/^#/, "").replace(/^xcd=/, "").trim();
    if (!clean) return null;
    const isCompressed = clean.startsWith("z.");
    const rawB64 = clean.startsWith("z.") || clean.startsWith("u.") ? clean.slice(2) : clean;
    const stdB64 = rawB64.replace(/-/g, "+").replace(/_/g, "/");
    const padded = stdB64 + "=".repeat((4 - (stdB64.length % 4)) % 4);
    const bin = atob(padded);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);

    let jsonStr: string;
    if (isCompressed && typeof DecompressionStream !== "undefined") {
      const ds = new DecompressionStream("deflate-raw");
      const writer = ds.writable.getWriter();
      await writer.write(bytes);
      await writer.close();
      const buf = await new Response(ds.readable).arrayBuffer();
      jsonStr = new TextDecoder().decode(buf);
    } else {
      jsonStr = new TextDecoder().decode(bytes);
    }

    const parsed = JSON.parse(jsonStr) as {
      v?: number;
      n?: string;
      i?: WebProject["instrument"];
      s?: Array<{
        n?: string;
        c?: Array<Array<{ t?: string; p?: Record<number, number>; h?: number; i?: WebGridCell["instrument"] }>>;
      }>;
    };

    if (!parsed || !Array.isArray(parsed.s) || parsed.s.length === 0) return null;
    const now = Date.now();
    const sheets: WebSheet[] = parsed.s.map((sh, idx) => ({
      id: uid(`sh${idx}`),
      name: sh.n || `Аркуш ${idx + 1}`,
      cells: (sh.c ?? []).map((row) =>
        row.map((cell) => ({
          text: String(cell?.t ?? ""),
          pinned: cell?.p,
          instrument: cell?.i,
          style: cell?.h ? { isHeader: true, bold: true } : undefined,
        }))
      ),
    }));

    return {
      id: uid("shared"),
      name: parsed.n || "Shared Song",
      createdAt: now,
      updatedAt: now,
      activeSheetId: sheets[0].id,
      sheets,
      instrument: parsed.i,
    };
  } catch {
    return null;
  }
}
