/**
 * Installer state file (written by install.sh / install.ps1).
 *
 * Same location the scripts default to, so a terminal install and the desktop
 * installer resume each other.
 */

/* eslint-disable i18next/no-literal-string */
// Main process only: paths and JSON keys, no user-facing text.

import { existsSync, readFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";

import { z } from "zod";

import type { ExistingInstall, InstallState, StepStatus } from "./protocol";
import { STEP_STATUSES } from "./protocol";

const stepStatusSchema = z
  .string()
  .optional()
  .transform((value): StepStatus => {
    const match = STEP_STATUSES.find((status) => status === value);
    return match ?? "pending";
  });

const stateFileSchema = z.object({
  installDir: z.string().optional().default(""),
  checkoutMode: z.string().optional().default(""),
  port: z.number().optional().default(3000),
  url: z.string().optional().default(""),
  steps: z
    .object({
      git: stepStatusSchema,
      bun: stepStatusSchema,
      clone: stepStatusSchema,
      dependencies: stepStatusSchema,
      server: stepStatusSchema,
    })
    .optional()
    .default({
      git: "pending",
      bun: "pending",
      clone: "pending",
      dependencies: "pending",
      server: "pending",
    }),
  versions: z
    .object({
      git: z.string().optional().default(""),
      bun: z.string().optional().default(""),
    })
    .optional()
    .default({ git: "", bun: "" }),
  lastError: z.string().optional().default(""),
  lastHint: z.string().optional().default(""),
});

export function stateDir(): string {
  if (process.platform === "win32") {
    const localAppData =
      process.env["LOCALAPPDATA"] ??
      path.join(os.homedir(), "AppData", "Local");
    return path.join(localAppData, "next-vibe");
  }
  const xdgState =
    process.env["XDG_STATE_HOME"] ?? path.join(os.homedir(), ".local", "state");
  return path.join(xdgState, "next-vibe");
}

export function stateFilePath(): string {
  return (
    process.env["VIBE_STATE_FILE"] ??
    path.join(stateDir(), "installer-state.json")
  );
}

export function readInstallState(): InstallState | null {
  const file = stateFilePath();
  if (!existsSync(file)) {
    return null;
  }
  try {
    const raw: string = readFileSync(file, "utf-8");
    const parsed = stateFileSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

const packageVersionSchema = z.object({
  version: z.string().trim().min(1),
});

export function isNextVibeCheckout(dir: string): boolean {
  return existsSync(
    path.join(dir, "src", "vibe", "platforms", "cli", "vibe-runtime.ts"),
  );
}

/** Reads the canonical version field from a local copy's package.json. */
export function readInstalledVersion(installDir: string): string {
  const pkgPath = path.join(installDir, "package.json");
  if (!existsSync(pkgPath)) {
    return "";
  }
  try {
    const raw: string = readFileSync(pkgPath, "utf-8");
    const parsed = packageVersionSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data.version : "";
  } catch {
    return "";
  }
}

/** A previous run that got all the way to a running server. */
export function findExistingInstall(): ExistingInstall | null {
  const state = readInstallState();
  if (
    !state ||
    state.steps.server !== "done" ||
    !state.installDir ||
    !isNextVibeCheckout(state.installDir)
  ) {
    return null;
  }
  const envPath = path.join(state.installDir, ".env");
  const envText = existsSync(envPath) ? readFileSync(envPath, "utf-8") : "";
  const email = /^VIBE_ADMIN_USER_EMAIL=["'`]?([^"'`\s]+)/m.exec(envText)?.[1];
  return {
    installDir: state.installDir,
    port: state.port,
    adminEmail: email && email !== "admin@please.change.me" ? email : "",
    version: readInstalledVersion(state.installDir),
  };
}
