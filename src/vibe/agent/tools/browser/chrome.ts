/**
 * Starts and restarts the one Chrome that all agents and a person share.
 *
 * Whoever starts it gets the same browser: same profile, same key store for its
 * cookies, and a window whenever somebody is signed in to the desktop.
 */

import "server-only";

import { spawn } from "node:child_process";
import {
  copyFileSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

import { CPU_WEIGHT } from "next-vibe/core/utils/cpu-share";
import { connectLocalSqlite } from "next-vibe/core/utils/local-sqlite";
import type { EndpointLogger } from "next-vibe/logger/types";
import {
  abortTest,
  requireTestPreload,
} from "next-vibe/tooling/testing/production-guard.mjs";
import { z } from "zod";

import { isProcessLive } from "../../ai-stream/providers/native-agent/supervision/process-identity";
import { desktopSessionEnv, hasScreen } from "../desktop/shared/session-env";
import { sendCdp } from "./cdp";
import { CHROME_REMOTE_DEBUG_PORT } from "./config";
import { browserEnv } from "./env";
import { closeTabsOfEndedAgents, processOwner } from "./tabs";

const CHROME_URL = `http://127.0.0.1:${CHROME_REMOTE_DEBUG_PORT}`;
const SYSTEMD_RUN = "/usr/bin/systemd-run";

/**
 * "missing": no Chrome or Chromium on this machine.
 * "unreadable-logins": this start would make Chrome delete the saved logins.
 */
export type ChromeStatus =
  | "ready"
  | "not-ready"
  | "missing"
  | "unreadable-logins";

const cdpTargetsSchema = z.array(
  z.object({
    id: z.string(),
    url: z.string(),
    type: z.string(),
    webSocketDebuggerUrl: z.string(),
  }),
);
export type CDPTarget = z.infer<typeof cdpTargetsSchema>[number];

const versionSchema = z.object({ "User-Agent": z.string() });

/** Every open tab. The ids are Chrome's own and survive chrome-devtools-mcp. */
export async function listCDPTargets(): Promise<CDPTarget[]> {
  try {
    // oxlint-disable-next-line restricted/no-raw-fetch -- local Chrome DevTools Protocol
    const response = await fetch(`${CHROME_URL}/json`, {
      signal: AbortSignal.timeout(3000),
    });
    return cdpTargetsSchema
      .parse(await response.json())
      .filter((target) => target.type === "page");
  } catch {
    return [];
  }
}

/** Null: no Chrome answers on the port. */
async function runningMode(): Promise<"headless" | "visible" | null> {
  try {
    // oxlint-disable-next-line restricted/no-raw-fetch -- local Chrome DevTools Protocol
    const response = await fetch(`${CHROME_URL}/json/version`, {
      signal: AbortSignal.timeout(1000),
    });
    const version = versionSchema.parse(await response.json());
    return version["User-Agent"].includes("HeadlessChrome")
      ? "headless"
      : "visible";
  } catch {
    return null;
  }
}

export async function hasWindow(): Promise<boolean> {
  return (await runningMode()) === "visible";
}

function profileDir(): string {
  const home =
    process.env["HOME"] ??
    process.env["USERPROFILE"] ??
    (process.platform === "win32" ? "C:\\Users\\Default" : "/root");
  return (
    browserEnv.CHROME_USER_DATA_DIR ??
    (process.platform === "win32"
      ? `${process.env["LOCALAPPDATA"] ?? home}\\chrome-devtools-mcp\\chrome-profile`
      : `${home}/.cache/chrome-devtools-mcp/chrome-profile`)
  );
}

function findChromeBinary(): string {
  if (browserEnv.CHROME_EXECUTABLE_PATH) {
    return browserEnv.CHROME_EXECUTABLE_PATH;
  }
  const candidates =
    process.platform === "darwin"
      ? [
          "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
          "/Applications/Chromium.app/Contents/MacOS/Chromium",
        ]
      : process.platform === "win32"
        ? ["C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe"]
        : [
            "/usr/bin/google-chrome",
            "/usr/bin/google-chrome-stable",
            "/usr/bin/chromium",
            "/usr/bin/chromium-browser",
            "/snap/bin/chromium",
          ];
  return candidates.find(existsSync) ?? "chromium";
}

const countSchema = z.object({ count: z.number() });

/**
 * Whether Chrome would find cookies it cannot decrypt, which it deletes at the
 * start. On Linux "v10" cookies open with a key built into Chrome, all others
 * only with the desktop's key store.
 */
function hasUnreadableLogins(
  profile: string,
  env: NodeJS.ProcessEnv,
  logger: EndpointLogger,
): boolean {
  const cookies = join(profile, "Default", "Cookies");
  const keyStoreReachable =
    browserEnv.CHROME_PASSWORD_STORE !== "basic" &&
    Boolean(env["DBUS_SESSION_BUS_ADDRESS"]);
  if (
    process.platform !== "linux" ||
    keyStoreReachable ||
    !existsSync(cookies)
  ) {
    return false;
  }
  // A copy, because reading after a crash rolls an unfinished write back.
  const copyDir = mkdtempSync(join(tmpdir(), "browser-cookies-"));
  try {
    const copy = join(copyDir, "Cookies");
    copyFileSync(cookies, copy);
    if (existsSync(`${cookies}-journal`)) {
      copyFileSync(`${cookies}-journal`, `${copy}-journal`);
    }
    const database = connectLocalSqlite(copy);
    const { count } = countSchema.parse(
      database
        .prepare(
          "SELECT count(*) AS count FROM cookies WHERE length(encrypted_value) > 0 AND hex(substr(encrypted_value, 1, 3)) <> '763130'",
        )
        .get(),
    );
    database.close();
    if (count > 0) {
      logger.error(
        "[Browser] Not started: Chrome would delete logins it cannot read",
        {
          profile,
          cookies: count,
          passwordStore: browserEnv.CHROME_PASSWORD_STORE,
        },
      );
    }
    return count > 0;
  } catch (error) {
    logger.error("[Browser] Not started: the saved logins cannot be checked", {
      profile,
      error: error instanceof Error ? error.message : String(error),
    });
    return true;
  } finally {
    rmSync(copyDir, { recursive: true, force: true });
  }
}

/** One process at a time starts or restarts Chrome, the others wait for it. */
async function whileStarting<T>(work: () => Promise<T>): Promise<T | null> {
  const lock = `${profileDir()}.starting`;
  mkdirSync(dirname(lock), { recursive: true });
  for (let attempt = 0; attempt < 120; attempt++) {
    try {
      writeFileSync(lock, processOwner(process.pid), { flag: "wx" });
    } catch {
      try {
        if (!isProcessLive(readFileSync(lock, "utf8"))) {
          rmSync(lock, { force: true });
          continue;
        }
      } catch {
        // Released in between.
      }
      await sleep(250);
      continue;
    }
    try {
      return await work();
    } finally {
      rmSync(lock, { force: true });
    }
  }
  return null;
}

async function launch(
  env: NodeJS.ProcessEnv,
  headless: boolean,
  logger: EndpointLogger,
): Promise<ChromeStatus> {
  const profile = profileDir();
  if (hasUnreadableLogins(profile, env, logger)) {
    return "unreadable-logins";
  }
  logger.info("[Browser] Launching Chrome", { headless });
  const isLinux = process.platform === "linux";
  const args = [
    `--remote-debugging-port=${CHROME_REMOTE_DEBUG_PORT}`,
    "--no-first-run",
    "--no-default-browser-check",
    "--disable-background-networking",
    "--disable-sync",
    "--disable-extensions",
    // A window would give screenshots the colours of its screen.
    "--force-color-profile=srgb",
    "--disable-dev-shm-usage",
    ...(browserEnv.CHROME_SANDBOX
      ? []
      : [
          "--no-sandbox",
          "--disable-setuid-sandbox",
          "--disable-features=IsolateOrigins,site-per-process",
        ]),
    `--user-data-dir=${profile}`,
    // Without it Chrome picks the key store from the variables of its caller.
    ...(isLinux
      ? [`--password-store=${browserEnv.CHROME_PASSWORD_STORE}`]
      : []),
    "--no-startup-window",
    ...(headless ? ["--headless=new"] : []),
    // Only without X11: on Wayland a tab without a visible window has no
    // surface, and its screenshots are black.
    ...(isLinux && env["WAYLAND_DISPLAY"] && !env["DISPLAY"]
      ? ["--enable-features=UseOzonePlatform", "--ozone-platform=wayland"]
      : []),
  ];
  const chromeBinary = findChromeBinary();
  // A scope of its own: a timer or terminal that ends takes its processes along.
  // Its share of the processor: a page waited for a core behind checks and tests.
  const ownScope =
    isLinux &&
    existsSync(chromeBinary) &&
    existsSync(SYSTEMD_RUN) &&
    existsSync(join(env["XDG_RUNTIME_DIR"] ?? "", "systemd", "private"));
  const proc = spawn(
    ownScope ? SYSTEMD_RUN : chromeBinary,
    ownScope
      ? [
          "--user",
          "--scope",
          "--quiet",
          "--collect",
          `--property=CPUWeight=${String(CPU_WEIGHT.browser)}`,
          "--",
          chromeBinary,
          ...args,
        ]
      : args,
    { stdio: "ignore", detached: true, env },
  );
  // Keep why Chrome never came up, such as a sandbox crash in a container.
  let spawnError: string | null = null;
  let binaryMissing = false;
  let exitedEarly: { code: number | null; signal: string | null } | null = null;
  proc.on("error", (error) => {
    spawnError = error.message;
    binaryMissing = "code" in error && error.code === "ENOENT";
  });
  proc.on("exit", (code, signal) => {
    exitedEarly = { code, signal };
  });
  proc.unref();

  for (let attempt = 0; attempt < 20; attempt++) {
    await sleep(500);
    if (binaryMissing) {
      logger.error("[Browser] No Chrome or Chromium installed on this server", {
        chromeBinary,
        spawnError,
        chromeExecutablePathSet:
          browserEnv.CHROME_EXECUTABLE_PATH !== undefined,
      });
      return "missing";
    }
    if (await runningMode()) {
      logger.info("[Browser] Chrome ready");
      // Chrome may open a blank tab despite --no-startup-window.
      for (const target of await listCDPTargets()) {
        await sendCdp(CHROME_REMOTE_DEBUG_PORT, "Target.closeTarget", {
          targetId: target.id,
        });
      }
      return "ready";
    }
  }
  logger.warn("[Browser] Chrome did not become ready in time", {
    chromeBinary,
    headless,
    port: CHROME_REMOTE_DEBUG_PORT,
    spawnError,
    exitedEarly,
  });
  return "not-ready";
}

/** Ask Chrome to end, which saves its cookies, and wait until it is gone. */
async function stopChrome(): Promise<boolean> {
  await sendCdp(CHROME_REMOTE_DEBUG_PORT, "Browser.close");
  for (let attempt = 0; attempt < 40; attempt++) {
    // Chrome removes this link last, after everything is on disk.
    const held = lstatSync(join(profileDir(), "SingletonLock"), {
      throwIfNoEntry: false,
    });
    if (!held && !(await runningMode())) {
      return true;
    }
    await sleep(250);
  }
  return false;
}

/** Tabs that an agent or a person still uses. An empty one holds nothing. */
async function tabsInUse(): Promise<CDPTarget[]> {
  await closeTabsOfEndedAgents(CHROME_REMOTE_DEBUG_PORT);
  const tabs = await listCDPTargets();
  return tabs.filter(({ url }) => url !== "about:blank");
}

/** Chrome runs, or was started and came up. */
export async function ensureChrome(
  logger: EndpointLogger,
): Promise<ChromeStatus> {
  if (requireTestPreload()) {
    abortTest(
      "Browser tools use the shared Chromium profile. Launch an isolated browser in tests.",
    );
  }
  const mode = await runningMode();
  if (mode === "visible" || (mode && browserEnv.CHROME_HEADLESS)) {
    return "ready";
  }
  if (mode === "headless") {
    // Started before anybody signed in to the desktop.
    await showChrome(logger);
    return (await runningMode()) ? "ready" : "not-ready";
  }
  return (
    (await whileStarting(async () => {
      if (await runningMode()) {
        return "ready" as const;
      }
      const env = desktopSessionEnv();
      const noScreen = process.platform === "linux" && !hasScreen(env);
      return launch(env, browserEnv.CHROME_HEADLESS || noScreen, logger);
    })) ?? "not-ready"
  );
}

/**
 * Give the running Chrome a window. A headless one cannot get one later, so it
 * starts again with the same profile, and only while nobody has a tab open.
 */
export async function showChrome(
  logger: EndpointLogger,
): Promise<
  | { state: "visible" }
  | { state: "no-desktop" }
  | { state: "in-use"; tabs: CDPTarget[] }
  | { state: "failed"; status: ChromeStatus }
> {
  if (await hasWindow()) {
    return { state: "visible" };
  }
  const env = desktopSessionEnv();
  if (process.platform === "linux" && !hasScreen(env)) {
    return { state: "no-desktop" };
  }
  const result = await whileStarting(async () => {
    const mode = await runningMode();
    if (mode === "visible") {
      return { state: "visible" as const };
    }
    if (mode === "headless") {
      const tabs = await tabsInUse();
      if (tabs.length > 0) {
        return { state: "in-use" as const, tabs };
      }
      logger.info("[Browser] Restarting Chrome with a window");
      if (!(await stopChrome())) {
        return { state: "failed" as const, status: "not-ready" as const };
      }
    }
    const status = await launch(env, false, logger);
    return status === "ready"
      ? { state: "visible" as const }
      : { state: "failed" as const, status };
  });
  return result ?? { state: "failed", status: "not-ready" };
}
