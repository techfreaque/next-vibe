/**
 * Instance configuration from the installer's Configure step.
 *
 * Writes the admin login and the optional AI key into the checkout's `.env`
 * before the first server start (the dev seeds sync the admin from it), and
 * connects an unbottled.ai account through the existing `unbottled-login`
 * CLI endpoint once the server is up. No secret is logged.
 */

/* eslint-disable i18next/no-literal-string */
// Main process only: env keys and CLI arguments, no user-facing text.

import { randomBytes } from "node:crypto";
import { copyFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

import { findProviderKey, PROVIDER_KEYS } from "../../../env/providers/catalog";
import { checkProviderKey } from "../../../env/providers/check-key";
import {
  DEFAULT_ADMIN_EMAIL,
  DEFAULT_ADMIN_PASSWORD,
} from "../../../identity/default-admin-password";
import { getSetupPhase, SETUP_STATE } from "../../../identity/setup-state";
import type {
  AccountCheckResult,
  ActionResult,
  ConfigureRequest,
  ConnectAccountRequest,
  LogLine,
  ProviderKeyCheckRequest,
  ProviderKeyCheckResult,
  ResetPasswordRequest,
} from "./protocol";
import { bunExecutable, childEnv, serverPort, spawnLogged } from "./runner";
import { isNextVibeCheckout } from "./state-file";

const UNBOTTLED_URL = "https://unbottled.ai";
const JWT_PLACEHOLDER = "REPLACE_WITH_openssl_rand_hex_32_output";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Quotes a dotenv value with a quote character the value does not contain. */
export function quoteEnvValue(value: string): string | null {
  if (/[\r\n]/.test(value)) {
    return null;
  }
  for (const quote of ['"', "'", "`"]) {
    if (!value.includes(quote)) {
      return `${quote}${value}${quote}`;
    }
  }
  return null;
}

/** Sets KEY in dotenv text, replacing an active or commented line. */
export function setEnvValue(
  content: string,
  key: string,
  value: string,
): string | null {
  const quoted = quoteEnvValue(value);
  if (quoted === null) {
    return null;
  }
  const line = `${key}=${quoted}`;
  const active = new RegExp(`^${key}=.*$`, "m");
  if (active.test(content)) {
    return content.replace(active, () => line);
  }
  const commented = new RegExp(`^#\\s*${key}=.*$`, "m");
  if (commented.test(content)) {
    return content.replace(commented, () => line);
  }
  const separator = content.endsWith("\n") || content === "" ? "" : "\n";
  return `${content}${separator}${line}\n`;
}

export function readEnvValue(content: string, key: string): string | null {
  const match = new RegExp(`^${key}=(.*)$`, "m").exec(content);
  if (!match?.[1]) {
    return null;
  }
  return match[1].trim().replace(/^(["'`])(.*)\1$/, "$2");
}

export function hasConfiguredEnv(installDir: string): boolean {
  const envPath = path.join(installDir, ".env");
  if (!existsSync(envPath)) {
    return false;
  }
  const content = readFileSync(envPath, "utf-8");
  const email = readEnvValue(content, "VIBE_ADMIN_USER_EMAIL");
  return Boolean(email) && email !== "admin@please.change.me";
}

function fail(error: string): ActionResult {
  return { ok: false, error };
}

export function writeConfiguration(request: ConfigureRequest): ActionResult {
  if (!isNextVibeCheckout(request.installDir)) {
    return fail("checkout missing");
  }
  if (!EMAIL_PATTERN.test(request.adminEmail)) {
    return fail("invalid email");
  }
  if (request.adminPassword.length < 8) {
    return fail("password too short");
  }
  const envPath = path.join(request.installDir, ".env");
  const examplePath = path.join(request.installDir, ".env.example");
  if (!existsSync(envPath) && existsSync(examplePath)) {
    copyFileSync(examplePath, envPath);
  }
  let content = existsSync(envPath) ? readFileSync(envPath, "utf-8") : "";
  const setupPhase = getSetupPhase({
    VIBE_ADMIN_USER_EMAIL:
      readEnvValue(content, "VIBE_ADMIN_USER_EMAIL") ?? DEFAULT_ADMIN_EMAIL,
    VIBE_ADMIN_USER_PASSWORD:
      readEnvValue(content, "VIBE_ADMIN_USER_PASSWORD") ??
      DEFAULT_ADMIN_PASSWORD,
    VIBE_SETUP_STATE: readEnvValue(content, "VIBE_SETUP_STATE") ?? undefined,
  });

  const updates: [string, string][] = [
    ["VIBE_ADMIN_USER_EMAIL", request.adminEmail.trim()],
    ["VIBE_ADMIN_USER_PASSWORD", request.adminPassword],
    [
      "VIBE_SETUP_STATE",
      setupPhase === "complete" || setupPhase === "configured"
        ? SETUP_STATE.COMPLETE
        : SETUP_STATE.IN_PROGRESS,
    ],
    // An installed copy signs in with its own admin login, no seeded users.
    ["VIBE_DEV_QUICK_LOGIN", "false"],
  ];
  const jwt = readEnvValue(content, "JWT_SECRET_KEY");
  if (!jwt || jwt === JWT_PLACEHOLDER) {
    updates.push(["JWT_SECRET_KEY", randomBytes(32).toString("hex")]);
  }
  if (request.aiMode === "keys") {
    // Only keys the env definitions declare as provider keys reach .env.
    for (const provider of PROVIDER_KEYS) {
      const value = request.providerKeys[provider.envKey]?.trim();
      if (value) {
        updates.push([provider.envKey, value]);
      }
    }
  }
  for (const [key, value] of updates) {
    const next = setEnvValue(content, key, value);
    if (next === null) {
      return fail(`unsupported characters in ${key}`);
    }
    content = next;
  }
  writeFileSync(envPath, content, { mode: 0o600 });
  return { ok: true, error: "" };
}

/** Connects the instance to an unbottled.ai account (server must be up). */
export async function connectUnbottledAccount(
  request: ConnectAccountRequest,
  onLog: (line: LogLine) => void,
): Promise<ActionResult> {
  const runtime = path.join(
    request.installDir,
    "src",
    "vibe",
    "platforms",
    "cli",
    "vibe-runtime.ts",
  );
  if (!existsSync(runtime)) {
    return { ok: false, error: "checkout missing" };
  }
  onLog({ text: `Connecting to ${UNBOTTLED_URL}`, isError: false });
  // The CLI must see this copy's own URL (the port the server really got),
  // or it registers and probes whatever else listens on the default port.
  const env = childEnv();
  const port = serverPort(request.installDir);
  if (port !== null) {
    env["NEXT_PUBLIC_APP_URL"] = `http://localhost:${port}`;
  }
  const { done } = spawnLogged(
    bunExecutable(),
    [
      runtime,
      "unbottled-login",
      `--email=${request.email.trim()}`,
      `--password=${request.password}`,
      `--remoteUrl=${UNBOTTLED_URL}`,
    ],
    { cwd: request.installDir, env },
    onLog,
  );
  // The CLI exits non-zero when the connect fails; warnings in its log (a
  // slow first sync, a retried request) are not a failure.
  const connected = (await done) === 0;
  return { ok: connected, error: connected ? "" : "connect failed" };
}

const LOGIN_TIMEOUT_MS = 15_000;

/**
 * Verifies unbottled.ai credentials with one sign-in, the same request the
 * instance's own connect flow sends (lead cookie from a first GET, then the
 * public login endpoint). The session it creates is not kept.
 */
export async function checkUnbottledAccount(
  request: ConnectAccountRequest,
): Promise<AccountCheckResult> {
  try {
    // oxlint-disable-next-line restricted/no-raw-fetch -- external API (unbottled.ai login check)
    const ping = await fetch(
      `${UNBOTTLED_URL}/api/en-GLOBAL/user/public/login`,
      {
        method: "GET",
        signal: AbortSignal.timeout(LOGIN_TIMEOUT_MS),
      },
    );
    const leadCookie = ping.headers
      .getSetCookie()
      .map((cookie) => /^(lead_id[^=]*)=([^;]+)/.exec(cookie))
      .find((match) => match !== null);
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (leadCookie?.[1] && leadCookie[2]) {
      headers["Cookie"] = `${leadCookie[1]}=${leadCookie[2]}`;
    }
    // oxlint-disable-next-line restricted/no-raw-fetch -- external API (unbottled.ai login check)
    const login = await fetch(
      `${UNBOTTLED_URL}/api/en-GLOBAL/user/public/login`,
      {
        method: "POST",
        headers,
        body: JSON.stringify({
          email: request.email.trim(),
          password: request.password,
          rememberMe: false,
        }),
        signal: AbortSignal.timeout(LOGIN_TIMEOUT_MS),
      },
    );
    if (login.ok) {
      return { result: "ok" };
    }
    if (login.status === 400 || login.status === 401 || login.status === 403) {
      return { result: "invalid" };
    }
    return { result: "unreachable" };
  } catch {
    return { result: "unreachable" };
  }
}

/**
 * Checks one provider key with the free request its env field declares.
 * Keys without a check (or unknown names) come back "unknown": never a block.
 */
export async function checkInstallerProviderKey(
  request: ProviderKeyCheckRequest,
): Promise<ProviderKeyCheckResult> {
  const provider = findProviderKey(request.envKey);
  if (!provider?.check) {
    return "unknown";
  }
  return await checkProviderKey(provider.check, request.value);
}

/** New admin password for an installed copy (the dev seeds sync it on start). */
export function writeAdminPassword(
  request: ResetPasswordRequest,
): ActionResult {
  if (!isNextVibeCheckout(request.installDir)) {
    return fail("checkout missing");
  }
  if (request.password.length < 8) {
    return fail("password too short");
  }
  const envPath = path.join(request.installDir, ".env");
  const content = existsSync(envPath) ? readFileSync(envPath, "utf-8") : "";
  const next = setEnvValue(
    content,
    "VIBE_ADMIN_USER_PASSWORD",
    request.password,
  );
  if (next === null) {
    return fail("unsupported characters in password");
  }
  writeFileSync(envPath, next, { mode: 0o600 });
  return { ok: true, error: "" };
}

/** Fast-forwards the copy to the latest version of its branch. */
export async function pullUpdates(
  installDir: string,
  onLog: (line: LogLine) => void,
): Promise<ActionResult> {
  if (!isNextVibeCheckout(installDir)) {
    return fail("checkout missing");
  }
  const { done } = spawnLogged(
    "git",
    ["pull", "--ff-only", "--progress"],
    { cwd: installDir, env: childEnv() },
    onLog,
  );
  const code = await done;
  return code === 0 ? { ok: true, error: "" } : fail("git pull failed");
}
