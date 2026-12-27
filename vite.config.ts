import fs from "node:fs";
import path from "node:path";
import { defineConfig } from "vitest/config";

const certPath = path.resolve(__dirname, ".certs/localhost.pem");
const keyPath = path.resolve(__dirname, ".certs/localhost.key");
const hasCerts = fs.existsSync(certPath) && fs.existsSync(keyPath);
const pkg = JSON.parse(fs.readFileSync(path.resolve(__dirname, "package.json"), "utf8"));

export default defineConfig({
  root: ".",
  base: process.env.VITE_BASE_URL || "/",
  publicDir: "assets",
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version || "1.1.0"),
  },
  server: {
    host: "localhost",
    port: 3443,
    strictPort: true,
    https: hasCerts
      ? {
          cert: fs.readFileSync(certPath),
          key: fs.readFileSync(keyPath),
        }
      : undefined,
    headers: {
      "Cache-Control": "no-store",
    },
    watch: {
      awaitWriteFinish: {
        stabilityThreshold: 100,
        pollInterval: 40,
      },
    },
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
    sourcemap: true,
    rollupOptions: {
      input: {
        web: path.resolve(__dirname, "index.html"),
        taskpane: path.resolve(__dirname, "src/taskpane/taskpane.html"),
        pdfStudio: path.resolve(__dirname, "src/taskpane/pdf-studio.html"),
      },
    },
  },
  test: {
    include: ["tests/**/*.test.ts"],
    environment: "node",
  },
});
