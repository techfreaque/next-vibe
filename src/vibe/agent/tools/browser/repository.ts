/**
 * Browser API Repository
 *
 * All agents share one Chrome. Each vibe process drives it through its own
 * chrome-devtools-mcp process. Which agent owns which tab is in `tabs.ts`.
 *
 * A caller only ever sees and drives its own tabs. `new_page` replaces them by
 * default (replacePage=true) or adds one. The page numbers callers see are ours:
 * those of chrome-devtools-mcp differ in every process and are looked up by the
 * tab's Chrome target id.
 *
 * select_page + tool call run under one lock per process, because the selected
 * page is global state in chrome-devtools-mcp.
 */

import "server-only";

import type { ChildProcess } from "node:child_process";
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";

import { and, eq, inArray } from "drizzle-orm";
import { chatThreads } from "next-vibe/agent/chat/db";
import { ThreadStreamingState } from "next-vibe/agent/chat/enum";
import { getStorageAdapter } from "next-vibe/agent/chat/storage/index";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  type ContentBlock,
  type ContentResponse,
  createContentResponse,
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { type WidgetData, WidgetDataSchema } from "next-vibe/core/utils/json";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";
import { isCliPlatform, Platform } from "next-vibe/platforms/platforms";
import { codingAgentPid } from "next-vibe/tooling/check/repository/agent-guard";
import {
  abortTest,
  requireTestPreload,
} from "next-vibe/tooling/testing/production-guard.mjs";
import { z } from "zod";

import { sendCdp, whileDrawing } from "./cdp";
import { CHROME_REMOTE_DEBUG_PORT, getChromeMCPConfig } from "./config";
import { BrowserTool, BrowserToolStatus } from "./enum";
import { browserEnv } from "./env";
import type { BrowserT } from "./i18n";
import {
  activeTab,
  closeTab,
  closeTabsOfEndedAgents,
  closeTabsOfThreads,
  findOwnTab,
  listOwnTabs,
  openTab,
  otherThreadsWithTabs,
  type OwnedTab,
  processOwner,
  saveTab,
  type TabOwner,
  TERMINAL_OWNER,
} from "./tabs";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface MCPBridgeResponse {
  success: boolean;
  result: Array<{
    type: string;
    text?: string;
    data?: string;
    mimeType?: string;
  }>;
  status: string[];
  executionId: string;
}

interface MCPRequest {
  jsonrpc: "2.0";
  id: number;
  method: string;
  params?: Record<string, WidgetData>;
}

interface MCPResponse {
  jsonrpc: "2.0";
  id: number;
  result?: WidgetData;
  error?: { code: number; message: string; data?: WidgetData };
}

const mcpResponseSchema: z.ZodType<MCPResponse> = z.object({
  jsonrpc: z.literal("2.0"),
  id: z.number(),
  result: WidgetDataSchema.optional(),
  error: z
    .object({
      code: z.number(),
      message: z.string(),
      data: WidgetDataSchema.optional(),
    })
    .optional(),
});

const mcpToolResultSchema = z.object({
  content: z
    .array(
      z.object({
        type: z.string(),
        text: z.string().optional(),
        data: z.string().optional(),
        mimeType: z.string().optional(),
      }),
    )
    .optional(),
  isError: z.boolean().optional(),
  structuredContent: z
    .object({
      pages: z
        .array(
          z.object({
            id: z.number(),
            url: z.string(),
            title: z.string().optional(),
            selected: z.boolean(),
            /** From our patch of chrome-devtools-mcp. */
            targetId: z.string(),
          }),
        )
        .optional(),
    })
    .optional(),
});

type MCPToolResult = z.infer<typeof mcpToolResultSchema>;
type MCPPage = NonNullable<
  NonNullable<MCPToolResult["structuredContent"]>["pages"]
>[number];

const cdpTargetsSchema = z.array(
  z.object({
    id: z.string(),
    url: z.string(),
    type: z.string(),
    webSocketDebuggerUrl: z.string(),
  }),
);

const parsedArgsSchema = z.record(z.string(), WidgetDataSchema);

interface PendingRequest {
  resolve: (r: MCPResponse) => void;
  reject: (e: Error) => void;
}

/** Shared chrome-devtools-mcp process (one per Bun server instance). */
interface MCPProcess {
  proc: ChildProcess;
  nextId: number;
  pending: Map<number, PendingRequest>;
  initialized: boolean;
  mutex: Promise<void>;
  /**
   * Tabs (by Chrome target id) that have a snapshot inside THIS chrome-devtools-mcp
   * process, mapped to caller uid → live uid. An empty map means the caller's
   * uids are live as-is. Snapshots exist only in MCP memory, so a fresh process
   * (CLI call, restart) starts with none - see {@link resolveCallerUids}.
   */
  liveSnapshots: Map<string, Map<string, string>>;
  /** What this process emulates in which tab, see {@link restoreEmulation}. */
  liveEmulations: Map<string, string>;
}

/** One `uid=… ` line of an a11y snapshot: the uid and the rest of its line. */
type SnapshotEntry = [uid: string, signature: string];

// ---------------------------------------------------------------------------
// Shared chrome-devtools-mcp process singleton
// Stored on globalThis so it survives hot-reload module re-imports within the
// same MCP process. Each dynamic import() re-executes the module, but
// globalThis persists for the lifetime of the process.
// ---------------------------------------------------------------------------

declare global {
  // eslint-disable-next-line no-var
  var __browserMCP: MCPProcess | null | undefined;
  /**
   * Global MCP startup mutex. Serializes the single chrome-devtools-mcp startup
   * so concurrent first-callers don't each spawn their own process.
   */
  // eslint-disable-next-line no-var
  var __mcpInitMutex: Promise<MCPProcess | null> | undefined;
  /**
   * Global tool-call mutex. Everything that touches chrome-devtools-mcp state
   * (own tab + select_page + tool_call) runs inside this single lock.
   * select_page is global state — the only safe model is full serialization.
   */
  // eslint-disable-next-line no-var
  var __mcpToolMutex: Promise<void> | undefined;
}

function getSharedMCP(): MCPProcess | null {
  return globalThis.__browserMCP ?? null;
}
function setSharedMCP(mcp: MCPProcess | null): void {
  globalThis.__browserMCP = mcp;
}

function isMCPAlive(mcp: MCPProcess): boolean {
  return mcp.proc.exitCode === null && mcp.proc.pid !== undefined;
}

function createMCPProcess(logger: EndpointLogger): MCPProcess {
  const config = getChromeMCPConfig();
  const proc = spawn(config.command, config.args, {
    stdio: ["pipe", "pipe", "pipe"],
    env: { ...process.env, ...config.env },
  });

  const mcp: MCPProcess = {
    proc,
    nextId: 1,
    pending: new Map(),
    initialized: false,
    mutex: Promise.resolve(),
    liveSnapshots: new Map(),
    liveEmulations: new Map(),
  };

  let buf = "";
  proc.stdout?.on("data", (chunk: Buffer) => {
    buf += chunk.toString();
    const lines = buf.split("\n");
    buf = lines.pop() ?? "";
    for (const line of lines) {
      if (!line.trim()) {
        continue;
      }
      try {
        const parsedMsg = mcpResponseSchema.safeParse(JSON.parse(line));
        if (!parsedMsg.success) {
          continue;
        }
        const msg = parsedMsg.data;
        const cb = mcp.pending.get(msg.id);
        if (cb) {
          mcp.pending.delete(msg.id);
          if (msg.error) {
            cb.reject(new Error(msg.error.message));
          } else {
            cb.resolve(msg);
          }
        }
      } catch {
        // ignore unparseable lines
      }
    }
  });

  proc.stderr?.on("data", (chunk: Buffer) => {
    // chrome-devtools-mcp prints a fixed disclaimer/usage-statistics banner on
    // every start. Only THAT known text is downgraded - any other stderr
    // (whatever its wording) stays a warning, so unknown failures surface.
    const data = chunk.toString().trim();
    const isKnownBanner =
      /^(chrome-devtools-mcp exposes content|Avoid sharing sensitive|Performance tools may send trace URLs|Google collects usage statistics|turning off usage statistics|For more details, visit: https:\/\/github\.com\/ChromeDevTools)/.test(
        data,
      ) &&
      !/error|fail|exception|cannot|could not|unable|denied|refused|crash/i.test(
        data,
      );
    if (isKnownBanner) {
      logger.info("[Browser] chrome-devtools-mcp stderr", { data });
    } else {
      logger.warn("[Browser] chrome-devtools-mcp stderr", { data });
    }
  });

  // A missing command emits "error" and, under Bun, no "exit": unheard it
  // crashes the whole server, so log it and fail the pending calls here.
  proc.on("error", (spawnErr) => {
    logger.error("[Browser] chrome-devtools-mcp failed to start", {
      command: config.command,
      error: spawnErr.message,
    });
    for (const cb of mcp.pending.values()) {
      cb.reject(new Error("chrome-devtools-mcp failed to start"));
    }
    mcp.pending.clear();
  });

  proc.on("exit", (code) => {
    logger.warn("[Browser] chrome-devtools-mcp exited", { code });
    for (const cb of mcp.pending.values()) {
      cb.reject(new Error("chrome-devtools-mcp exited"));
    }
    mcp.pending.clear();
    if (getSharedMCP() === mcp) {
      setSharedMCP(null);
    }
  });

  return mcp;
}

/** The browser gave no answer in time. */
class BrowserTimeoutError extends Error {
  constructor(readonly timeoutMs: number) {
    super(`chrome-devtools-mcp gave no answer within ${String(timeoutMs)}ms`);
  }
}

export function sendRaw(
  mcp: MCPProcess,
  req: MCPRequest,
): Promise<MCPResponse> {
  return new Promise((resolve, reject) => {
    const { timeout } = getChromeMCPConfig();
    const timer = setTimeout(() => {
      mcp.pending.delete(req.id);
      // It can be stuck in this call: the next call starts a fresh process.
      if (getSharedMCP() === mcp) {
        setSharedMCP(null);
      }
      mcp.proc.kill();
      reject(new BrowserTimeoutError(timeout));
    }, timeout);
    mcp.pending.set(req.id, {
      resolve: (response) => {
        clearTimeout(timer);
        resolve(response);
      },
      reject: (error) => {
        clearTimeout(timer);
        reject(error);
      },
    });
    mcp.proc.stdin?.write(`${JSON.stringify(req)}\n`);
  });
}

async function doEnsureMCP(logger: EndpointLogger): Promise<MCPProcess | null> {
  const existing = getSharedMCP();
  if (existing && isMCPAlive(existing)) {
    return existing;
  }

  logger.info("[Browser] Starting chrome-devtools-mcp");
  const mcp = createMCPProcess(logger);

  await new Promise<void>((resolve) => {
    setTimeout(resolve, 2000);
  });

  try {
    const resp = await sendRaw(mcp, {
      jsonrpc: "2.0",
      id: mcp.nextId++,
      method: "initialize",
      params: {
        protocolVersion: "2024-11-05",
        capabilities: { tools: { listChanged: true } },
        clientInfo: { name: "next-vibe-browser", version: "1.0.0" },
      },
    });
    if (resp.error) {
      logger.error("[Browser] chrome-devtools-mcp init error", {
        message: resp.error.message,
      });
      mcp.proc.kill();
      return null;
    }
    mcp.initialized = true;
    setSharedMCP(mcp);
    logger.info("[Browser] chrome-devtools-mcp ready");
    return mcp;
  } catch (e) {
    logger.error("[Browser] chrome-devtools-mcp init failed", {
      error: e instanceof Error ? e.message : String(e),
    });
    mcp.proc.kill();
    return null;
  }
}

/**
 * Get or start the single chrome-devtools-mcp process.
 * Serialized via a global promise so concurrent first-callers don't each
 * spawn their own process.
 */
async function ensureMCP(logger: EndpointLogger): Promise<MCPProcess | null> {
  // Fast path: already alive, no lock needed.
  const existing = getSharedMCP();
  if (existing && isMCPAlive(existing)) {
    return existing;
  }
  // Serialize startup: chain onto the global init mutex.
  if (!globalThis.__mcpInitMutex) {
    globalThis.__mcpInitMutex = doEnsureMCP(logger).finally(() => {
      globalThis.__mcpInitMutex = undefined;
    });
  }
  return globalThis.__mcpInitMutex;
}

// ---------------------------------------------------------------------------
// Chrome management
// ---------------------------------------------------------------------------

async function isChromeReady(): Promise<boolean> {
  try {
    // oxlint-disable-next-line restricted/no-raw-fetch
    const r = await fetch(
      `http://127.0.0.1:${CHROME_REMOTE_DEBUG_PORT}/json/version`,
      {
        signal: AbortSignal.timeout(1000),
      },
    );
    return r.ok;
  } catch {
    return false;
  }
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

/**
 * Whether Chrome runs (or was launched and came up). "missing" = no Chrome or
 * Chromium binary on this machine: the spawn failed with ENOENT, so waiting
 * and then asking chrome-devtools-mcp for pages can only fail again.
 */
type ChromeStatus = "ready" | "not-ready" | "missing";

async function ensureChrome(logger: EndpointLogger): Promise<ChromeStatus> {
  if (requireTestPreload()) {
    abortTest(
      "Browser tools use the shared Chromium profile. Launch an isolated browser in tests.",
    );
  }
  if (await isChromeReady()) {
    return "ready";
  }

  logger.info("[Browser] Launching Chrome");
  const isLinux = process.platform === "linux";
  const waylandDisplay = process.env["WAYLAND_DISPLAY"];
  const homeDir =
    process.env["HOME"] ??
    process.env["USERPROFILE"] ??
    (process.platform === "win32" ? "C:\\Users\\Default" : "/root");
  const userDataDir =
    browserEnv.CHROME_USER_DATA_DIR ??
    (process.platform === "win32"
      ? `${process.env["LOCALAPPDATA"] ?? homeDir}\\chrome-devtools-mcp\\chrome-profile`
      : `${homeDir}/.cache/chrome-devtools-mcp/chrome-profile`);

  // Use headless mode when explicitly requested, or when on Linux without any
  // display (neither X11 nor Wayland). With a display available, prefer X11
  // over Wayland because Chrome on Wayland needs a visible window to have a
  // compositor surface - without one, Puppeteer screenshots return black.
  const x11Display = process.env["DISPLAY"];
  const noDisplay = isLinux && !x11Display && !waylandDisplay;
  const useHeadless = browserEnv.CHROME_HEADLESS || noDisplay;

  const args = [
    `--remote-debugging-port=${CHROME_REMOTE_DEBUG_PORT}`,
    "--no-first-run",
    "--no-default-browser-check",
    "--disable-background-networking",
    "--disable-sync",
    "--disable-extensions",
    "--disable-dev-shm-usage",
    ...(browserEnv.CHROME_SANDBOX
      ? []
      : [
          "--no-sandbox",
          "--disable-setuid-sandbox",
          "--disable-features=IsolateOrigins,site-per-process",
        ]),
    `--user-data-dir=${userDataDir}`,
    "--no-startup-window",
    ...(useHeadless ? ["--headless=new"] : []),
    // Only use Wayland if X11 is not available. Chrome on Wayland without a
    // visible window cannot capture screenshots (black output).
    ...(isLinux && waylandDisplay && !x11Display
      ? ["--enable-features=UseOzonePlatform", "--ozone-platform=wayland"]
      : []),
  ];

  const chromeEnv: NodeJS.ProcessEnv = { ...process.env };
  if (isLinux) {
    chromeEnv["XDG_RUNTIME_DIR"] =
      process.env["XDG_RUNTIME_DIR"] ??
      `/run/user/${process.getuid?.() ?? 1000}`;
    if (waylandDisplay) {
      chromeEnv["WAYLAND_DISPLAY"] = waylandDisplay;
    }
    if (process.env["DBUS_SESSION_BUS_ADDRESS"]) {
      chromeEnv["DBUS_SESSION_BUS_ADDRESS"] =
        process.env["DBUS_SESSION_BUS_ADDRESS"];
    }
  }

  const chromeBinary = findChromeBinary();
  const proc = spawn(chromeBinary, args, {
    stdio: "ignore",
    detached: true,
    env: chromeEnv,
  });
  // Keep WHY Chrome never came up (missing binary, sandbox crash in a
  // container) - without this the only trace was "did not become ready".
  let chromeSpawnError: string | null = null;
  let chromeBinaryMissing = false;
  let chromeExit: { code: number | null; signal: string | null } | null = null;
  proc.on("error", (spawnErr) => {
    chromeSpawnError = spawnErr.message;
    chromeBinaryMissing = "code" in spawnErr && spawnErr.code === "ENOENT";
  });
  proc.on("exit", (code, signal) => {
    chromeExit = { code, signal };
  });
  proc.unref();

  for (let i = 0; i < 20; i++) {
    await new Promise<void>((resolve) => {
      setTimeout(resolve, 500);
    });
    if (chromeBinaryMissing) {
      // Prod 12-18 09:31: an AI run on a server image without Chromium
      // waited 10 s, then chrome-devtools-mcp failed new_page twice per call
      // (5 rows across 4 groups for one cause). Stop here and say so.
      logger.error("[Browser] No Chrome or Chromium installed on this server", {
        chromeBinary,
        spawnError: chromeSpawnError,
        chromeExecutablePathSet:
          browserEnv.CHROME_EXECUTABLE_PATH !== undefined,
      });
      return "missing";
    }
    if (await isChromeReady()) {
      logger.info("[Browser] Chrome ready");
      // Chrome creates an initial blank tab on startup even with --no-startup-window.
      // Close it now so that the first session tab creation results in exactly 1 tab.
      // This runs only once: when Chrome was just launched (not when already running).
      const initialTargets = await listCDPTargets();
      for (const t of initialTargets) {
        try {
          // oxlint-disable-next-line restricted/no-raw-fetch
          await fetch(
            `http://127.0.0.1:${CHROME_REMOTE_DEBUG_PORT}/json/close/${t.id}`,
            {
              signal: AbortSignal.timeout(2000),
            },
          );
          logger.info("[Browser] Closed initial Chrome tab", {
            targetId: t.id,
            url: t.url,
          });
        } catch {
          // Non-fatal — tab may already be gone.
        }
      }
      return "ready";
    }
  }
  logger.warn("[Browser] Chrome did not become ready in time", {
    chromeBinary,
    headless: useHeadless,
    port: CHROME_REMOTE_DEBUG_PORT,
    spawnError: chromeSpawnError,
    exitedEarly: chromeExit,
  });
  return "not-ready";
}

// ---------------------------------------------------------------------------
// CDP target list (stable Chrome-level IDs, survives chrome-devtools-mcp restarts)
// ---------------------------------------------------------------------------

interface CDPTarget {
  id: string;
  url: string;
  webSocketDebuggerUrl: string;
}

async function listCDPTargets(): Promise<CDPTarget[]> {
  try {
    // oxlint-disable-next-line restricted/no-raw-fetch
    const resp = await fetch(
      `http://127.0.0.1:${CHROME_REMOTE_DEBUG_PORT}/json`,
      {
        signal: AbortSignal.timeout(3000),
      },
    );
    const parsedTargets = cdpTargetsSchema.safeParse(await resp.json());
    if (!parsedTargets.success) {
      return [];
    }
    return parsedTargets.data.filter((t) => t.type === "page");
  } catch {
    return [];
  }
}

// ---------------------------------------------------------------------------
// chrome-devtools-mcp calls
// ---------------------------------------------------------------------------

/** How navigate_page words a load that failed. */
const NAVIGATION_FAILED = "Unable to navigate in the selected page";

interface MCPToolReply {
  ok: boolean;
  content: NonNullable<MCPToolResult["content"]>;
  text: string;
  /** Every tab of the browser, when the tool lists them. */
  pages: MCPPage[] | undefined;
}

async function callMCPTool(
  mcp: MCPProcess,
  name: string,
  args: Record<string, WidgetData>,
): Promise<MCPToolReply> {
  const resp = await sendRaw(mcp, {
    jsonrpc: "2.0",
    id: mcp.nextId++,
    method: "tools/call",
    params: { name, arguments: args },
  });
  const result = mcpToolResultSchema.safeParse(resp.result);
  if (!result.success) {
    const text = result.error.message;
    return {
      ok: false,
      content: [{ type: "text", text }],
      text,
      pages: undefined,
    };
  }
  const content = result.data.content ?? [];
  return {
    ok: !result.data.isError,
    content,
    text: content.find((block) => block.type === "text")?.text ?? "",
    pages: result.data.structuredContent?.pages,
  };
}

// ---------------------------------------------------------------------------
// Snapshot uids across chrome-devtools-mcp processes
// ---------------------------------------------------------------------------

/** MCP tools whose arguments reference snapshot uids. */
const UID_TOOLS = new Set([
  "click",
  "hover",
  "fill",
  "fill_form",
  "drag",
  "upload_file",
]);

/**
 * Parse the `uid=…` lines of a tool response, or null if it holds no snapshot.
 * The signature keeps the indentation so identical rows at different depths
 * stay distinct.
 */
function parseSnapshot(text: string): SnapshotEntry[] | null {
  const entries: SnapshotEntry[] = [];
  for (const line of text.split(/\r?\n/)) {
    const match = /^(\s*)uid=(\S+) (.*)$/.exec(line);
    if (match?.[2] !== undefined) {
      entries.push([match[2], `${match[1] ?? ""}${match[3] ?? ""}`]);
    }
  }
  return entries.length > 0 ? entries : null;
}

/**
 * Map caller uids (from `previous`) onto a fresh snapshot of the same page: the
 * n-th row with a given signature maps to the n-th row with that signature.
 * Rows that no longer exist stay unmapped, so MCP reports them as gone.
 */
function mapSnapshotUids(
  previous: SnapshotEntry[],
  fresh: SnapshotEntry[],
): Map<string, string> {
  const freshBySignature = new Map<string, string[]>();
  for (const [uid, signature] of fresh) {
    const uids = freshBySignature.get(signature) ?? [];
    uids.push(uid);
    freshBySignature.set(signature, uids);
  }
  const seen = new Map<string, number>();
  const remap = new Map<string, string>();
  for (const [uid, signature] of previous) {
    const occurrence = seen.get(signature) ?? 0;
    seen.set(signature, occurrence + 1);
    const freshUid = freshBySignature.get(signature)?.[occurrence];
    if (freshUid !== undefined) {
      remap.set(uid, freshUid);
    }
  }
  return remap;
}

/** Replace caller uids in a uid tool's arguments with their live uids. */
function remapUidArgs(
  args: Record<string, WidgetData>,
  remap: Map<string, string>,
): Record<string, WidgetData> {
  if (remap.size === 0) {
    return args;
  }
  const live = (value: WidgetData): WidgetData =>
    typeof value === "string" ? (remap.get(value) ?? value) : value;
  const next: Record<string, WidgetData> = { ...args };
  for (const key of ["uid", "from_uid", "to_uid"]) {
    if (key in next) {
      next[key] = live(next[key]);
    }
  }
  const elements = next["elements"];
  if (Array.isArray(elements)) {
    next["elements"] = elements.map((element) =>
      element !== null &&
      typeof element === "object" &&
      !Array.isArray(element) &&
      !(element instanceof Date)
        ? { ...element, uid: live(element["uid"]) }
        : element,
    );
  }
  return next;
}

/**
 * Make the caller's snapshot uids usable in this MCP process. Snapshots live in
 * MCP memory only, so a uid from an earlier process (every CLI call spawns
 * one) fails with "No snapshot found". When this process has no snapshot of
 * the page yet, take one and map the caller's last snapshot onto it.
 */
async function resolveCallerUids(
  mcp: MCPProcess,
  tab: OwnedTab,
  args: Record<string, WidgetData>,
): Promise<Record<string, WidgetData>> {
  let remap = mcp.liveSnapshots.get(tab.targetId);
  if (!remap && tab.snapshot) {
    const { text } = await callMCPTool(mcp, "take_snapshot", {});
    const fresh = parseSnapshot(text);
    if (fresh) {
      remap = mapSnapshotUids(tab.snapshot, fresh);
      mcp.liveSnapshots.set(tab.targetId, remap);
    }
  }
  return remap ? remapUidArgs(args, remap) : args;
}

/**
 * Give the tab its screen size, color scheme and other emulated settings back.
 * Chrome drops them when the process that set them ends, so after every CLI
 * call. The page is not reloaded.
 */
async function restoreEmulation(mcp: MCPProcess, tab: OwnedTab): Promise<void> {
  const wanted = JSON.stringify(tab.emulation);
  if (tab.emulation && mcp.liveEmulations.get(tab.targetId) !== wanted) {
    await callMCPTool(mcp, "emulate", { ...tab.emulation, restore: true });
    mcp.liveEmulations.set(tab.targetId, wanted);
  }
}

/**
 * The size as an emulated viewport. chrome-devtools-mcp would resize the
 * window instead, which all agents and a person share, and unminimize it.
 */
function viewportEmulation(
  tab: OwnedTab,
  args: Record<string, WidgetData>,
): Record<string, WidgetData> {
  const size = `${Number(args["width"])}x${Number(args["height"])}`;
  const viewport = tab.emulation?.["viewport"];
  return {
    ...tab.emulation,
    viewport:
      typeof viewport === "string"
        ? viewport.replace(/^\d+x\d+/, size)
        : `${size}x1`,
  };
}

interface CDPCookie {
  name: string;
  value: string;
  domain: string;
  path?: string;
  httpOnly?: boolean;
  secure?: boolean;
}

/**
 * Set cookies in a tab's session, also httpOnly ones (unlike document.cookie).
 */
export async function setCookiesViaCDP(
  targetId: string,
  cookies: CDPCookie[],
): Promise<void> {
  await sendCdp(
    CHROME_REMOTE_DEBUG_PORT,
    "Network.setCookies",
    { cookies: cookies.map((cookie) => ({ ...cookie })) },
    { targetId },
  );
}

/** Chrome target id of the tab this process opened under an `instanceId`. */
export function getSessionCDPTargetId(instanceId: string): string | null {
  return findOwnTab(CHROME_REMOTE_DEBUG_PORT, instanceId)?.targetId ?? null;
}

export async function getCDPPageWebSocketUrl(
  targetId: string,
): Promise<string | null> {
  const targets = await listCDPTargets();
  return (
    targets.find((target) => target.id === targetId)?.webSocketDebuggerUrl ??
    null
  );
}

/**
 * Navigate a tab to a URL (does not wait for the load event).
 * Cookie injection must happen before calling this.
 */
export async function cdpNavigatePage(
  targetId: string,
  url: string,
  waitMs = 30_000,
): Promise<void> {
  await sendCdp(
    CHROME_REMOTE_DEBUG_PORT,
    "Page.navigate",
    { url },
    { targetId, timeoutMs: waitMs },
  );
}

// ---------------------------------------------------------------------------
// Own tabs
// ---------------------------------------------------------------------------

/**
 * Who calls. A CLI command and an MCP server are children of the agent that
 * uses them, so their tabs belong to that agent and close with it. In every
 * other case this process runs the agent itself, one per chat.
 */
function callerOf(
  platform: Platform,
  threadId: string | undefined,
  name: string | undefined,
): TabOwner {
  const isCli = isCliPlatform(platform);
  if (isCli || platform === Platform.MCP) {
    const agentPid = codingAgentPid(process.env);
    return {
      process: agentPid
        ? processOwner(agentPid)
        : isCli
          ? TERMINAL_OWNER
          : processOwner(process.pid),
      name,
    };
  }
  return { process: processOwner(process.pid), threadId, name };
}

/** Close what ended agents and finished chats of this server left open. */
async function closeAbandonedTabs(
  owner: TabOwner,
  logger: EndpointLogger,
): Promise<void> {
  let closed = await closeTabsOfEndedAgents(CHROME_REMOTE_DEBUG_PORT);
  const threadIds = otherThreadsWithTabs(CHROME_REMOTE_DEBUG_PORT, owner);
  if (threadIds.length > 0) {
    // A chat keeps its tab for the next message until another chat needs one.
    const idle = await db
      .select({ id: chatThreads.id })
      .from(chatThreads)
      .where(
        and(
          inArray(chatThreads.id, threadIds),
          eq(chatThreads.streamingState, ThreadStreamingState.IDLE),
        ),
      );
    closed += await closeTabsOfThreads(
      CHROME_REMOTE_DEBUG_PORT,
      idle.map((thread) => thread.id),
    );
  }
  if (closed > 0) {
    logger.info("[Browser] Closed tabs of ended agents", { closed });
  }
}

/** Open a tab of the caller and load a URL in it. A failed load closes it. */
async function openPage(
  owner: TabOwner,
  url: string,
  mcp: MCPProcess,
  logger: EndpointLogger,
  options: { incognito?: boolean; toFront?: boolean; timeout?: number } = {},
): Promise<OwnedTab | { error: string }> {
  const tab = await openTab(
    CHROME_REMOTE_DEBUG_PORT,
    owner,
    options.incognito ?? false,
  );
  if (!tab) {
    logger.error("[Browser] Chrome opened no tab", { url });
    return { error: "Chrome opened no tab" };
  }
  let reply = await selectTab(mcp, tab, options.toFront ?? false);
  if (reply.ok && url !== "about:blank") {
    reply = await callMCPTool(mcp, "navigate_page", {
      type: "url",
      url,
      ...(options.timeout ? { timeout: options.timeout } : {}),
    });
  }
  // navigate_page reports a page that did not load as a normal answer.
  if (!reply.ok || reply.text.includes(NAVIGATION_FAILED)) {
    logger.error("[Browser] New page failed", { url, error: reply.text });
    await closeTab(CHROME_REMOTE_DEBUG_PORT, tab);
    return { error: reply.text.split("\n## Pages")[0] ?? reply.text };
  }
  return tab;
}

/** Make a tab the selected one in chrome-devtools-mcp, found by its own id. */
async function selectTab(
  mcp: MCPProcess,
  tab: OwnedTab,
  bringToFront: boolean,
): Promise<MCPToolReply> {
  let listed = await callMCPTool(mcp, "list_pages", {});
  let page = listed.pages?.find((entry) => entry.targetId === tab.targetId);
  // chrome-devtools-mcp hears of a tab that was just opened a moment later.
  for (let attempt = 0; !page && attempt < 20; attempt++) {
    await new Promise<void>((resolve) => {
      setTimeout(resolve, 100);
    });
    listed = await callMCPTool(mcp, "list_pages", {});
    page = listed.pages?.find((entry) => entry.targetId === tab.targetId);
  }
  if (!page) {
    return { ...listed, ok: false };
  }
  return callMCPTool(mcp, "select_page", {
    pageId: page.id,
    ...(bringToFront && { bringToFront }),
  });
}

/** The caller's own tabs, one line each, as chrome-devtools-mcp prints them. */
function formatOwnPages(tabs: OwnedTab[], pages: MCPPage[]): string[] {
  const active = activeTab(tabs);
  return tabs.flatMap((tab) => {
    const page = pages.find((entry) => entry.targetId === tab.targetId);
    if (!page) {
      return [];
    }
    const label = page.title ? `${page.title} (${page.url})` : page.url;
    return [
      `${tab.pageId}: ${label}${tab.contextId ? " [incognito]" : ""}${tab === active ? " [selected]" : ""}`,
    ];
  });
}

/** Replace the list of all tabs in a tool's text with the caller's own. */
function showOwnPages(text: string, ownPages: string[]): string {
  const lines = text.split("\n");
  const heading = lines.indexOf("## Pages");
  if (heading < 0) {
    return text;
  }
  let end = heading + 1;
  while (/^\d+: /.test(lines[end] ?? "")) {
    end++;
  }
  return [
    ...lines
      .slice(0, heading + 1)
      .filter((line) => !line.startsWith("Note: the previously selected page")),
    ...ownPages,
    ...lines.slice(end),
  ].join("\n");
}

function toolResponse(
  ok: boolean,
  content: MCPBridgeResponse["result"],
): ResponseType<MCPBridgeResponse> {
  return success({
    success: ok,
    result: content,
    status: [ok ? BrowserToolStatus.COMPLETED : BrowserToolStatus.FAILED],
    executionId: `exec_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
  });
}

function textResponse(
  ok: boolean,
  text: string,
): ResponseType<MCPBridgeResponse> {
  return toolResponse(ok, [{ type: "text", text }]);
}

// ---------------------------------------------------------------------------
// Tool name map
// ---------------------------------------------------------------------------

const TOOL_NAME_MAP: Record<string, string> = {
  [BrowserTool.CLICK]: "click",
  [BrowserTool.DRAG]: "drag",
  [BrowserTool.FILL]: "fill",
  [BrowserTool.FILL_FORM]: "fill_form",
  [BrowserTool.HANDLE_DIALOG]: "handle_dialog",
  [BrowserTool.HOVER]: "hover",
  [BrowserTool.PRESS_KEY]: "press_key",
  [BrowserTool.UPLOAD_FILE]: "upload_file",
  [BrowserTool.CLOSE_PAGE]: "close_page",
  [BrowserTool.LIST_PAGES]: "list_pages",
  [BrowserTool.NAVIGATE_PAGE]: "navigate_page",
  [BrowserTool.NEW_PAGE]: "new_page",
  [BrowserTool.SELECT_PAGE]: "select_page",
  [BrowserTool.WAIT_FOR]: "wait_for",
  [BrowserTool.EMULATE]: "emulate",
  [BrowserTool.RESIZE_PAGE]: "resize_page",
  [BrowserTool.PERFORMANCE_ANALYZE_INSIGHT]: "performance_analyze_insight",
  [BrowserTool.PERFORMANCE_START_TRACE]: "performance_start_trace",
  [BrowserTool.PERFORMANCE_STOP_TRACE]: "performance_stop_trace",
  [BrowserTool.GET_NETWORK_REQUEST]: "get_network_request",
  [BrowserTool.LIST_NETWORK_REQUESTS]: "list_network_requests",
  [BrowserTool.EVALUATE_SCRIPT]: "evaluate_script",
  [BrowserTool.GET_CONSOLE_MESSAGE]: "get_console_message",
  [BrowserTool.LIST_CONSOLE_MESSAGES]: "list_console_messages",
  [BrowserTool.TAKE_SCREENSHOT]: "take_screenshot",
  [BrowserTool.TAKE_SNAPSHOT]: "take_snapshot",
};

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

export class BrowserRepository {
  static async executeTool(
    data: { tool: string; arguments?: string; instanceId?: string },
    t: BrowserT,
    logger: EndpointLogger,
    platform: Platform,
    threadId: string | undefined,
  ): Promise<ResponseType<MCPBridgeResponse> | ContentResponse> {
    const owner = callerOf(platform, threadId, data.instanceId);
    logger.debug("[Browser] Executing tool", { tool: data.tool, ...owner });

    try {
      if ((await ensureChrome(logger)) === "missing") {
        return fail({
          message: t("repository.chrome.notInstalled"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }

      const mcp = await ensureMCP(logger);
      if (!mcp) {
        return fail({
          message: t("repository.mcp.connect.failedToInitialize"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }

      let parsedArgs: Record<string, WidgetData> = {};
      if (data.arguments) {
        try {
          const parsed = parsedArgsSchema.safeParse(JSON.parse(data.arguments));
          if (!parsed.success) {
            return fail({
              message: t("repository.mcp.tool.call.invalidJsonArguments"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }
          parsedArgs = parsed.data;
        } catch {
          return fail({
            message: t("repository.mcp.tool.call.invalidJsonArguments"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
      }

      const mcpToolName = TOOL_NAME_MAP[data.tool] ?? data.tool;

      // Single global mutex: own tab + select_page + tool_call are all
      // atomic. select_page sets global state in chrome-devtools-mcp so there
      // is no safe way to run any of this concurrently across callers.
      let releaseMutex!: () => void;
      const acquired = new Promise<void>((resolve) => {
        releaseMutex = resolve;
      });
      const prev = globalThis.__mcpToolMutex ?? Promise.resolve();
      globalThis.__mcpToolMutex = prev.then(() => acquired);
      await prev;

      try {
        await closeAbandonedTabs(owner, logger);

        const tabs = await listOwnTabs(CHROME_REMOTE_DEBUG_PORT, owner);
        if (!tabs) {
          logger.error("[Browser] Chrome did not list its tabs");
          return fail({
            message: t("repository.mcp.connect.failedToInitialize"),
            errorType: ErrorResponseTypes.INTERNAL_ERROR,
          });
        }
        const requestedPageId =
          typeof parsedArgs["pageId"] === "number"
            ? parsedArgs["pageId"]
            : undefined;

        if (mcpToolName === "new_page") {
          if (parsedArgs["replacePage"] !== false) {
            for (const tab of tabs) {
              await closeTab(CHROME_REMOTE_DEBUG_PORT, tab);
            }
          }
          const opened = await openPage(
            owner,
            typeof parsedArgs["url"] === "string"
              ? parsedArgs["url"]
              : "about:blank",
            mcp,
            logger,
            {
              incognito: parsedArgs["incognito"] === true,
              toFront: parsedArgs["background"] === false,
              timeout:
                typeof parsedArgs["timeout"] === "number"
                  ? parsedArgs["timeout"]
                  : undefined,
            },
          );
          if ("error" in opened) {
            return fail({
              message: t("repository.mcp.tool.call.newPageFailed", {
                error: opened.error,
              }),
              errorType: ErrorResponseTypes.INTERNAL_ERROR,
            });
          }
          const [own, listed] = [
            await listOwnTabs(CHROME_REMOTE_DEBUG_PORT, owner),
            await callMCPTool(mcp, "list_pages", {}),
          ];
          return textResponse(
            true,
            formatOwnPages(own ?? [opened], listed.pages ?? []).join("\n"),
          );
        }

        if (mcpToolName === "close_page") {
          const active = activeTab(tabs);
          if (!active) {
            return textResponse(true, t("repository.mcp.closePage.noSession"));
          }
          const pageId = requestedPageId ?? active.pageId;
          const tab = tabs.find((entry) => entry.pageId === pageId);
          if (!tab) {
            return textResponse(
              false,
              t("repository.mcp.closePage.pageNotInSession", {
                pageId: String(pageId),
              }),
            );
          }
          if (!(await closeTab(CHROME_REMOTE_DEBUG_PORT, tab))) {
            return fail({
              message: t("repository.mcp.connect.failedToInitialize"),
              errorType: ErrorResponseTypes.INTERNAL_ERROR,
            });
          }
          const next = activeTab(tabs.filter((entry) => entry !== tab));
          return textResponse(
            true,
            next && tab === active
              ? t("repository.mcp.closePage.switchedToPage", {
                  pageId: String(next.pageId),
                })
              : t("repository.mcp.closePage.closedPage", {
                  pageId: String(pageId),
                }),
          );
        }

        const isSelectPage = mcpToolName === "select_page";
        const tab =
          isSelectPage && requestedPageId !== undefined
            ? tabs.find((entry) => entry.pageId === requestedPageId)
            : (activeTab(tabs) ??
              (await openPage(owner, "about:blank", mcp, logger)));
        if (!tab) {
          return isSelectPage && requestedPageId !== undefined
            ? textResponse(
                false,
                t("repository.mcp.closePage.pageNotInSession", {
                  pageId: String(requestedPageId),
                }),
              )
            : fail({
                message: t("repository.mcp.connect.failedToInitialize"),
                errorType: ErrorResponseTypes.INTERNAL_ERROR,
              });
        }
        if ("error" in tab) {
          return fail({
            message: t("repository.mcp.tool.call.newPageFailed", {
              error: tab.error,
            }),
            errorType: ErrorResponseTypes.INTERNAL_ERROR,
          });
        }

        const selection = await selectTab(
          mcp,
          tab,
          isSelectPage && parsedArgs["bringToFront"] === true,
        );
        if (!selection.ok) {
          // Going on would run the tool in whichever tab is selected now.
          logger.error("[Browser] Could not select the agent's own tab", {
            targetId: tab.targetId,
            error: selection.text,
          });
          return fail({
            message: t("repository.mcp.tool.call.executionFailed", {
              error: selection.text,
            }),
            errorType: ErrorResponseTypes.INTERNAL_ERROR,
          });
        }
        if (isSelectPage) {
          tab.activeAt = Date.now();
          saveTab(CHROME_REMOTE_DEBUG_PORT, tab);
        }

        const isResize = mcpToolName === "resize_page";
        const isEmulation = isResize || mcpToolName === "emulate";
        if (!isEmulation) {
          await restoreEmulation(mcp, tab);
        }
        const toolArgs = isResize
          ? viewportEmulation(tab, parsedArgs)
          : UID_TOOLS.has(mcpToolName)
            ? await resolveCallerUids(mcp, tab, parsedArgs)
            : parsedArgs;
        const run = (): Promise<MCPToolReply> =>
          callMCPTool(mcp, isEmulation ? "emulate" : mcpToolName, toolArgs);
        const reply = isSelectPage
          ? selection
          : mcpToolName === "take_screenshot"
            ? await whileDrawing(CHROME_REMOTE_DEBUG_PORT, tab.targetId, run)
            : await run();

        if (isEmulation && reply.ok) {
          tab.emulation = toolArgs;
          mcp.liveEmulations.set(tab.targetId, JSON.stringify(toolArgs));
          saveTab(CHROME_REMOTE_DEBUG_PORT, tab);
        }

        // A snapshot the caller saw (take_snapshot, or a tool that returns one)
        // becomes the uid baseline: persisted for later processes, live here.
        const snapshot = reply.ok ? parseSnapshot(reply.text) : null;
        if (snapshot) {
          tab.snapshot = snapshot;
          mcp.liveSnapshots.set(tab.targetId, new Map());
          saveTab(CHROME_REMOTE_DEBUG_PORT, tab);
        }

        let resultContent = reply.content;
        if (reply.pages) {
          // The tool may have opened a window, which is the caller's as well.
          const own = await listOwnTabs(CHROME_REMOTE_DEBUG_PORT, owner);
          const ownPages = formatOwnPages(own ?? [tab], reply.pages);
          resultContent = reply.content.map((block) =>
            block.type === "text" && block.text !== undefined
              ? { ...block, text: showOwnPages(block.text, ownPages) }
              : block,
          );
        }

        const hasImages = resultContent.some((b) => b.type === "image");
        if (hasImages && reply.ok) {
          const storage = getStorageAdapter();
          const blocks: ContentBlock[] = await Promise.all(
            resultContent.map(async (b) => {
              if (b.type === "image" && b.data && b.mimeType) {
                try {
                  const buffer = Buffer.from(b.data, "base64");
                  const uploaded = await storage.uploadFile(buffer, {
                    filename: `screenshot-${Date.now()}.png`,
                    mimeType: b.mimeType,
                    threadId: threadId ?? data.instanceId ?? "browser",
                  });
                  return {
                    type: "image_url" as const,
                    url: uploaded.url,
                    mimeType: b.mimeType,
                  };
                } catch {
                  // Fall back to inline base64 if upload fails
                  return {
                    type: "image" as const,
                    data: b.data,
                    mimeType: b.mimeType,
                  };
                }
              }
              return { type: "text" as const, text: b.text ?? "" };
            }),
          );
          return createContentResponse(blocks);
        }

        return toolResponse(reply.ok, resultContent);
      } finally {
        releaseMutex();
      }
    } catch (error) {
      logger.error("[Browser] Tool execution error", {
        tool: data.tool,
        error: error instanceof Error ? error.message : String(error),
      });
      return fail({
        message:
          error instanceof BrowserTimeoutError
            ? t("repository.mcp.tool.call.timedOut", {
                toolName: TOOL_NAME_MAP[data.tool] ?? data.tool,
                seconds: Math.round(error.timeoutMs / 1000),
              })
            : t("repository.mcp.tool.call.executionFailed", {
                error: error instanceof Error ? error.message : String(error),
              }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
