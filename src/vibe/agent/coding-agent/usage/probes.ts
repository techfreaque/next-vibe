import { execFile } from "node:child_process";
import { mkdtemp, rmdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { combineAbortSignals } from "next-vibe/core/utils/combine-abort-signals";
import { z } from "zod";

import { resolveAgyBinary } from "../../ai-stream/providers/native-agent/antigravity/run";
import { claudeAccountEnv } from "../../ai-stream/providers/native-agent/claude/accounts";
import { resolveClaudeExecutable } from "../../ai-stream/providers/native-agent/claude/executable";
import { spawnCodexQuotaProbe } from "../../ai-stream/providers/native-agent/codex/process";
import { AgentError } from "../../ai-stream/providers/native-agent/runtime/types";
import type { QuotaProbeFailureReason } from "./schema";
import {
  CODEX_QUOTA_PROBE_PREFIX,
  parseAgyUsage,
  parseClaudeUsage,
  readCodexRollouts,
  type Snapshot,
} from "./snapshots";

const PROBE_TIMEOUT_MS = 30_000;
const codexThreadStarted = z.object({
  type: z.literal("thread.started"),
  thread_id: z.uuid(),
});

export interface QuotaProbeFailure {
  probeFailure: QuotaProbeFailureReason;
  commandCode?: number | string;
  /** The CLI's own explanation (last stderr lines), when it gave one. */
  detail?: string;
}

const MAX_DETAIL_CHARS = 400;

/** The last non-empty lines of CLI stderr, short enough for a status row. */
export function probeDetail(stderr: string): string | undefined {
  const text = stderr
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(-3)
    .join(" | ");
  return text ? text.slice(-MAX_DETAIL_CHARS) : undefined;
}

function withDetail(
  failure: QuotaProbeFailure,
  stderr: string,
): QuotaProbeFailure {
  const detail = probeDetail(stderr);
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
      }>((resolve) => {
        let startedId: string | undefined;
        transport.onLine((line) => {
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
          resolve({ threadId: startedId, reason });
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
        return withDetail(
          {
            probeFailure: "command-failed",
            commandCode: outcome.reason.replace(/^exit /, ""),
          },
          stderr,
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
): Promise<{ stdout: string } | QuotaProbeFailure> {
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
        resolve(
          withDetail(
            {
              probeFailure: signal.aborted
                ? "command-aborted"
                : error.killed
                  ? "command-timed-out"
                  : "command-failed",
              ...(error.code === undefined ? {} : { commandCode: error.code }),
            },
            stderr,
          ),
        );
      },
    );
    // The quota commands take no input; an open pipe can make a CLI wait for EOF.
    child.stdin?.end();
  });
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
    if ("probeFailure" in report) {
      return report;
    }
    if (!report.stdout.trim()) {
      return { probeFailure: "report-empty" };
    }
    return (
      parseClaudeUsage(report.stdout, Date.now() / 1000) ?? {
        probeFailure: "report-unusable",
      }
    );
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
  if ("probeFailure" in report) {
    return report;
  }
  if (!report.stdout.trim()) {
    return { probeFailure: "report-empty" };
  }
  return (
    parseAgyUsage(report.stdout, Date.now() / 1000) ?? {
      probeFailure: "report-unusable",
    }
  );
}
