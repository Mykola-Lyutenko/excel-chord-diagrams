export interface RemoteVersionManifest {
  version: string;
  manifestVersion: string;
  builtAt: string;
  releaseUrl: string;
  windowsInstallerUrl: string;
  macosInstallerUrl: string;
  manifestUrl: string;
}

export interface UpdateCheckResult {
  checked: boolean;
  hasUpdate: boolean;
  currentVersion: string;
  latestVersion: string;
  manifestUpdateRequired: boolean;
  releaseUrl: string;
  installerUrl: string;
  builtAt?: string;
}

declare const __APP_VERSION__: string | undefined;

export function getAppVersion(): string {
  return typeof __APP_VERSION__ === "string" && __APP_VERSION__ ? __APP_VERSION__ : "1.1.0";
}

export function compareSemver(a: string, b: string): number {
  const pa = a
    .replace(/^v/i, "")
    .split("-")[0]
    .split(".")
    .map((n) => Number.parseInt(n, 10) || 0);
  const pb = b
    .replace(/^v/i, "")
    .split("-")[0]
    .split(".")
    .map((n) => Number.parseInt(n, 10) || 0);
  const len = Math.max(pa.length, pb.length, 3);
  for (let i = 0; i < len; i++) {
    const diff = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (diff !== 0) return diff > 0 ? 1 : -1;
  }
  return 0;
}

function getVersionJsonUrl(): string {
  const base =
    (import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? "/";
  return `${base.replace(/\/+$/, "")}/version.json?t=${Date.now()}`;
}

function detectPlatformInstallerUrl(remote: RemoteVersionManifest): string {
  const ua = typeof navigator !== "undefined" ? navigator.userAgent.toLowerCase() : "";
  if (ua.includes("mac")) return remote.macosInstallerUrl;
  if (ua.includes("win")) return remote.windowsInstallerUrl;
  return remote.releaseUrl;
}

const RELOAD_GUARD_KEY = "excel-chord-diagrams:auto-updated-to";
const UPDATED_NOTICE_KEY = "excel-chord-diagrams:just-updated-version";

/**
 * Checks the hosted `version.json` (cache-busted with `no-store`) for a newer release.
 * Safe and silent when running offline or in local dev (where `version.json` may not exist).
 */
export async function checkForPluginUpdate(
  fetchImpl: typeof fetch = fetch,
  currentVersion = getAppVersion()
): Promise<UpdateCheckResult> {
  const fallback: UpdateCheckResult = {
    checked: false,
    hasUpdate: false,
    currentVersion,
    latestVersion: currentVersion,
    manifestUpdateRequired: false,
    releaseUrl: "https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest",
    installerUrl: "https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest",
  };

  try {
    const controller = new AbortController();
    const timer = globalThis.setTimeout(() => controller.abort(), 5000);
    const resp = await fetchImpl(getVersionJsonUrl(), {
      cache: "no-store",
      signal: controller.signal,
    });
    globalThis.clearTimeout(timer);

    if (!resp.ok) return fallback;
    const remote = (await resp.json()) as Partial<RemoteVersionManifest>;
    if (!remote.version) return fallback;

    const hasUpdate = compareSemver(remote.version, currentVersion) > 0;
    const fullRemote: RemoteVersionManifest = {
      version: remote.version,
      manifestVersion: remote.manifestVersion ?? `${remote.version}.0`,
      builtAt: remote.builtAt ?? "",
      releaseUrl:
        remote.releaseUrl ??
        "https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest",
      windowsInstallerUrl:
        remote.windowsInstallerUrl ??
        "https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest/download/ExcelChordDiagrams-Setup-win.exe",
      macosInstallerUrl:
        remote.macosInstallerUrl ??
        "https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest/download/ExcelChordDiagrams-Installer-macos.dmg",
      manifestUrl:
        remote.manifestUrl ??
        "https://mykola-lyutenko.github.io/excel-chord-diagrams/manifest.xml",
    };

    // Manifest reinstall only needed on major/minor ribbon schema bumps (major version change)
    const curMajor = Number.parseInt(currentVersion.split(".")[0] ?? "1", 10) || 1;
    const remMajor = Number.parseInt(remote.version.split(".")[0] ?? "1", 10) || 1;

    return {
      checked: true,
      hasUpdate,
      currentVersion,
      latestVersion: remote.version,
      manifestUpdateRequired: hasUpdate && remMajor > curMajor,
      releaseUrl: fullRemote.releaseUrl,
      installerUrl: detectPlatformInstallerUrl(fullRemote),
      builtAt: fullRemote.builtAt,
    };
  } catch {
    return fallback;
  }
}

/**
 * Triggers a clean cache-busting reload once per target version when auto-update is enabled.
 * Returns true if reload was initiated.
 */
export function triggerSafeAutoReload(targetVersion: string): boolean {
  try {
    const alreadyTried = window.sessionStorage.getItem(RELOAD_GUARD_KEY);
    if (alreadyTried === targetVersion) {
      return false;
    }
    window.sessionStorage.setItem(RELOAD_GUARD_KEY, targetVersion);
    window.sessionStorage.setItem(UPDATED_NOTICE_KEY, targetVersion);
    const url = new URL(window.location.href);
    url.searchParams.set("v", targetVersion);
    window.location.replace(url.toString());
    return true;
  } catch {
    return false;
  }
}

export function consumeJustUpdatedNotice(): string | null {
  try {
    const v = window.sessionStorage.getItem(UPDATED_NOTICE_KEY);
    if (v) {
      window.sessionStorage.removeItem(UPDATED_NOTICE_KEY);
      return v;
    }
  } catch {
    // Ignore
  }
  return null;
}
