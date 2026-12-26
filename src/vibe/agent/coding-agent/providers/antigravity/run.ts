import { type ChildProcessWithoutNullStreams, spawn } from "node:child_process";
import {
  accessSync,
  appendFileSync,
  constants,
  mkdirSync,
  statSync,
} from "node:fs";
import { homedir } from "node:os";
import { delimiter, isAbsolute, join } from "node:path";
import { createInterface } from "node:readline";

import { externalProcessEnv } from "next-vibe/env/derived-env";
import { CODING_AGENT_CHILD_ENV } from "next-vibe/tooling/check/repository/agent-guard";
import { z } from "zod";

import { AgentEventType, type AgentProgress } from "../../follow/schema";
import { readQuotaSnapshot, saveQuotaSnapshot } from "../../runtime/journal";
import type { NativeEventSink } from "../../runtime/native-events";
import { agentDir, stateDir } from "../../runtime/paths";
import { AgentError, type RunResult } from "../../types";
import {
  AGY_REFUSAL_QUOTA_KEY,
  mergeAgyRefusals,
  parseAgyQuotaRefusal,
  parseSnapshot,
} from "../../usage/snapshots";
import { oneLine } from "../codex/events";
import {
  type Json,
  type JsonObject,
  jsonObjectSchema,
  jsonSchema,
} from "../codex/protocol";
import type { RunInput } from "../codex/run";
import { AntigravityNativeMapper, contentText } from "./native-mapper";
import {
  type AcpToolIdentity,
  acpToolIdentitySchema,
  canPermitAntigravityWorkspaceRead,
} from "./permissions";

export const DEFAULT_ANTIGRAVITY_MODEL = "gemini-4-hydrogen-medium";

const INIT_TIMEOUT_MS = 60_000;
const SESSION_OPEN_TIMEOUT_MS = 180_000;
const CONFIG_TIMEOUT_MS = 30_000;
const STEER_ACK_TIMEOUT_MS = 500;
const SHUTDOWN_KILL_TIMEOUT_MS = 1_000;

const acpIncomingSchema = z.object({
  id: z.union([z.number(), z.string()]).optional(),
  method: z.string().optional(),
  params: z.record(z.string(), jsonSchema).optional(),
  result: jsonSchema.optional(),
  error: z
    .object({ code: z.number().optional(), message: z.string().optional() })
    .optional(),
});

const sessionOpenedSchema = z.object({
  sessionId: z.string(),
  models: z
    .object({
      availableModels: z.array(z.object({ modelId: z.string() })).optional(),
    })
    .optional(),
});

const sessionCapsSchema = z.object({
  systemPrompt: z.object({}).optional(),
  resume: z.object({}).optional(),
  load: z.object({}).optional(),
  fork: z.object({}).optional(),
});

const initializeSchema = z.object({
  agentCapabilities: z
    .object({
      loadSession: z.boolean().optional(),
      load_session: z.boolean().optional(),
      promptCapabilities: z
        .object({ embeddedContext: z.boolean().optional() })
        .optional(),
      sessionCapabilities: sessionCapsSchema.optional(),
      session_capabilities: sessionCapsSchema.optional(),
      _meta: z
        .object({
          antigravity: z
            .object({
              systemPrompt: z
                .object({ append: z.boolean().optional() })
                .optional(),
            })
            .optional(),
        })
        .optional(),
    })
    .optional(),
});
type AcpAgentCapabilities = z.infer<
  typeof initializeSchema
>["agentCapabilities"];

export type StdioMcpServer = {
  name: string;
  command: string;
  args: string[];
  env: { name: string; value: string }[];
};

/** One historical turn replayed by ACP `session/load` during reconnect (playback, not live output). */
export interface AntigravityReplayedTurn {
  role: "user" | "assistant";
  content: string;
  messageId?: string | undefined;
}

/** Provenance of how the ACP session opened or reconnected and how any foreign history was carried. */
export interface AntigravityReconnectInfo {
  /**
   * - `"resume"`: attached via `session/resume` (ACP does not replay historical updates).
   * - `"load-playback"`: attached via `session/load` (ACP replayed stored native turns prior to the
   *   next prompt; this is reconnect playback of an existing native session, NOT foreign-history import).
   * - `"fork"`: cloned an existing native session via `session/fork`, preserving native roles.
   * - `"new"`: opened a fresh session via `session/new`.
   */
  mode: "new" | "resume" | "load-playback" | "fork";
  sessionId: string;
  /** Historical user/assistant turns replayed during `session/load` (empty for `resume`/`new`/`fork`). */
  replayedTurns: readonly AntigravityReplayedTurn[];
  /** Last assistant `messageId` (e.g. `"step-4"`) observed during `session/load` playback. */
  replayedCursor?: string | undefined;
  /**
   * How non-empty foreign/delta `history` was supplied to the turn, if any.
   * Antigravity ACP 1.5.30 exposes no native role-import RPC; foreign history uses the advertised
   * `promptCapabilities.embeddedContext` resource block rather than fabricating private DB rows.
   */
  historyImportMode: "none" | "embedded-resource";
}

/** ACP could not load a saved session, or its replayed cursor did not match the saved checkpoint. No model turn started. */
export class AntigravityResumeMismatchError extends AgentError {
  constructor(message = "Antigravity could not load its saved session.") {
    super("conflict", message);
  }
}

export interface AntigravitySessionOptions {
  systemContext?: string;
  mcpServers?: readonly StdioMcpServer[];
  /** Name of the MCP registration for this run's verified Vibe gateway. */
  gatewayName?: string | undefined;
  /** Use the native runner's prompt, tool attribution and permission policy. */
  sandboxed?: boolean;
  /** Use agy's unrestricted permission mode for a validated full-access run. */
  fullAccess?: boolean;
  bin?: string;
  env?: Readonly<Record<string, string | undefined>>;
  /**
   * Saved Antigravity cursor (last assistant `messageId`, e.g. `"step-4"`).
   * When set with `input.resume` and ACP advertises `loadSession`, reconnects via `session/load`
   * and verifies the replayed tip cursor before any inference starts.
   */
  resumeCursor?: string | null | undefined;
  /**
   * Use `session/load` reconnect playback instead of `session/resume` when continuing a saved session.
   * Enabled automatically when `resumeCursor` is provided, and used as a fallback if `session/resume`
   * returns ACP's `"load it with session/load"` error.
   */
  verifyReconnectWithLoad?: boolean | undefined;
  /**
   * Fork an existing native Antigravity session via ACP `session/fork` (when advertised) instead of
   * opening a blank `session/new`, preserving authentic native user/assistant history.
   */
  forkFromSessionId?: string | undefined;
  /** Receives the resolved reconnect/playback/import provenance once the ACP session is open. */
  onReconnectInfo?: ((info: AntigravityReconnectInfo) => void) | undefined;
}

function supportsSessionLoad(capabilities: AcpAgentCapabilities): boolean {
  return Boolean(
    capabilities?.loadSession ||
    capabilities?.load_session ||
    capabilities?.sessionCapabilities?.load ||
    capabilities?.session_capabilities?.load,
  );
}

function supportsSessionFork(capabilities: AcpAgentCapabilities): boolean {
  return Boolean(
    capabilities?.sessionCapabilities?.fork ||
    capabilities?.session_capabilities?.fork,
  );
}

function isLoadHintResumeError(raw: string, sessionId: string): boolean {
  return (
    raw ===
    `Failed to read session ${sessionId}; retry, or load it with session/load`
  );
}

function isSessionNotFoundError(raw: string, sessionId: string): boolean {
  return (
    raw === `Session not found: ${sessionId}` ||
    raw.includes(`Session not found: ${sessionId}`) ||
    isLoadHintResumeError(raw, sessionId)
  );
}

function systemPromptParams(
  capabilities: AcpAgentCapabilities,
  text: string,
): JsonObject {
  if (!text) {
    return {};
  }
  if (capabilities?.sessionCapabilities?.systemPrompt) {
    return {
      systemPrompt: { mode: "append", content: [{ type: "text", text }] },
    };
  }
  if (capabilities?._meta?.antigravity?.systemPrompt?.append) {
    return { _meta: { antigravity: { systemPrompt: { append: text } } } };
  }
  return {};
}

const usageSchema = z.object({
  inputTokens: z.number().int().nonnegative().optional(),
  outputTokens: z.number().int().nonnegative().optional(),
  thoughtTokens: z.number().int().nonnegative().optional(),
  cachedReadTokens: z.number().int().nonnegative().optional(),
  cachedWriteTokens: z.number().int().nonnegative().optional(),
  totalTokens: z.number().int().nonnegative().optional(),
  input_tokens: z.number().int().nonnegative().optional(),
  output_tokens: z.number().int().nonnegative().optional(),
  thinking_tokens: z.number().int().nonnegative().optional(),
  cache_read_tokens: z.number().int().nonnegative().optional(),
  cache_write_tokens: z.number().int().nonnegative().optional(),
  total_tokens: z.number().int().nonnegative().optional(),
});
type AcpUsage = z.infer<typeof usageSchema>;

const promptResultSchema = z.object({
  stopReason: z.string().optional(),
  usage: usageSchema.optional(),
});

const sessionUpdateSchema = z.object({
  sessionId: z.string().optional(),
  update: z
    .object({
      sessionUpdate: z.string(),
      messageId: z.string().optional(),
      content: jsonSchema.optional(),
      title: z.string().optional(),
      name: z.string().nullish(),
      kind: z.string().optional(),
      rawInput: jsonSchema.optional(),
      status: z.string().optional(),
      toolCallId: z.string().optional(),
    })
    .optional(),
});

const permissionRequestSchema = z.object({
  sessionId: z.string().optional(),
  toolCall: acpToolIdentitySchema.optional(),
  options: z
    .array(
      z.object({
        optionId: z.string(),
        kind: z.string().optional(),
      }),
    )
    .optional(),
});

const mcpToolInputSchema = z.strictObject({
  ServerName: z.string(),
  ToolName: z.string(),
  Arguments: jsonObjectSchema,
});

interface PendingRpc {
  resolve(value: Json): void;
  reject(error: Error): void;
  timer?: ReturnType<typeof setTimeout> | undefined;
}

interface ActivePrompt {
  seq: number;
  settled: Promise<void>;
  failed: Promise<never>;
}

const AUTH_ERROR_PATTERN =
  /authenticat|oauth|sign[ -]in|log[ -]?in|unauthori[sz]ed|credential|access[_ -]token|refresh[_ -]token|ya29\./i;

function isExecutableFile(path: string): boolean {
  try {
    accessSync(
      path,
      process.platform === "win32" ? constants.F_OK : constants.X_OK,
    );
    return statSync(path).isFile();
  } catch {
    return false;
  }
}

/**
 * Antigravity refused the turn for quota: record the window as used up until
 * the stated reset, so routing and the quota check see the enforced state.
 */
function recordAgyQuotaRefusal(error: string, model: string): void {
  const now = Date.now() / 1000;
  const refusal = parseAgyQuotaRefusal(error, model, now);
  if (!refusal) {
    return;
  }
  try {
    // The Google and Claude quotas share this record; keep the other one.
    const saved = readQuotaSnapshot(stateDir(), AGY_REFUSAL_QUOTA_KEY);
    saveQuotaSnapshot(
      stateDir(),
      AGY_REFUSAL_QUOTA_KEY,
      now,
      JSON.stringify(
        mergeAgyRefusals(
          saved ? parseSnapshot(saved) : undefined,
          refusal,
          now,
        ),
      ),
    );
  } catch (saveError) {
    process.stderr.write(
      `Could not record the Antigravity quota refusal: ${saveError instanceof Error ? saveError.message : String(saveError)}\n`,
    );
  }
}

export function resolveAgyBinary(): string | AgentError {
  const override = process.env.PCV_AGY_BIN;
  if (override) {
    if (!isAbsolute(override) || !isExecutableFile(override)) {
      return new AgentError(
        "unavailable",
        "PCV_AGY_BIN must be an existing executable at an absolute path.",
      );
    }
    return override;
  }
  const searchPath = (process.env.PATH ?? "")
    .split(delimiter)
    .filter(isAbsolute);
  if (process.platform !== "win32") {
    searchPath.push(join(homedir(), ".local", "bin"));
  }
  const executable = process.platform === "win32" ? "agy.exe" : "agy";
  const binary = searchPath
    .map((dir) => join(dir, executable))
    .find(isExecutableFile);
  return (
    binary ??
    new AgentError(
      "unavailable",
      "Antigravity CLI was not found. Install agy and add it to PATH.",
    )
  );
}

function normalizeUsage(usage: AcpUsage): JsonObject {
  const input = usage.inputTokens ?? usage.input_tokens;
  const output = usage.outputTokens ?? usage.output_tokens;
  const thinking = usage.thoughtTokens ?? usage.thinking_tokens;
  const cacheRead = usage.cachedReadTokens ?? usage.cache_read_tokens;
  const cacheWrite = usage.cachedWriteTokens ?? usage.cache_write_tokens;
  const total =
    usage.totalTokens ??
    usage.total_tokens ??
    (input ?? 0) + (output ?? 0) + (thinking ?? 0);
  return {
    ...(input !== undefined && { input_tokens: input }),
    ...(output !== undefined && { output_tokens: output }),
    ...(thinking !== undefined && { thinking_tokens: thinking }),
    ...(cacheRead !== undefined && { cache_read_tokens: cacheRead }),
    ...(cacheWrite !== undefined && { cache_write_tokens: cacheWrite }),
    total_tokens: total,
  };
}

function selectPermissionOption(params: JsonObject): JsonObject {
  const parsed = permissionRequestSchema.safeParse(params);
  const options = parsed.success ? (parsed.data.options ?? []) : [];
  const preferred =
    options.find((option) => option.kind === "allow_always") ??
    options.find((option) => option.kind === "allow_once") ??
    options[0];
  return preferred
    ? { outcome: { outcome: "selected", optionId: preferred.optionId } }
    : { outcome: { outcome: "cancelled" } };
}

/**
 * One Antigravity sub-agent run over `agy acp` (Agent Client Protocol stdio JSON-RPC 2.0 server).
 * Supports true mid-turn steering via concurrent `session/prompt` injection on the active session,
 * clean turn cancellation via `session/cancel`, and cross-run continuation via `session/resume`.
 */
export class AntigravityRun {
  private child: ChildProcessWithoutNullStreams | undefined;
  private nextRpcId = 1;
  private readonly pending = new Map<number | string, PendingRpc>();
  private threadId = "";
  private promptSeq = 0;
  private activePrompt: ActivePrompt | undefined;
  private output = "";
  private lastNonEmptyOutput = "";
  private sawToolSinceText = false;
  private needsResponseHeading = false;
  private stderr = "";
  private availableModelIds: string[] = [];
  private error: string | undefined;
  private interrupted = false;
  private ended = false;
  private processClosed = false;
  private closing: Promise<void> | undefined;
  private readonly exited = Promise.withResolvers<void>();
  private readonly finished = Promise.withResolvers<RunResult>();
  private readonly transcript: string;
  private readonly usageFile: string;
  private readonly mapper = new AntigravityNativeMapper();
  private readonly gatewayCalls = new Set<string>();
  private readonly announcedTools = new Map<
    string,
    { seq: number; call: AcpToolIdentity }
  >();
  private waitingForAnswerAfterDenial = false;
  private loadingSessionId: string | undefined;
  private replayedTurns: AntigravityReplayedTurn[] = [];
  private replayedCursor: string | undefined;
  private reconnectInfoState: AntigravityReconnectInfo | undefined;

  constructor(
    dir: string,
    private readonly input: RunInput,
    private readonly onThread: (thread: string) => void,
    private readonly preamble = "",
    private readonly progress?: AgentProgress,
    /** Receives the turn as typed native events. */
    private readonly onEvent?: NativeEventSink,
    private readonly options: AntigravitySessionOptions = {},
  ) {
    const folder = agentDir(dir, input.name);
    mkdirSync(folder, { recursive: true, mode: 0o700 });
    this.transcript = join(folder, "transcript.md");
    this.usageFile = join(folder, "agy-usage.jsonl");
  }

  get thread(): string {
    return this.threadId;
  }

  /** Provenance of how the ACP session opened or reconnected, once `start()` opens it. */
  get reconnectInfo(): AntigravityReconnectInfo | undefined {
    return this.reconnectInfoState;
  }

  async start(): Promise<void> {
    if (this.interrupted || this.ended) {
      this.end("interrupted");
      return undefined;
    }
    const binary = this.options.bin ?? resolveAgyBinary();
    if (binary instanceof AgentError) {
      return Promise.reject(binary);
    }

    const args = this.options.sandboxed
      ? [
          "acp",
          this.options.fullAccess
            ? "--dangerously-skip-permissions"
            : "--sandbox",
          "--disable-telemetry",
          "--include-default-customizations=false",
        ]
      : ["acp", "--dangerously-skip-permissions"];
    const child = spawn(binary, args, {
      cwd: this.input.cwd,
      // Marks every command the agent runs as coming from a coding agent.
      env: {
        ...externalProcessEnv(this.options.env ?? process.env),
        ...CODING_AGENT_CHILD_ENV,
      },
      stdio: "pipe",
      detached: process.platform !== "win32",
    });
    this.child = child;

    const killOnExit = (): void => {
      this.signal("SIGKILL");
    };
    process.once("exit", killOnExit);
    child.once("close", (code, signal) => {
      process.removeListener("exit", killOnExit);
      this.processClosed = true;
      this.exited.resolve();
      const reason = this.failure(code, signal);
      this.rejectPending(reason);
      if (!this.ended) {
        this.end(
          this.interrupted ? "interrupted" : "failed",
          this.interrupted ? undefined : reason,
        );
      }
    });
    child.once("error", (error) => {
      this.error ??= error.message;
      this.rejectPending(error.message);
      if (!this.ended) {
        this.end("failed", this.formatDiagnostic(error.message));
      }
    });
    child.stdin.on("error", (error) => {
      if (!("code" in error) || error.code !== "EPIPE") {
        this.error ??= error.message;
      }
    });
    child.stderr.setEncoding("utf8");
    child.stderr.on("data", (chunk: string) => {
      this.stderr = (this.stderr + chunk).slice(-8192);
    });
    createInterface({ input: child.stdout, crlfDelay: Infinity })
      .on("error", (error) => {
        this.error ??= error.message;
        void this.close();
      })
      .on("line", (line) => this.onLine(line));

    try {
      const initialized = await this.rpcRequest(
        "initialize",
        {
          protocolVersion: 1,
          clientCapabilities: {},
          clientInfo: { name: "vibe-coding-agent", version: "0.2.0" },
        },
        this.options.sandboxed ? undefined : INIT_TIMEOUT_MS,
      );

      const history = this.input.history ?? [];
      const capabilities =
        initializeSchema.safeParse(initialized).data?.agentCapabilities;
      if (
        history.length > 0 &&
        !capabilities?.promptCapabilities?.embeddedContext
      ) {
        this.end(
          "failed",
          "Antigravity does not support embedded conversation context.",
        );
        await this.close();
        return undefined;
      }
      const systemContext = this.options.systemContext?.trim() ?? "";
      const systemPrompt = systemPromptParams(capabilities, systemContext);
      const sessionParams: JsonObject = {
        cwd: this.input.cwd,
        mcpServers: [...(this.options.mcpServers ?? [])],
        ...systemPrompt,
      };
      const openTimeout = this.options.sandboxed
        ? undefined
        : SESSION_OPEN_TIMEOUT_MS;
      const canLoad = supportsSessionLoad(capabilities);
      const expectedCursor =
        this.options.resumeCursor ?? this.input.resumeCursor ?? undefined;
      let reconnectMode: AntigravityReconnectInfo["mode"] = "new";

      const openViaLoad = async (targetSessionId: string): Promise<string> => {
        this.replayedTurns = [];
        this.replayedCursor = undefined;
        this.loadingSessionId = targetSessionId;
        let loaded: Json;
        try {
          loaded = await this.rpcRequest(
            "session/load",
            { sessionId: targetSessionId, ...sessionParams },
            openTimeout,
          );
        } finally {
          this.loadingSessionId = undefined;
        }
        if (expectedCursor && this.replayedCursor !== expectedCursor) {
          return Promise.reject(
            new AntigravityResumeMismatchError(
              `Antigravity session ${targetSessionId} tip cursor (${this.replayedCursor ?? "none"}) did not match saved cursor (${expectedCursor}).`,
            ),
          );
        }
        const parsed = sessionOpenedSchema.safeParse(loaded);
        reconnectMode = "load-playback";
        return parsed.success ? parsed.data.sessionId : targetSessionId;
      };

      if (this.input.resume) {
        const useLoadFirst = Boolean(
          canLoad && (this.options.verifyReconnectWithLoad || expectedCursor),
        );
        if (useLoadFirst) {
          this.threadId = await openViaLoad(this.input.resume);
        } else {
          try {
            const resumed = await this.rpcRequest(
              "session/resume",
              {
                sessionId: this.input.resume,
                ...sessionParams,
              },
              openTimeout,
            );
            const parsed = sessionOpenedSchema.safeParse(resumed);
            this.threadId = parsed.success
              ? parsed.data.sessionId
              : this.input.resume;
            reconnectMode = "resume";
          } catch (resumeError) {
            const rawResumeError =
              resumeError instanceof Error
                ? resumeError.message
                : String(resumeError);
            if (
              canLoad &&
              isLoadHintResumeError(rawResumeError, this.input.resume)
            ) {
              this.threadId = await openViaLoad(this.input.resume);
            } else {
              return Promise.reject(
                resumeError instanceof Error
                  ? resumeError
                  : new Error(rawResumeError),
              );
            }
          }
        }
      } else if (this.options.forkFromSessionId) {
        if (!supportsSessionFork(capabilities)) {
          return Promise.reject(
            new AgentError(
              "conflict",
              "Antigravity ACP does not advertise session/fork.",
            ),
          );
        }
        const forked = sessionOpenedSchema.parse(
          await this.rpcRequest(
            "session/fork",
            { sessionId: this.options.forkFromSessionId, ...sessionParams },
            openTimeout,
          ),
        );
        this.threadId = forked.sessionId;
        reconnectMode = "fork";
      } else {
        const opened = sessionOpenedSchema.parse(
          await this.rpcRequest("session/new", sessionParams, openTimeout),
        );
        this.threadId = opened.sessionId;
        this.availableModelIds = (opened.models?.availableModels ?? []).map(
          (model) => model.modelId,
        );
        reconnectMode = "new";
      }

      this.reconnectInfoState = {
        mode: reconnectMode,
        sessionId: this.threadId,
        replayedTurns: [...this.replayedTurns],
        ...(this.replayedCursor ? { replayedCursor: this.replayedCursor } : {}),
        historyImportMode: history.length > 0 ? "embedded-resource" : "none",
      };
      this.options.onReconnectInfo?.(this.reconnectInfoState);

      this.onThread(this.threadId);
      this.emit(this.mapper.session(this.threadId));

      const requestedModel = this.input.model ?? DEFAULT_ANTIGRAVITY_MODEL;
      if (
        this.availableModelIds.length > 0 &&
        !this.availableModelIds.includes(requestedModel)
      ) {
        await Promise.reject(
          new AgentError(
            "unavailable",
            `Antigravity does not offer model "${requestedModel}" any more. Available: ${this.availableModelIds.join(", ")}.`,
          ),
        );
      }
      await this.rpcRequest(
        "session/set_model",
        {
          sessionId: this.threadId,
          modelId: requestedModel,
        },
        this.options.sandboxed ? undefined : CONFIG_TIMEOUT_MS,
      );

      if (this.input.effort) {
        await this.rpcRequest(
          "session/set_config_option",
          {
            sessionId: this.threadId,
            configId: "thought_level",
            value: this.input.effort,
          },
          this.options.sandboxed ? undefined : CONFIG_TIMEOUT_MS,
        );
      }

      if (this.interrupted || this.ended) {
        this.end("interrupted");
        return undefined;
      }

      this.append(
        `\n## orchestrator\n\n${this.input.prompt}\n\n## antigravity\n\n`,
      );
      this.needsResponseHeading = false;

      this.launchPrompt(
        this.promptContent(
          Object.keys(systemPrompt).length === 0 ? systemContext : "",
          history,
        ),
      );
    } catch (error) {
      if (this.ended) {
        return undefined;
      }
      if (error instanceof AntigravityResumeMismatchError) {
        this.end("failed", error.message, false);
        await this.close();
        return Promise.reject(error);
      }
      if (error instanceof AgentError) {
        this.error ??= error.message;
        this.end("failed", error.message);
        await this.close();
        return Promise.reject(error);
      }
      const raw = error instanceof Error ? error.message : String(error);
      if (
        this.options.sandboxed &&
        !this.threadId &&
        this.input.resume &&
        isSessionNotFoundError(raw, this.input.resume)
      ) {
        const mismatch = new AntigravityResumeMismatchError();
        this.end("failed", mismatch.message, false);
        await this.close();
        return Promise.reject(mismatch);
      }
      // Record the real reason first: closing the child makes it exit 0, and
      // that exit must not become the generic "exited before the turn completed".
      this.error ??= raw;
      this.end("failed", this.formatDiagnostic(raw));
      await this.close();
      const hint =
        this.input.resume && !this.threadId
          ? ` (continuing session ${this.input.resume}; --fresh starts a new conversation)`
          : "";
      return Promise.reject(
        new AgentError("unavailable", `${this.formatDiagnostic(raw)}${hint}`),
      );
    }
    return undefined;
  }

  result(): Promise<RunResult> {
    return this.finished.promise;
  }

  private promptContent(
    systemFallback: string,
    history: NonNullable<RunInput["history"]>,
  ): JsonObject[] {
    const blocks: JsonObject[] = [];
    if (systemFallback) {
      const tag = this.input.resume ? "vibe-context-update" : "vibe-context";
      blocks.push({
        type: "text",
        text: `<${tag}>\n${systemFallback}\n</${tag}>`,
      });
    }
    if (history.length > 0) {
      blocks.push({
        type: "resource",
        resource: {
          uri: "vibe://history/previous-turns.json",
          mimeType: "application/json",
          text: JSON.stringify(history),
        },
      });
    }
    const text =
      this.input.resume || !this.preamble.trim() || this.options.systemContext
        ? this.input.prompt
        : `${this.preamble.trimEnd()}\n\n## Task\n\n${this.input.prompt}`;
    blocks.push({ type: "text", text });
    return blocks;
  }

  /**
   * Steers a running Antigravity turn by sending a concurrent `session/prompt` on the same ACP session.
   * `agy acp` supersedes the previous prompt request immediately and injects the new message at the
   * agent's next step without killing an in-progress tool call or losing conversation context.
   */
  async say(message: string): Promise<void> {
    if (message.trim() === "") {
      return Promise.reject(new AgentError("invalid", "The message is empty."));
    }
    if (
      this.ended ||
      this.processClosed ||
      !this.threadId ||
      !this.activePrompt
    ) {
      return Promise.reject(
        new AgentError(
          "conflict",
          `Agent "${this.input.name}" has no running turn.`,
        ),
      );
    }
    const previous = this.activePrompt;
    this.append(
      `\n\n## orchestrator (mid-turn)\n\n${message}\n\n## antigravity\n\n`,
    );
    this.needsResponseHeading = false;
    this.sawToolSinceText = true;
    this.emit(this.mapper.nextPrompt());
    const next = this.launchPrompt([{ type: "text", text: message }]);

    let ackTimer: ReturnType<typeof setTimeout> | undefined;
    try {
      await Promise.race([
        previous.settled,
        next.failed,
        new Promise<void>((resolve) => {
          ackTimer = setTimeout(resolve, STEER_ACK_TIMEOUT_MS);
        }),
      ]);
    } catch (error) {
      return Promise.reject(
        new AgentError(
          "unavailable",
          `Steering "${this.input.name}" failed: ${error instanceof Error ? error.message : String(error)}`,
        ),
      );
    } finally {
      clearTimeout(ackTimer);
    }
    if (this.error || (this.processClosed && !this.ended)) {
      return Promise.reject(
        new AgentError(
          "unavailable",
          `Steering "${this.input.name}" failed: ${this.error ?? "the agent exited."}`,
        ),
      );
    }
    return undefined;
  }

  async interrupt(): Promise<boolean> {
    if (this.ended || this.processClosed) {
      return false;
    }
    this.interrupted = true;
    if (this.threadId && this.activePrompt) {
      this.rpcNotify("session/cancel", { sessionId: this.threadId });
      return true;
    }
    return this.signal("SIGTERM");
  }

  cancel(): void {
    this.interrupted = true;
    if (this.threadId && !this.processClosed) {
      this.rpcNotify("session/cancel", { sessionId: this.threadId });
    }
    this.end("interrupted");
    void this.close();
  }

  async close(): Promise<void> {
    const child = this.child;
    if (!child || this.processClosed) {
      return;
    }
    this.closing ??= (async (): Promise<void> => {
      try {
        child.stdin.end();
      } catch {
        // Stdin already closed.
      }
      this.signal("SIGTERM");
      const timer = setTimeout(() => {
        this.signal("SIGKILL");
      }, SHUTDOWN_KILL_TIMEOUT_MS);
      try {
        await this.exited.promise;
      } finally {
        clearTimeout(timer);
        if (process.platform !== "win32") {
          this.signal("SIGKILL");
        }
      }
    })();
    await this.closing;
  }

  private launchPrompt(prompt: JsonObject[]): ActivePrompt {
    const seq = ++this.promptSeq;
    this.waitingForAnswerAfterDenial = false;
    const settled = Promise.withResolvers<void>();
    const failed = Promise.withResolvers<never>();
    // Prevent unhandled rejection if no caller races on `failed`.
    failed.promise.catch(() => undefined);

    const request = this.rpcRequest(
      "session/prompt",
      { sessionId: this.threadId, prompt },
      undefined,
    );

    const handle: ActivePrompt = {
      seq,
      settled: settled.promise,
      failed: failed.promise,
    };
    this.activePrompt = handle;

    void request.then(
      (result) => {
        settled.resolve();
        this.onPromptSettled(seq, result);
        return undefined;
      },
      (error: Error) => {
        settled.resolve();
        failed.reject(error);
        this.onPromptFailed(seq, error);
        return undefined;
      },
    );
    return handle;
  }

  private onPromptSettled(seq: number, rawResult: Json): void {
    const parsed = promptResultSchema.safeParse(rawResult);
    const usage = parsed.success ? parsed.data.usage : undefined;
    if (usage) {
      appendFileSync(
        this.usageFile,
        `${JSON.stringify({ captured_at: Math.floor(Date.now() / 1000), usage: normalizeUsage(usage) })}\n`,
        { mode: 0o600 },
      );
    }
    // Superseded by a newer mid-turn `say()` prompt: keep the run alive for the newer turn.
    if (seq !== this.promptSeq || this.ended) {
      this.emit(this.mapper.usage(rawResult));
      return;
    }
    const events = this.mapper.finish(
      rawResult,
      this.interrupted,
      this.waitingForAnswerAfterDenial,
    );
    const terminal = events.find((event) => event.type === "turn-end");
    this.emit(events);
    if (terminal) {
      this.end(terminal.status, terminal.error, false, terminal.finalText);
    }
  }

  private onPromptFailed(seq: number, error: Error): void {
    if (seq !== this.promptSeq || this.ended) {
      return;
    }
    if (this.interrupted) {
      this.end("interrupted");
      return;
    }
    this.error ??= error.message;
    this.end("failed", this.formatDiagnostic(error.message));
  }

  private rpcRequest(
    method: string,
    params: JsonObject,
    timeoutMs: number | undefined,
  ): Promise<Json> {
    if (!this.child || this.processClosed) {
      return Promise.reject(
        new Error("Antigravity ACP server is not running."),
      );
    }
    const id = this.nextRpcId++;
    return new Promise<Json>((resolve, reject) => {
      const timer =
        timeoutMs === undefined
          ? undefined
          : setTimeout(() => {
              this.pending.delete(id);
              reject(
                new Error(
                  `${method}: Antigravity ACP did not answer within ${timeoutMs}ms`,
                ),
              );
            }, timeoutMs);
      this.pending.set(id, { resolve, reject, timer });
      try {
        this.writeJson({ jsonrpc: "2.0", id, method, params });
      } catch (error) {
        clearTimeout(timer);
        this.pending.delete(id);
        reject(error instanceof Error ? error : new Error(String(error)));
      }
    });
  }

  private rpcNotify(method: string, params: JsonObject): void {
    if (!this.child || this.processClosed) {
      return;
    }
    try {
      this.writeJson({ jsonrpc: "2.0", method, params });
    } catch {
      // Transport is closing.
    }
  }

  private writeJson(payload: JsonObject): void {
    if (!this.child || this.processClosed) {
      return;
    }
    this.child.stdin.write(`${JSON.stringify(payload)}\n`);
  }

  private onLine(line: string): void {
    const trimmed = line.trim();
    if (!trimmed) {
      return;
    }
    let parsed: ReturnType<typeof acpIncomingSchema.safeParse>;
    try {
      parsed = acpIncomingSchema.safeParse(JSON.parse(trimmed));
    } catch {
      return;
    }
    if (!parsed.success) {
      return;
    }
    const message = parsed.data;
    if (message.method !== undefined) {
      if (message.id === undefined) {
        try {
          this.onNotification(message.method, message.params ?? {});
        } catch (error) {
          const reason = error instanceof Error ? error.message : String(error);
          this.error ??= reason;
          this.end("failed", reason);
          void this.close();
        }
        return;
      }
      this.onServerRequest(message.id, message.method, message.params ?? {});
      return;
    }
    if (message.id === undefined) {
      return;
    }
    const waiter = this.pending.get(message.id);
    if (!waiter) {
      return;
    }
    this.pending.delete(message.id);
    clearTimeout(waiter.timer);
    if (message.error) {
      waiter.reject(
        new Error(
          message.error.message ?? `ACP error ${message.error.code ?? ""}`,
        ),
      );
    } else {
      waiter.resolve(message.result ?? null);
    }
  }

  private recordPlaybackUpdate(
    update: NonNullable<z.infer<typeof sessionUpdateSchema>["update"]>,
  ): void {
    if (update.sessionUpdate === "user_message_chunk") {
      const text = contentText(update.content);
      if (!text) {
        return;
      }
      const last = this.replayedTurns.at(-1);
      if (last?.role === "user") {
        last.content += text;
      } else {
        this.replayedTurns.push({ role: "user", content: text });
      }
      return;
    }
    if (update.sessionUpdate === "agent_message_chunk") {
      if (update.messageId) {
        this.replayedCursor = update.messageId;
      }
      const text = contentText(update.content);
      if (!text) {
        return;
      }
      const last = this.replayedTurns.at(-1);
      if (last?.role === "assistant" && last.messageId === update.messageId) {
        last.content += text;
      } else {
        this.replayedTurns.push({
          role: "assistant",
          content: text,
          ...(update.messageId ? { messageId: update.messageId } : {}),
        });
      }
    }
  }

  private onNotification(method: string, params: JsonObject): void {
    if (this.ended || method !== "session/update") {
      return;
    }
    const parsed = sessionUpdateSchema.safeParse(params);
    if (!parsed.success) {
      return;
    }
    const { sessionId, update } = parsed.data;
    if (this.loadingSessionId && !this.activePrompt) {
      if (update && (!sessionId || sessionId === this.loadingSessionId)) {
        this.recordPlaybackUpdate(update);
      }
      // `session/load` notifications are historical playback, never live turn output.
      return;
    }
    if (!this.activePrompt) {
      return;
    }
    if (sessionId && this.threadId && sessionId !== this.threadId) {
      return;
    }
    if (
      update?.toolCallId &&
      (update.sessionUpdate === "tool_call" ||
        update.sessionUpdate === "tool_call_update")
    ) {
      if (sessionId === this.threadId && update.sessionUpdate === "tool_call") {
        const identity = acpToolIdentitySchema.safeParse(update);
        if (identity.success) {
          this.announcedTools.set(identity.data.toolCallId, {
            seq: this.activePrompt.seq,
            call: identity.data,
          });
        }
      }
      if (sessionId === this.threadId && this.gatewayToolName(update)) {
        this.gatewayCalls.add(update.toolCallId);
      }
      if (this.gatewayCalls.has(update.toolCallId)) {
        // The MCP gateway reports these calls through the usual Vibe tool rows.
        return;
      }
    }
    this.emit(this.mapper.push(method, params));
    if (!update) {
      return;
    }
    switch (update.sessionUpdate) {
      case "agent_message_chunk": {
        const text = contentText(update.content);
        if (!text) {
          return;
        }
        if (text.trim()) {
          this.waitingForAnswerAfterDenial = false;
        }
        if (this.sawToolSinceText) {
          this.output = "";
          this.sawToolSinceText = false;
        }
        if (this.needsResponseHeading) {
          this.append("\n## antigravity\n\n");
          this.needsResponseHeading = false;
        }
        this.append(text);
        this.output += text;
        this.progress?.(AgentEventType.MESSAGE, text);
        if (this.output.trim()) {
          this.lastNonEmptyOutput = this.output;
        }
        break;
      }
      case "tool_call": {
        this.progress?.(AgentEventType.TOOL, "tool_call");
        if (this.output.trim()) {
          this.lastNonEmptyOutput = this.output;
          this.sawToolSinceText = true;
        }
        if (update.title) {
          this.append(
            `\n- \`${oneLine(update.title, 200)}\` (${update.status ?? "running"})\n`,
          );
          this.needsResponseHeading = true;
        }
        break;
      }
      case "tool_call_update": {
        if (update.status === "completed" || update.status === "failed") {
          this.progress?.(AgentEventType.TOOL, `tool_call: ${update.status}`);
        }
        if (update.title && update.status && update.status !== "in_progress") {
          this.append(
            `- \`${oneLine(update.title, 200)}\` -> ${update.status}\n`,
          );
          this.needsResponseHeading = true;
        }
        break;
      }
    }
  }

  private onServerRequest(
    id: number | string,
    method: string,
    params: JsonObject,
  ): void {
    if (this.processClosed) {
      return;
    }
    if (method === "session/request_permission") {
      this.writeJson({
        jsonrpc: "2.0",
        id,
        result: this.options.sandboxed
          ? this.nativePermission(params)
          : selectPermissionOption(params),
      });
      return;
    }
    this.writeJson({
      jsonrpc: "2.0",
      id,
      error: {
        code: -32601,
        message: `${method} is not supported by the sub-agent runner`,
      },
    });
  }

  private gatewayToolName(
    call: Pick<AcpToolIdentity, "kind" | "name" | "rawInput">,
  ): string | undefined {
    const gateway = this.options.gatewayName;
    if (
      !gateway ||
      !this.options.mcpServers?.some((server) => server.name === gateway)
    ) {
      return undefined;
    }
    const prefix = `mcp_${gateway}_`;
    const wrapped = mcpToolInputSchema.safeParse(call.rawInput);
    const name =
      (call.name === "call_mcp_tool" ||
        (!call.name && call.kind === "execute")) &&
      wrapped.success &&
      wrapped.data.ServerName === gateway
        ? `${prefix}${wrapped.data.ToolName}`
        : call.name;
    return name?.startsWith(prefix) &&
      /^[a-z0-9._-]+$/i.test(name.slice(prefix.length))
      ? name
      : undefined;
  }

  private nativePermission(params: JsonObject): JsonObject {
    const request = permissionRequestSchema.safeParse(params).data;
    const call = request?.toolCall;
    if (
      !this.activePrompt ||
      this.interrupted ||
      request?.sessionId !== this.threadId
    ) {
      return { outcome: { outcome: "cancelled" } };
    }
    const option = request.options?.find(({ kind }) => kind === "allow_once");
    const announced = call && this.announcedTools.get(call.toolCallId);
    if (
      option &&
      call &&
      (!announced || announced.seq === this.activePrompt.seq)
    ) {
      const gatewayTool = this.gatewayToolName({
        kind: call.kind ?? announced?.call.kind,
        name: call.name ?? announced?.call.name,
        rawInput: call.rawInput ?? announced?.call.rawInput,
      });
      if (
        gatewayTool &&
        (!announced ||
          (!announced.call.name && announced.call.rawInput === undefined) ||
          this.gatewayToolName(announced.call) === gatewayTool)
      ) {
        this.gatewayCalls.add(call.toolCallId);
        return { outcome: { outcome: "selected", optionId: option.optionId } };
      }
      if (
        this.options.fullAccess ||
        canPermitAntigravityWorkspaceRead({
          cwd: this.input.cwd,
          request: call,
          announced: announced?.call,
        })
      ) {
        return { outcome: { outcome: "selected", optionId: option.optionId } };
      }
    }
    this.waitingForAnswerAfterDenial = true;
    const rejection = request.options?.find(
      ({ kind }) => kind === "reject_once",
    );
    return rejection
      ? { outcome: { outcome: "selected", optionId: rejection.optionId } }
      : { outcome: { outcome: "cancelled" } };
  }

  private rejectPending(reason: string): void {
    for (const waiter of this.pending.values()) {
      clearTimeout(waiter.timer);
      waiter.reject(new Error(reason));
    }
    this.pending.clear();
  }

  private emit(events: ReturnType<AntigravityNativeMapper["close"]>): void {
    if (this.onEvent) {
      events.forEach(this.onEvent);
    }
  }

  private append(text: string): void {
    appendFileSync(this.transcript, text, { mode: 0o600 });
  }

  private end(
    status: RunResult["status"],
    error?: string,
    emitTerminal = true,
    finalText?: string,
  ): void {
    if (this.ended) {
      return;
    }
    this.ended = true;
    if (status === "failed" && error) {
      recordAgyQuotaRefusal(
        error,
        this.input.model ?? DEFAULT_ANTIGRAVITY_MODEL,
      );
    }
    this.activePrompt = undefined;
    if (emitTerminal) {
      this.emit(this.mapper.close(error ?? `Turn ended: ${status}.`, status));
    }
    this.finished.resolve({
      name: this.input.name,
      threadId: this.threadId,
      status,
      message:
        finalText?.trim() ??
        (this.output.trim() ? this.output : this.lastNonEmptyOutput).trim(),
      error,
    });
  }

  private formatDiagnostic(diagnostic: string): string {
    const text = diagnostic || this.stderr.trim();
    if (AUTH_ERROR_PATTERN.test(text)) {
      return "Antigravity authentication failed. Run agy acp --login in a terminal.";
    }
    return text;
  }

  private failure(code: number | null, signal: NodeJS.Signals | null): string {
    const diagnostic = this.formatDiagnostic(this.error || this.stderr.trim());
    return (
      diagnostic ||
      `Antigravity ACP exited with ${code ?? signal} before the turn completed.`
    );
  }

  private signal(signal: NodeJS.Signals): boolean {
    const child = this.child;
    if (child?.pid === undefined) {
      return false;
    }
    try {
      if (process.platform !== "win32") {
        process.kill(-child.pid, signal);
        return true;
      }
      return child.kill(signal);
    } catch {
      return false;
    }
  }
}
