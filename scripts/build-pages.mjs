import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const baseUrl = (
  process.env.ADDIN_BASE_URL || "https://mykola-lyutenko.github.io/excel-chord-diagrams"
).replace(/\/+$/, "");
const pathname = new URL(baseUrl).pathname.replace(/\/+$/, "") + "/";

const env = {
  ...process.env,
  VITE_BASE_URL: pathname,
  ADDIN_BASE_URL: baseUrl,
};

execSync("npx tsc --noEmit", { stdio: "inherit", env });
execSync("npx vite build", { stdio: "inherit", env });
execSync(`node scripts/generate-manifest.mjs --base-url "${baseUrl}" --out dist/manifest.xml`, {
  stdio: "inherit",
  env,
});

// Generate version.json for Excel Add-in auto-updates & .nojekyll for GitHub Pages
const pkg = JSON.parse(fs.readFileSync(path.resolve("package.json"), "utf8"));
const appVersion = String(process.env.ADDIN_VERSION || pkg.version || "1.5.0").replace(/^v/i, "");
const manifestVersion = appVersion.split(".").concat(["0", "0", "0"]).slice(0, 4).join(".");
const buildStamp = Date.now().toString(36);

const versionPayload = {
  version: appVersion,
  manifestVersion,
  builtAt: new Date().toISOString(),
  releaseUrl: "https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest",
  windowsInstallerUrl:
    "https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest/download/ExcelChordDiagrams-Setup-win.exe",
  macosInstallerUrl:
    "https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest/download/ExcelChordDiagrams-Installer-macos.dmg",
  manifestUrl: `${baseUrl}/manifest.xml`,
};
fs.writeFileSync(
  path.resolve("dist/version.json"),
  JSON.stringify(versionPayload, null, 2),
  "utf8"
);
fs.writeFileSync(path.resolve("dist/.nojekyll"), "", "utf8");

// Discover exact Vite entry assets referenced by dist/index.html for instant PWA App Shell precaching
const indexHtmlPath = path.resolve("dist/index.html");
if (!fs.existsSync(indexHtmlPath)) {
  throw new Error("Expected Vite to emit dist/index.html for Web/PWA Studio!");
}
const builtIndexHtml = fs.readFileSync(indexHtmlPath, "utf8");
const discoveredAssets = new Set([
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icon-32.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./icons/apple-touch-icon-180.png",
]);

const assetAttrRe = /(?:src|href)=["']([^"']+)["']/g;
let m;
while ((m = assetAttrRe.exec(builtIndexHtml)) !== null) {
  const ref = m[1];
  if (!ref || ref.startsWith("http://") || ref.startsWith("https://")) continue;
  if (ref.endsWith("manifest.xml") || ref.endsWith("version.json")) continue;
  if (ref.startsWith(pathname)) {
    discoveredAssets.add("./" + ref.slice(pathname.length));
  } else if (ref.startsWith("./")) {
    discoveredAssets.add(ref);
  }
}

const precacheListJson = JSON.stringify(Array.from(discoveredAssets), null, 2);
const swSource = `/* Chord Diagrams Studio PWA Service Worker (v${appVersion}-${buildStamp}) */
const SHELL_CACHE = "xcd-shell-v${appVersion}-${buildStamp}";
const SAMPLES_CACHE = "xcd-audio-samples-v1";
const FONTS_CACHE = "xcd-pdf-fonts-v1";
const PRECACHE_URLS = ${precacheListJson};

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .catch(() => undefined)
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith("xcd-shell-") && k !== SHELL_CACHE)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // CRITICAL: Complete bypass for Excel Add-in pages, manifest.xml, and version.json
  // so existing Desktop & Excel for the Web add-ins ALWAYS receive instant auto-updates!
  if (
    url.pathname.includes("/src/taskpane/") ||
    url.pathname.endsWith("/version.json") ||
    url.pathname.endsWith("/manifest.xml")
  ) {
    return;
  }

  // HTML navigations (Web/PWA App Shell): Network-first with cached index.html offline fallback
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(SHELL_CACHE).then((c) => c.put("./index.html", copy)).catch(() => {});
          }
          return res;
        })
        .catch(() =>
          caches
            .open(SHELL_CACHE)
            .then((c) => c.match("./index.html") || c.match("./"))
        )
    );
    return;
  }

  // Audio studio sample banks: Cache-first in shared persistent xcd-audio-samples-v1
  if (url.pathname.includes("/samples/")) {
    event.respondWith(
      caches.open(SAMPLES_CACHE).then((cache) =>
        cache.match(req).then((hit) => {
          if (hit) return hit;
          return fetch(req).then((res) => {
            if (res && res.ok) cache.put(req, res.clone()).catch(() => {});
            return res;
          });
        })
      )
    );
    return;
  }

  // Vector PDF Unicode TrueType fonts: Cache-first in shared persistent xcd-pdf-fonts-v1
  if (url.pathname.includes("/fonts/")) {
    event.respondWith(
      caches.open(FONTS_CACHE).then((cache) =>
        cache.match(req).then((hit) => {
          if (hit) return hit;
          return fetch(req).then((res) => {
            if (res && res.ok) cache.put(req, res.clone()).catch(() => {});
            return res;
          });
        })
      )
    );
    return;
  }

  // Hashed JS/CSS/WASM chunks & icons: Cache-first in current SHELL_CACHE
  event.respondWith(
    caches.open(SHELL_CACHE).then((cache) =>
      cache.match(req).then((hit) => {
        if (hit) return hit;
        return fetch(req).then((res) => {
          if (res && res.ok && res.type === "basic") {
            cache.put(req, res.clone()).catch(() => {});
          }
          return res;
        });
      })
    )
  );
});
`;
fs.writeFileSync(path.resolve("dist/sw.js"), swSource, "utf8");

// Companion standalone Excel Add-in download page (/excel.html) while root (/) is the Web/PWA Studio
const excelLandingHtml = `<!DOCTYPE html>
<html lang="uk">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Excel Chord Diagrams — Надбудова для Microsoft Excel</title>
  <style>
    body { font-family: "Segoe UI", system-ui, sans-serif; max-width: 720px; margin: 40px auto; padding: 0 18px; color: #1b1f26; line-height: 1.55; }
    a.btn { display: inline-block; margin: 6px 8px 6px 0; padding: 10px 16px; border-radius: 8px; background: #1a66f5; color: #fff; text-decoration: none; font-weight: 600; }
    a.btn.sec { background: #f3f4f6; color: #1b1f26; border: 1px solid #d1d5db; }
    .meta { color: #5c6574; font-size: 13px; }
  </style>
</head>
<body>
  <h1><svg style="width:28px;height:28px;vertical-align:-5px;color:#1a66f5;margin-right:8px" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="2.5" width="18" height="19" rx="3.5" fill="currentColor" fill-opacity="0.1"/><line x1="6.5" y1="6.5" x2="17.5" y2="6.5" stroke-width="2.4"/><line x1="7.5" y1="6.5" x2="7.5" y2="18.5" stroke-width="1.4"/><line x1="12" y1="6.5" x2="12" y2="18.5" stroke-width="1.4"/><line x1="16.5" y1="6.5" x2="16.5" y2="18.5" stroke-width="1.4"/><line x1="7.5" y1="11.5" x2="16.5" y2="11.5" stroke-width="1.3"/><line x1="7.5" y1="16" x2="16.5" y2="16" stroke-width="1.3"/><circle cx="7.5" cy="13.75" r="1.7" fill="currentColor"/><circle cx="12" cy="13.75" r="1.7" fill="currentColor"/><circle cx="16.5" cy="9" r="1.7" fill="currentColor"/></svg>Excel Chord Diagrams</h1>
  <p>Надбудова для Microsoft Excel та автономна Веб-версія / PWA: акордові сітки прямо в клітинках (15 інструментів, довільний стрій, Вітербі, репризи/вольти/коди), аудіоплеєр і експорт у WAV / MP3 / MIDI, Майстер 100% векторного PDF із мультидіапазонами, 85 мов інтерфейсу та автооновлення.</p>
  <p class="meta">Версія v${appVersion} • <a href="https://github.com/Mykola-Lyutenko/excel-chord-diagrams">GitHub (документація 85 мовами)</a></p>
  <p>
    <a class="btn" href="./">Відкрити Веб-версію / PWA (без ПК та Excel)</a>
    <a class="btn sec" href="https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest">Завантажити інсталятори (Windows / macOS)</a>
    <a class="btn sec" href="./manifest.xml" download="manifest.xml">Завантажити manifest.xml</a>
    <a class="btn sec" href="./src/taskpane/taskpane.html">Панель Excel</a>
    <a class="btn sec" href="./src/taskpane/pdf-studio.html">Майстер векторного PDF</a>
  </p>
</body>
</html>
`;
fs.writeFileSync(path.resolve("dist/excel.html"), excelLandingHtml, "utf8");
console.log(`GitHub Pages PWA + Excel Add-in bundle ready in dist/ (v${appVersion}, ${discoveredAssets.size} precached shell assets)`);
