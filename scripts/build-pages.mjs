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

// Add a clean GitHub Pages landing redirect (index.html -> taskpane preview) & .nojekyll
fs.writeFileSync(path.resolve("dist/.nojekyll"), "", "utf8");
const landingHtml = `<!DOCTYPE html>
<html lang="uk">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Excel Chord Diagrams — Office Add-in</title>
  <style>
    body { font-family: "Segoe UI", system-ui, sans-serif; max-width: 680px; margin: 48px auto; padding: 0 20px; color: #1b1f26; line-height: 1.55; }
    a.btn { display: inline-block; margin: 6px 8px 6px 0; padding: 10px 16px; border-radius: 8px; background: #1a66f5; color: #fff; text-decoration: none; font-weight: 600; }
    a.btn.sec { background: #f3f4f6; color: #1b1f26; border: 1px solid #d1d5db; }
    code { background: #f3f4f6; padding: 2px 6px; border-radius: 4px; }
  </style>
</head>
<body>
  <h1>🎸 Excel Chord Diagrams</h1>
  <p>Static host for the Microsoft Excel Chord Diagrams Add-in (15 instruments, custom tunings, Viterbi voicing optimization, reprises/voltas/codas, and 100% Vector PDF Studio).</p>
  <p>
    <a class="btn" href="https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest">Download Installers (Windows / macOS / Web)</a>
    <a class="btn sec" href="./manifest.xml" download="manifest.xml">Download manifest.xml</a>
    <a class="btn sec" href="./src/taskpane/taskpane.html">Taskpane Preview</a>
    <a class="btn sec" href="./src/taskpane/pdf-studio.html">Vector PDF Studio Demo</a>
  </p>
</body>
</html>
`;
fs.writeFileSync(path.resolve("dist/index.html"), landingHtml, "utf8");
console.log("GitHub Pages bundle ready in dist/");
