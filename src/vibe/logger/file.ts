/**
 * File Logger
 * Writes server logs to .tmp/.<name>.log — one file per server mode.
 * File and timestamp format resolved from env by loadEnvironment() before any
 * server code runs. All three env vars are user-overridable via .env:
 *   VIBE_LOG_TARGET    — file | db | none (default: resolved from VIBE_SERVER_MODE)
 *   VIBE_LOG_PATH      — directory (default: .tmp)
 *   VIBE_LOG_FILE      — filename  (default: resolved from VIBE_SERVER_MODE)
 *   VIBE_LOG_TIMESTAMP — format    (elapsed | iso, default: resolved from VIBE_SERVER_MODE)
 *
 * This module is lazy-imported by logger-core so it stays out of the static
 * module graph (Turbopack NFT safety). node:fs is statically imported here
 * because once this module loads we are always in a server context.
 */

import {
  appendFileSync,
  closeSync,
  existsSync,
  fstatSync,
  mkdirSync,
  openSync,
  readdirSync,
  readSync,
  renameSync,
  statSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { isAbsolute, join } from "node:path";

import { serializeLogRecord } from "./serialize";
import { redactLogLine, sanitizeLogText } from "./telemetry-privacy";
import type { LoggerMetadata } from "./types";

// Read at call time (not module init) so loadEnvironment() can set vars first.
function isFileTargetActive(): boolean {
  return process.env["VIBE_LOG_TARGET"] === "file";
}

function getLogDir(): string | null {
  if (!isFileTargetActive()) {
    return null;
  }
  const p = process.env["VIBE_LOG_PATH"];
  if (!p || p === "false") {
    return null;
  }
  return p;
}

/**
 * Resolve VIBE_LOG_PATH to an absolute directory.
 * Uses path.isAbsolute / path.join so Windows drive-letter paths like
 * "C:\\logs" are detected as absolute and relative paths join cleanly under
 * PROJECT_ROOT (no mixed-separator strings like "C:\\proj/.tmp").
 */
function resolveLogDir(logDir: string): string {
  if (isAbsolute(logDir)) {
    return logDir;
  }
  const projectRoot = process.env["PROJECT_ROOT"] ?? process.cwd();
  return join(projectRoot, logDir);
}

const _ESC = String.fromCodePoint(0x1b);
const _ansiRe = new RegExp(`${_ESC}\\[[0-9;]*m`, "g");
const stripAnsi = (s: string): string => s.replaceAll(_ansiRe, "");

function getLogFile(): string {
  return process.env["VIBE_LOG_FILE"] ?? ".atlas.log";
}

function getLogFilePath(filename: string): string | null {
  const logDir = getLogDir();
  if (!logDir) {
    return null;
  }
  const debugDir = resolveLogDir(logDir);
  if (!existsSync(debugDir)) {
    try {
      mkdirSync(debugDir, { recursive: true });
    } catch (error) {
      process.stderr.write(
        `Failed to create log dir at ${debugDir}: ${String(error)}\n`,
      );
    }
  }
  return join(debugDir, filename);
}

function getLogDirSync(): string | null {
  if (!isFileTargetActive()) {
    return null;
  }
  const p = process.env["VIBE_LOG_PATH"];
  if (!p || p === "false") {
    return null;
  }
  const debugDir = resolveLogDir(p);
  if (!existsSync(debugDir)) {
    mkdirSync(debugDir, { recursive: true });
  }
  return debugDir;
}

/**
 * Write a log entry to the active server log file (resolved from VIBE_LOG_FILE).
 * Single write function for all server modes — no routing logic here, that lives
 * in environment.ts where VIBE_LOG_FILE is set.
 * Format: ANSI-stripped plain text, optional JSON metadata on following lines.
 */
export function serverFileLog(
  message: string,
  data?: Record<string, LoggerMetadata>,
): void {
  try {
    const path = getLogFilePath(getLogFile());
    if (!path) {
      return;
    }
    const clean = sanitizeLogText(stripAnsi(message));
    const entry = data
      ? `${clean}\n${JSON.stringify(serializeLogRecord(data), null, 2)}\n`
      : `${clean}\n`;
    appendFileSync(path, entry, "utf-8");
  } catch (error) {
    process.stderr.write(`Server file log failed: ${String(error)}\n`);
  }
}

/**
 * Append a pre-formatted string to the server log file (no timestamp added).
 * Use for subprocess output (e.g. Next.js stdout) that already has its own formatting.
 * ANSI codes are stripped, credentials redacted, trailing whitespace trimmed.
 */
export function appendRawToServerLog(raw: string): void {
  try {
    const path = getLogFilePath(getLogFile());
    if (!path) {
      return;
    }
    const clean = redactLogLine(stripAnsi(raw)).trimEnd();
    if (!clean) {
      return;
    }
    appendFileSync(path, `${clean}\n`, "utf-8");
  } catch (error) {
    process.stderr.write(`Server file log (raw) failed: ${String(error)}\n`);
  }
}

export const SERVER_OFFLINE_LINE = "--- server offline ---";

/**
 * Appended to the previous run's log when it ends without the offline line:
 * the process died before any exit handler ran. A Bun panic, SIGKILL or a
 * kernel OOM kill all look like this; a Bun panic's report sits right above
 * because native stderr is teed into the log.
 */
export const SERVER_NO_SHUTDOWN_RECORD_LINE =
  "--- no shutdown record: the process died before its exit handlers ran (Bun panic, SIGKILL or OOM kill; see the lines above and `coredumpctl list bun`) ---";

/** Last non-empty line of a file, read from its final 4 KB. */
function lastNonEmptyLine(path: string): string | undefined {
  const fd = openSync(path, "r");
  try {
    const size = fstatSync(fd).size;
    const length = Math.min(size, 4096);
    const buffer = Buffer.alloc(length);
    readSync(fd, buffer, 0, length, size - length);
    const lines = buffer.toString("utf-8").split("\n");
    for (let index = lines.length - 1; index >= 0; index--) {
      const line = lines[index]?.trim();
      if (line) {
        return line;
      }
    }
    return undefined;
  } finally {
    closeSync(fd);
  }
}

/**
 * Start a server session with an empty log and keep the previous one as
 * `<log>.1`, so a crash that triggered the restart stays readable (two Atlas
 * dev deaths on 2026-12-19/20 were Bun panics whose reports the restart wiped).
 */
export function rotateServerLog(): void {
  try {
    const path = getLogFilePath(getLogFile());
    if (!path) {
      return;
    }
    if (existsSync(path) && statSync(path).size > 0) {
      if (lastNonEmptyLine(path) !== SERVER_OFFLINE_LINE) {
        appendFileSync(path, `${SERVER_NO_SHUTDOWN_RECORD_LINE}\n`, "utf-8");
      }
      renameSync(path, `${path}.1`);
    }
    writeFileSync(path, "", "utf-8");
  } catch (error) {
    process.stderr.write(`Failed to rotate server log: ${String(error)}\n`);
  }
}

let serverExitReason: string | undefined;

/**
 * Remember why the server is going down (signal, uncaught error). The first
 * reason wins: a crash that later triggers process.exit(1) keeps its cause.
 */
export function noteServerExitReason(reason: string): void {
  serverExitReason ??= reason.replaceAll("\n", " ").slice(0, 500);
}

/**
 * Write the exit reason and the offline line to the active server log file,
 * called on shutdown. The reason line is the last line before the offline line.
 */
export function writeServerLogOfflineHint(exitCode?: number): void {
  try {
    const debugDir = getLogDirSync();
    if (!debugDir) {
      return;
    }
    const parts = [
      serverExitReason,
      exitCode === undefined ? undefined : `exit code ${String(exitCode)}`,
    ].filter((part): part is string => part !== undefined);
    const reasonLine =
      parts.length > 0 ? `--- exit reason: ${parts.join(", ")} ---\n` : "";
    appendFileSync(
      join(debugDir, getLogFile()),
      `${reasonLine}${SERVER_OFFLINE_LINE}\n`,
      "utf-8",
    );
  } catch {
    // Best effort - process is exiting anyway
  }
}

/**
 * Name the per-tab sink using only bounded browser tab IDs. Reports without a
 * usable ID still reach the local log under a fixed filename.
 */
export function clientLogFilename(tabId: string): string {
  return /^[A-Za-z0-9_-]{1,80}$/.test(tabId)
    ? `vibe-client-${tabId}.log`
    : "vibe-client-unattributed.log";
}

/**
 * Append a log entry to a per-tab client log file (.tmp/vibe-client-{tabId}.log).
 * Called from the client-log API endpoint when a browser tab reports an error/warn.
 */
export function clientFileLog(
  tabId: string,
  message: string,
  data?: Record<string, LoggerMetadata>,
): void {
  try {
    const path = getLogFilePath(clientLogFilename(tabId));
    if (!path) {
      return;
    }
    const clean = sanitizeLogText(stripAnsi(message));
    const logEntry = data
      ? `${clean}\n${JSON.stringify(serializeLogRecord(data), null, 2)}\n`
      : `${clean}\n`;
    appendFileSync(path, logEntry, "utf-8");
  } catch (error) {
    process.stderr.write(`Client file log failed: ${String(error)}\n`);
  }
}

/**
 * Delete all vibe-client-*.log files - called on server start to clean up stale tab logs.
 */
export function truncateClientLogs(): void {
  try {
    const logDir = getLogDir();
    if (!logDir) {
      return;
    }
    const debugDir = resolveLogDir(logDir);
    let files: string[];
    try {
      files = readdirSync(debugDir);
    } catch {
      return; // dir doesn't exist yet - nothing to clean
    }
    for (const file of files) {
      if (file.startsWith("vibe-client-") && file.endsWith(".log")) {
        try {
          unlinkSync(join(debugDir, file));
        } catch {
          // best effort
        }
      }
    }
  } catch (error) {
    process.stderr.write(`Failed to truncate client logs: ${String(error)}\n`);
  }
}
