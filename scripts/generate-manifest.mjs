import fs from "node:fs";
import path from "node:path";

const DEFAULT_BASE_URL = "https://mykola-lyutenko.github.io/excel-chord-diagrams";

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--") && i + 1 < argv.length) {
      args[a.slice(2)] = argv[++i];
    }
  }
  return args;
}

function normalizeOfficeVersion(raw) {
  const cleaned = String(raw || "1.0.0").replace(/^v/i, "").split("-")[0];
  const nums = cleaned
    .split(".")
    .map((n) => Number.parseInt(n, 10))
    .filter((n) => Number.isFinite(n) && n >= 0);
  while (nums.length < 4) nums.push(0);
  return nums.slice(0, 4).join(".");
}

const args = parseArgs(process.argv.slice(2));
const pkg = JSON.parse(fs.readFileSync(path.resolve("package.json"), "utf8"));
const baseUrl = (args["base-url"] || process.env.ADDIN_BASE_URL || DEFAULT_BASE_URL).replace(
  /\/+$/,
  ""
);
const officeVersion = normalizeOfficeVersion(args.version || process.env.ADDIN_VERSION || pkg.version);
const outPath = path.resolve(args.out || "dist/manifest.xml");

const templatePath = path.resolve("manifest.xml");
let xml = fs.readFileSync(templatePath, "utf8");

// Replace localhost dev origin with production GitHub Pages URL (preserving origin for AppDomains)
const parsedUrl = new URL(baseUrl);
const originOnly = parsedUrl.origin;

xml = xml.replace(
  /<AppDomain>https:\/\/localhost:3443<\/AppDomain>/g,
  `<AppDomain>${originOnly}</AppDomain>`
);
xml = xml.replace(/https:\/\/localhost:3443/g, baseUrl);
xml = xml.replace(/<Version>[^<]+<\/Version>/, `<Version>${officeVersion}</Version>`);

if (xml.includes("localhost:3443")) {
  throw new Error("Generated production manifest.xml still contains localhost:3443!");
}

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, xml, "utf8");

console.log(`Generated production manifest -> ${outPath}`);
console.log(`  Base URL: ${baseUrl}`);
console.log(`  AppDomain: ${originOnly}`);
console.log(`  Version:  ${officeVersion}`);
