import { describe, expect, it } from "vitest";
import { checkForPluginUpdate, compareSemver } from "../../src/app/autoUpdater";

describe("Auto-updater semver & version.json check", () => {
  it("compares semantic versions accurately", () => {
    expect(compareSemver("1.1.0", "1.0.0")).toBe(1);
    expect(compareSemver("v1.1.0", "1.1.0")).toBe(0);
    expect(compareSemver("1.1.1", "1.1.0")).toBe(1);
    expect(compareSemver("1.2.0", "1.10.0")).toBe(-1);
    expect(compareSemver("2.0.0", "1.9.9")).toBe(1);
    expect(compareSemver("1.1.0-beta.1", "1.1.0")).toBe(0);
  });

  it("detects newer remote version without manifest bump on minor release", async () => {
    const fakeFetch = (async () =>
      new Response(
        JSON.stringify({
          version: "1.2.0",
          manifestVersion: "1.2.0.0",
          builtAt: "2026-12-24T12:00:00Z",
          releaseUrl: "https://example.com/releases/latest",
          windowsInstallerUrl: "https://example.com/setup.exe",
          macosInstallerUrl: "https://example.com/installer.dmg",
          manifestUrl: "https://example.com/manifest.xml",
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )) as unknown as typeof fetch;

    const res = await checkForPluginUpdate(fakeFetch, "1.1.0");
    expect(res.checked).toBe(true);
    expect(res.hasUpdate).toBe(true);
    expect(res.latestVersion).toBe("1.2.0");
    expect(res.manifestUpdateRequired).toBe(false);
  });

  it("marks manifestUpdateRequired when major version increases", async () => {
    const fakeFetch = (async () =>
      new Response(JSON.stringify({ version: "2.0.0" }), { status: 200 })) as unknown as typeof fetch;

    const res = await checkForPluginUpdate(fakeFetch, "1.1.0");
    expect(res.checked).toBe(true);
    expect(res.hasUpdate).toBe(true);
    expect(res.manifestUpdateRequired).toBe(true);
  });

  it("reports up-to-date when remote equals or trails current version", async () => {
    const fakeFetch = (async () =>
      new Response(JSON.stringify({ version: "1.1.0" }), { status: 200 })) as unknown as typeof fetch;

    const res = await checkForPluginUpdate(fakeFetch, "1.1.0");
    expect(res.checked).toBe(true);
    expect(res.hasUpdate).toBe(false);
  });

  it("handles offline/network failures gracefully without throwing", async () => {
    const fakeFetch = (async () => {
      throw new Error("Network offline");
    }) as unknown as typeof fetch;

    const res = await checkForPluginUpdate(fakeFetch, "1.1.0");
    expect(res.checked).toBe(false);
    expect(res.hasUpdate).toBe(false);
    expect(res.currentVersion).toBe("1.1.0");
  });
});
