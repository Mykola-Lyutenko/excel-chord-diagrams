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

// Add a clean GitHub Pages landing page, .nojekyll, and version.json for auto-updates
const pkg = JSON.parse(fs.readFileSync(path.resolve("package.json"), "utf8"));
const appVersion = String(process.env.ADDIN_VERSION || pkg.version || "1.1.0").replace(/^v/i, "");
const manifestVersion = appVersion.split(".").concat(["0", "0", "0"]).slice(0, 4).join(".");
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
const landingHtml = `<!DOCTYPE html>
<html lang="uk">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Excel Chord Diagrams — Надбудова для Microsoft Excel</title>
  <style>
    body { font-family: "Segoe UI", system-ui, sans-serif; max-width: 720px; margin: 48px auto; padding: 0 20px; color: #1b1f26; line-height: 1.55; }
    a.btn { display: inline-block; margin: 6px 8px 6px 0; padding: 10px 16px; border-radius: 8px; background: #1a66f5; color: #fff; text-decoration: none; font-weight: 600; }
    a.btn.sec { background: #f3f4f6; color: #1b1f26; border: 1px solid #d1d5db; }
    code { background: #f3f4f6; padding: 2px 6px; border-radius: 4px; }
    .meta { color: #5c6574; font-size: 13px; }
  </style>
</head>
<body>
  <h1>🎸 Excel Chord Diagrams</h1>
  <p>Надбудова для Microsoft Excel: акордові сітки прямо в клітинках (15 інструментів, довільний стрій, Вітербі, репризи/вольти/коди), аудіоплеєр і експорт у WAV / MP3 / MIDI (студійні 48 кГц семпли, бій/перебір/фортепіано), Майстер 100% векторного PDF із мультидіапазонами, 85 мов інтерфейсу та автооновлення.</p>
  <p class="meta">Версія v${appVersion} • <a href="https://github.com/Mykola-Lyutenko/excel-chord-diagrams">GitHub (документація 85 мовами)</a></p>
  <p>
    <a class="btn" href="https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest">Завантажити інсталятори (Windows / macOS / Web)</a>
    <a class="btn sec" href="./manifest.xml" download="manifest.xml">Завантажити manifest.xml</a>
    <a class="btn sec" href="./src/taskpane/taskpane.html">Прев’ю бічної панелі</a>
    <a class="btn sec" href="./src/taskpane/pdf-studio.html">Демо Майстра векторного PDF</a>
  </p>
</body>
</html>
`;
fs.writeFileSync(path.resolve("dist/index.html"), landingHtml, "utf8");
console.log("GitHub Pages bundle ready in dist/");
