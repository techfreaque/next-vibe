/**
 * Desktop installer IPC protocol.
 *
 * Shared by the installer main process, its preload bridge and the React
 * renderer. Plain data only: everything crosses the Electron IPC boundary.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

export const DEFAULT_PORT = 3000;
export const INSTALLER_GRANT_FRAGMENT = "#installer-grant=";
export const INSTALLER_GRANT_PATTERN = /^[a-f0-9]{64}$/;

export function isInstallerLoginOrigin(origin: string): boolean {
  return /^http:\/\/localhost(?::[0-9]+)?$/.test(origin);
}

export function appAddress(port: number): string {
  const targetPort =
    Number.isInteger(port) && port > 0 && port <= 65_535 ? port : DEFAULT_PORT;
  return `http://localhost:${targetPort}`;
}

export function installerLoginUrl(
  port: number,
  locale: CountryLanguage,
  email = "",
): URL {
  const url = new URL(appAddress(port));
  url.pathname = `/${encodeURIComponent(locale)}/user/login`;
  if (email) {
    url.searchParams.set("email", email);
  }
  return url;
}

export const INSTALLER_CHANNELS = {
  info: "installer:info",
  pickFolder: "installer:pick-folder",
  checkFolder: "installer:check-folder",
  run: "installer:run",
  log: "installer:log",
  state: "installer:state",
  ghStatus: "installer:gh-status",
  ghInstall: "installer:gh-install",
  ghLogin: "installer:gh-login",
  ghCancel: "installer:gh-cancel",
  ghCode: "installer:gh-code",
  ghCreate: "installer:gh-create",
  configure: "installer:configure",
  connectAccount: "installer:connect-account",
  checkAccount: "installer:check-account",
  checkProviderKey: "installer:check-provider-key",
  stopServer: "installer:stop-server",
  serverRunning: "installer:server-running",
  cancelRun: "installer:cancel-run",
  removePartial: "installer:remove-partial",
  getAutostart: "installer:get-autostart",
  setAutostart: "installer:set-autostart",
  pullUpdates: "installer:pull-updates",
  resetPassword: "installer:reset-password",
  openApp: "installer:open-app",
  openUrl: "installer:open-url",
  openFolder: "installer:open-folder",
  quit: "installer:quit",
} as const;

/** Steps of the bundled install.sh / install.ps1 (`--steps` values). */
export const SCRIPT_STEPS = [
  "git",
  "bun",
  "clone",
  "dependencies",
  "server",
] as const;
export type ScriptStep = (typeof SCRIPT_STEPS)[number];

export const STEP_STATUSES = [
  "pending",
  "in_progress",
  "done",
  "error",
  "skipped",
] as const;
export type StepStatus = (typeof STEP_STATUSES)[number];

export type OsPlatform = "linux" | "darwin" | "win32" | "other";

/** Snapshot of the script state file the renderer cares about. */
export interface InstallState {
  installDir: string;
  checkoutMode: string;
  port: number;
  url: string;
  steps: Record<ScriptStep, StepStatus>;
  versions: { git: string; bun: string };
  lastError: string;
  lastHint: string;
}

/** A finished install found on this machine (launcher mode). */
export interface ExistingInstall {
  installDir: string;
  port: number;
  /** Admin email from the copy's .env ("" when not configured). */
  adminEmail: string;
  /** Running copy's package.json version ("" when unreadable). */
  version?: string;
}

export interface InstallerInfo {
  platform: OsPlatform;
  arch: string;
  osLocale: string;
  defaultDir: string;
  prefersDark: boolean;
  appVersion: string;
  existing: ExistingInstall | null;
  /** Download size of the repository (GitHub API), for progress and time left. */
  repoSizeMb: number;
}

export type FolderKind =
  | "new"
  | "empty"
  | "checkout"
  | "occupied"
  | "file"
  | "unwritable";

export interface FolderCheck {
  path: string;
  kind: FolderKind;
  /** Existing checkout whose .env already has a real admin login. */
  configured: boolean;
}

export interface PickFolderRequest {
  title: string;
  current: string;
}

export interface RunRequest {
  installDir: string;
  steps: ScriptStep[];
  port: number;
}

export interface RunResult {
  ok: boolean;
  /** Stopped by the user (Cancel). */
  cancelled: boolean;
  state: InstallState | null;
  error: string;
  hint: string;
}

export interface LogLine {
  text: string;
  isError: boolean;
}

export interface GhStatus {
  installed: boolean;
  loggedIn: boolean;
  user: string;
}

export interface GhCode {
  code: string;
  url: string;
}

export interface ActionResult {
  ok: boolean;
  error: string;
}

export interface GhCreateRequest {
  installDir: string;
  name: string;
}

export interface GhCreateResult extends ActionResult {
  repoUrl: string;
}

export type AiMode = "unbottled" | "keys" | "later";

/** Provider API keys by env key name (OPENROUTER_API_KEY, ...). */
export type ProviderKeyValues = Partial<Record<string, string>>;

export interface ConfigureRequest {
  installDir: string;
  adminEmail: string;
  adminPassword: string;
  aiMode: AiMode;
  providerKeys: ProviderKeyValues;
}

export interface ProviderKeyCheckRequest {
  envKey: string;
  value: string;
}

export type ProviderKeyCheckResult = "valid" | "invalid" | "unknown";

export interface ConnectAccountRequest {
  installDir: string;
  email: string;
  password: string;
}

export type AccountCheck = "ok" | "invalid" | "unreachable";

export interface AccountCheckResult {
  result: AccountCheck;
}

export interface ResetPasswordRequest {
  installDir: string;
  password: string;
}

export interface OpenAppRequest {
  installDir: string;
  port: number;
  locale: CountryLanguage;
  email?: string;
}

/** The API the preload script exposes as `window.vibeInstaller`. */
export interface InstallerBridge {
  info: () => Promise<InstallerInfo>;
  pickFolder: (request: PickFolderRequest) => Promise<string | null>;
  checkFolder: (dir: string) => Promise<FolderCheck>;
  run: (request: RunRequest) => Promise<RunResult>;
  onLog: (handler: (line: LogLine) => void) => () => void;
  onState: (handler: (state: InstallState) => void) => () => void;
  ghStatus: () => Promise<GhStatus>;
  ghInstall: () => Promise<ActionResult>;
  ghLogin: () => Promise<ActionResult>;
  ghCancel: () => Promise<void>;
  onGhCode: (handler: (code: GhCode) => void) => () => void;
  ghCreate: (request: GhCreateRequest) => Promise<GhCreateResult>;
  configure: (request: ConfigureRequest) => Promise<ActionResult>;
  connectAccount: (request: ConnectAccountRequest) => Promise<ActionResult>;
  /** Signs in to unbottled.ai once to verify the credentials (nothing stored). */
  checkAccount: (request: ConnectAccountRequest) => Promise<AccountCheckResult>;
  /** One free request to the provider to see whether a key works. */
  checkProviderKey: (
    request: ProviderKeyCheckRequest,
  ) => Promise<ProviderKeyCheckResult>;
  /** Stops the server the installer started for this folder. */
  stopServer: (installDir: string) => Promise<ActionResult>;
  /** Whether the server started for this folder is alive. */
  serverRunning: (installDir: string) => Promise<boolean>;
  /** Stops the running script step (download / packages). */
  cancelRun: () => Promise<boolean>;
  /** Removes a half-finished download in a folder the installer created. */
  removePartial: (installDir: string) => Promise<ActionResult>;
  /** "Start when I log in". */
  getAutostart: () => Promise<boolean>;
  setAutostart: (enabled: boolean) => Promise<boolean>;
  /** git pull --ff-only in the copy (server must be stopped first). */
  pullUpdates: (installDir: string) => Promise<ActionResult>;
  /** Writes a new admin password to .env (applied on the next start). */
  resetPassword: (request: ResetPasswordRequest) => Promise<ActionResult>;
  openApp: (request: OpenAppRequest) => Promise<void>;
  openUrl: (url: string) => Promise<void>;
  openFolder: (dir: string) => Promise<void>;
  quit: () => Promise<void>;
}
