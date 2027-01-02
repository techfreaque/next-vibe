import { execFile } from "node:child_process";
import { mkdtemp, rmdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { combineAbortSignals } from "next-vibe/core/utils/combine-abort-signals";
import { z } from "zod";

import { resolveAgyBinary } from "../antigravity/run";
import { claudeAccountEnv } from "../claude/accounts";
import { resolveClaudeExecutable } from "../claude/executable";
import { spawnCodexQuotaProbe } from "../codex/process";
import { AgentError } from "../runtime/types";
import type { QuotaProbeFailureReason } from "./schema";
import {
  CODEX_QUOTA_PROBE_PREFIX,
  parseAgyUsage,
  parseClaudeUsage,
  parseCodexQuotaRefusal,
  readCodexRollouts,
  type Snapshot,
} from "./snapshots";

const PROBE_TIMEOUT_MS = 30_000;
const codexThreadStarted = z.object({
  type: z.literal("thread.started"),
  thread_id: z.uuid(),
});
/** How the CLIs report on stdout why they failed: Codex events, Claude's result. */
const reportedFailure = z.union([
  z
    .object({ type: z.literal("error"), message: z.string() })
    .transform((event) => event.message),
  z
    .object({
      type: z.literal("turn.failed"),
      error: z.object({ message: z.string() }),
    })
    .transform((event) => event.error.message),
  z
    .object({
      type: z.literal("result"),
      is_error: z.literal(true),
      result: z.string(),
    })
    .transform((event) => event.result),
]);

export interface QuotaProbeFailure {
  probeFailure: QuotaProbeFailureReason;
  commandCode?: number | string;
  /** The CLI's own explanation (last stderr lines), when it gave one. */
  detail?: string;
}

const MAX_DETAIL_CHARS = 400;

/** The last non-empty lines of CLI output, short enough for a status row. */
export function probeDetail(stderr: string): string | undefined {
  const text = stderr
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(-3)
    .join(" | ");
  return text ? text.slice(-MAX_DETAIL_CHARS) : undefined;
}

/** The last failure a CLI's JSON output names. */
function reportedError(stdout: string): string | undefined {
  for (const line of stdout.split("\n").toReversed()) {
    try {
      const event = reportedFailure.safeParse(JSON.parse(line));
      if (event.success) {
        return event.data;
      }
    } catch {
      // Not a JSON line.
    }
  }
  return undefined;
}

/** What the CLI said on stdout wins over stderr, which also carries notices. */
function withDetail(
  failure: QuotaProbeFailure,
  stderr: string,
  reported?: string,
): QuotaProbeFailure {
  const detail = probeDetail(reported ?? stderr);
  return detail ? { ...failure, detail } : failure;
}

export async function probeCodexQuota(
  home: string,
  signal: AbortSignal,
): Promise<Snapshot | QuotaProbeFailure> {
  const cwd = await mkdtemp(join(tmpdir(), CODEX_QUOTA_PROBE_PREFIX));
  const timeout = AbortSignal.timeout(PROBE_TIMEOUT_MS);
  const probeSignal = combineAbortSignals([signal, timeout]);
  try {
    if (probeSignal.aborted) {
      return { probeFailure: "command-aborted" };
    }
    let stderr = "";
    const transport = spawnCodexQuotaProbe(cwd, (chunk) => {
      stderr = (stderr + chunk).slice(-8 * MAX_DETAIL_CHARS);
    });
    if (transport instanceof AgentError) {
      return {
        probeFailure:
          transport.code === "unavailable"
            ? "binary-unavailable"
            : "command-failed",
        detail: transport.message,
      };
    }
    const stop = (): void => {
      void transport.close();
    };
    probeSignal.addEventListener("abort", stop, { once: true });
    try {
      const outcome = await new Promise<{
        threadId: string | undefined;
        reason: string;
        error: string | undefined;
      }>((resolve) => {
        let startedId: string | undefined;
        let error: string | undefined;
        transport.onLine((line) => {
          error = reportedError(line) ?? error;
          if (!line.includes('"thread.started"')) {
            return;
          }
          try {
            const event = codexThreadStarted.safeParse(JSON.parse(line));
            startedId = event.data?.thread_id ?? startedId;
          } catch {
            // Only a valid thread-start event identifies the rollout.
          }
        });
        transport.onClose((reason) => {
          resolve({ threadId: startedId, reason, error });
        });
      });
      if (probeSignal.aborted) {
        return withDetail(
          {
            probeFailure: timeout.aborted
              ? "command-timed-out"
              : "command-aborted",
          },
          stderr,
        );
      }
      if (outcome.reason !== "exit 0") {
        // A used-up account is refused: its rollout has no windows, the sentence does.
        const full =
          outcome.error &&
          parseCodexQuotaRefusal(outcome.error, Date.now() / 1000);
        return (
          full ||
          withDetail(
            {
              probeFailure: "command-failed",
              commandCode: outcome.reason.replace(/^exit /, ""),
            },
            stderr,
            outcome.error,
          )
        );
      }
      if (!outcome.threadId) {
        return withDetail({ probeFailure: "report-empty" }, stderr);
      }
      return (
        (await readCodexRollouts(home, outcome.threadId)) ??
        withDetail({ probeFailure: "report-unusable" }, stderr)
      );
    } finally {
      probeSignal.removeEventListener("abort", stop);
      await transport.close();
    }
  } finally {
    await rmdir(cwd);
  }
}

function runQuotaCommand(
  binary: string,
  args: string[],
  signal: AbortSignal,
  options: { env?: NodeJS.ProcessEnv; cwd?: string } = {},
): Promise<{ stdout: string; failure?: QuotaProbeFailure }> {
  return new Promise((resolve) => {
    const child = execFile(
      binary,
      args,
      { ...options, signal, timeout: PROBE_TIMEOUT_MS, killSignal: "SIGKILL" },
      (error, stdout, stderr) => {
        if (!error) {
          resolve({ stdout });
          return;
        }
        resolve({
          stdout,
          failure: withDetail(
            {
              probeFailure: signal.aborted
                ? "command-aborted"
                : error.killed
                  ? "command-timed-out"
                  : "command-failed",
              ...(error.code === undefined ? {} : { commandCode: error.code }),
            },
            stderr,
            reportedError(stdout),
          ),
        });
      },
    );
    // The quota commands take no input; an open pipe can make a CLI wait for EOF.
    child.stdin?.end();
  });
}

/**
 * The measurement in a command's output. A CLI that refuses a used-up account
 * exits with an error and still reports its windows, so those count.
 */
function readReport(
  { stdout, failure }: { stdout: string; failure?: QuotaProbeFailure },
  parse: (report: string, now: number) => Snapshot | undefined,
): Snapshot | QuotaProbeFailure {
  return (
    parse(stdout, Date.now() / 1000) ??
    failure ?? {
      probeFailure: stdout.trim() ? "report-unusable" : "report-empty",
    }
  );
}

export async function probeClaudeQuota(
  signal: AbortSignal,
  account: string,
): Promise<Snapshot | QuotaProbeFailure> {
  const binary = resolveClaudeExecutable();
  if (!binary) {
    return { probeFailure: "binary-unavailable" };
  }
  // Use the signed-in subscription and keep the probe out of the parent session.
  const env = claudeAccountEnv(account);
  delete env.ANTHROPIC_API_KEY;
  delete env.ANTHROPIC_AUTH_TOKEN;
  delete env.ANTHROPIC_BASE_URL;
  delete env.CLAUDE_CODE_USE_BEDROCK;
  delete env.CLAUDE_CODE_USE_VERTEX;
  delete env.CLAUDE_CODE_USE_FOUNDRY;
  const cwd = await mkdtemp(join(tmpdir(), "vibe-claude-quota-"));
  try {
    const report = await runQuotaCommand(
      binary,
      [
        "--safe-mode",
        "--print",
        "--output-format",
        "stream-json",
        "--verbose",
        "--no-session-persistence",
        "--model",
        "haiku",
        "--effort",
        "low",
        "--tools",
        "",
        "--system-prompt",
        "Reply OK.",
        "OK",
      ],
      signal,
      { env, cwd },
    );
    return readReport(report, parseClaudeUsage);
  } finally {
    await rmdir(cwd);
  }
}

export async function probeAgyQuota(
  signal: AbortSignal,
): Promise<Snapshot | QuotaProbeFailure> {
  const binary = resolveAgyBinary();
  if (typeof binary !== "string") {
    return {
      probeFailure: process.env.PCV_AGY_BIN
        ? "binary-override-invalid"
        : "binary-unavailable",
    };
  }
  const report = await runQuotaCommand(
    binary,
    [
      "--print",
      "/usage",
      "--output-format",
      "json",
      "--settings",
      '{"disableSlashCommands":false}',
    ],
    signal,
  );
  return readReport(report, parseAgyUsage);
}
