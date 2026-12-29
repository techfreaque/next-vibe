import { afterAll, describe, expect, it } from "bun:test";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { renderToStaticMarkup } from "react-dom/server";

import { scopedTranslation } from "./i18n";
import type { InstallerBridge, InstallerInfo } from "./protocol";
import {
  LauncherScreen,
  resolveLauncherVersion,
} from "./renderer/screens/launcher";
import type { InstallerStore } from "./renderer/store";
import {
  DEFAULT_REPO_NAME,
  EMPTY_CONFIG,
  InstallerContext,
} from "./renderer/store";
import { findExistingInstall, readInstalledVersion } from "./state-file";

const tempDirs: string[] = [];

function createFakeCheckout(version?: string): string {
  const dir = mkdtempSync(path.join(os.tmpdir(), "installer-launcher-"));
  tempDirs.push(dir);
  mkdirSync(path.join(dir, "src/vibe/platforms/cli"), { recursive: true });
  writeFileSync(path.join(dir, "src/vibe/platforms/cli/vibe-runtime.ts"), "");
  if (version !== undefined) {
    writeFileSync(
      path.join(dir, "package.json"),
      JSON.stringify({ name: "next-vibe", version }),
    );
  }
  return dir;
}

afterAll(async () => {
  const { rm } = await import("node:fs/promises");
  for (const dir of tempDirs) {
    await rm(dir, { recursive: true, force: true });
  }
});

function createStubBridge(info: InstallerInfo): InstallerBridge {
  return {
    info: async () => info,
    pickFolder: async () => null,
    checkFolder: async (dir) => ({ path: dir, kind: "new", configured: false }),
    run: async () => ({
      ok: true,
      cancelled: false,
      state: null,
      error: "",
      hint: "",
    }),
    onLog: () => () => undefined,
    onState: () => () => undefined,
    ghStatus: async () => ({ installed: false, loggedIn: false, user: "" }),
    ghInstall: async () => ({ ok: true, error: "" }),
    ghLogin: async () => ({ ok: true, error: "" }),
    ghCancel: async () => undefined,
    onGhCode: () => () => undefined,
    ghCreate: async () => ({ ok: true, error: "", repoUrl: "" }),
    configure: async () => ({ ok: true, error: "" }),
    connectAccount: async () => ({ ok: true, error: "" }),
    checkAccount: async () => ({ result: "ok" }),
    checkProviderKey: async () => "unknown",
    stopServer: async () => ({ ok: true, error: "" }),
    serverRunning: async () => false,
    cancelRun: async () => false,
    removePartial: async () => ({ ok: true, error: "" }),
    getAutostart: async () => false,
    setAutostart: async (enabled) => enabled,
    pullUpdates: async () => ({ ok: true, error: "" }),
    resetPassword: async () => ({ ok: true, error: "" }),
    openApp: async () => undefined,
    openUrl: async () => undefined,
    openFolder: async () => undefined,
    quit: async () => undefined,
  };
}

function renderLauncher(
  info: InstallerInfo,
  locale: CountryLanguage = "en-US",
): string {
  const { t } = scopedTranslation.scopedT(locale);
  const store: InstallerStore = {
    t,
    locale,
    info,
    bridge: createStubBridge(info),
    go: () => undefined,
    folder: null,
    setFolder: () => undefined,
    installState: null,
    logs: [],
    pushLog: () => undefined,
    runSteps: async () => ({
      ok: true,
      cancelled: false,
      state: null,
      error: "",
      hint: "",
    }),
    sourceMode: "public",
    setSourceMode: () => undefined,
    repoName: DEFAULT_REPO_NAME,
    setRepoName: () => undefined,
    privateRepoUrl: "",
    setPrivateRepoUrl: () => undefined,
    config: EMPTY_CONFIG,
    setConfig: () => undefined,
    leaveLauncher: () => undefined,
  };
  return renderToStaticMarkup(
    <InstallerContext.Provider value={store}>
      <LauncherScreen />
    </InstallerContext.Provider>,
  );
}

describe("installer launcher version resolution", () => {
  it("reads the canonical version from a checkout package.json", () => {
    const dir = createFakeCheckout("3.3.4");
    expect(readInstalledVersion(dir)).toBe("3.3.4");
  });

  it("returns empty string when package.json is missing or invalid", () => {
    const missing = createFakeCheckout();
    expect(readInstalledVersion(missing)).toBe("");

    const broken = createFakeCheckout();
    writeFileSync(path.join(broken, "package.json"), "{not-json");
    expect(readInstalledVersion(broken)).toBe("");
  });

  it("includes the checkout version in findExistingInstall", () => {
    const dir = createFakeCheckout("3.3.4");
    writeFileSync(
      path.join(dir, ".env"),
      'VIBE_ADMIN_USER_EMAIL="owner@example.com"\n',
    );
    const stateDir = mkdtempSync(path.join(os.tmpdir(), "installer-state-"));
    tempDirs.push(stateDir);
    const stateFile = path.join(stateDir, "installer-state.json");
    writeFileSync(
      stateFile,
      JSON.stringify({
        installDir: dir,
        port: 3400,
        steps: {
          git: "done",
          bun: "done",
          clone: "done",
          dependencies: "done",
          server: "done",
        },
      }),
    );

    const previousStateFile = process.env["VIBE_STATE_FILE"];
    process.env["VIBE_STATE_FILE"] = stateFile;
    try {
      const existing = findExistingInstall();
      expect(existing).toEqual({
        installDir: dir,
        port: 3400,
        adminEmail: "owner@example.com",
        version: "3.3.4",
      });
    } finally {
      if (previousStateFile === undefined) {
        delete process.env["VIBE_STATE_FILE"];
      } else {
        process.env["VIBE_STATE_FILE"] = previousStateFile;
      }
    }
  });

  it("prefers the installed copy version and falls back to packaged appVersion", () => {
    expect(resolveLauncherVersion("3.3.5", "3.3.4")).toBe("3.3.5");
    expect(resolveLauncherVersion("", "3.3.4")).toBe("3.3.4");
    expect(resolveLauncherVersion(undefined, " 3.3.4 ")).toBe("3.3.4");
    expect(resolveLauncherVersion("", "")).toBe("");
  });

  it("renders the canonical version badge inside LauncherScreen", () => {
    const baseInfo: InstallerInfo = {
      platform: "linux",
      arch: "x64",
      osLocale: "en-US",
      defaultDir: "/tmp/unbottled.ai",
      prefersDark: false,
      appVersion: "3.3.4",
      repoSizeMb: 1150,
      existing: {
        installDir: "/tmp/unbottled.ai",
        port: 3400,
        adminEmail: "owner@example.com",
        version: "3.3.5",
      },
    };

    const withInstalledVersion = renderLauncher(baseInfo, "en-US");
    expect(withInstalledVersion).toContain('data-testid="launcher-version"');
    expect(withInstalledVersion).toContain("Version 3.3.5");

    const fallbackHtml = renderLauncher(
      {
        ...baseInfo,
        existing: {
          installDir: "/tmp/unbottled.ai",
          port: 3400,
          adminEmail: "owner@example.com",
        },
      },
      "pl-PL",
    );
    expect(fallbackHtml).toContain('data-testid="launcher-version"');
    expect(fallbackHtml).toContain("Wersja 3.3.4");
  });
});
