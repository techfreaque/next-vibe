import { execFile } from "node:child_process";
import { mkdtemp, rmdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { externalProcessEnv } from "next-vibe/env/derived-env";
import { z } from "zod";

import { resolveAgyBinary } from "../providers/antigravity/run";
import { spawnCodexQuotaProbe } from "../providers/codex/process";
import { AgentError } from "../types";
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
  probeFailure:
    | "binary-unavailable"
    | "binary-override-invalid"
    | "command-aborted"
    | "command-timed-out"
    | "command-failed"
    | "report-empty"
    | "report-unusable";
  commandCode?: number | string;
}

export async function probeCodexQuota(
  home: string,
  signal: AbortSignal,
): Promise<Snapshot | undefined> {
  const cwd = await mkdtemp(join(tmpdir(), CODEX_QUOTA_PROBE_PREFIX));
  const probeSignal = AbortSignal.any([
    signal,
    AbortSignal.timeout(PROBE_TIMEOUT_MS),
  ]);
  try {
    if (probeSignal.aborted) {
      return undefined;
    }
    const transport = spawnCodexQuotaProbe(cwd);
    if (transport instanceof AgentError) {
      return undefined;
    }
    const stop = (): void => {
      void transport.close();
    };
    probeSignal.addEventListener("abort", stop, { once: true });
    try {
      const threadId = await new Promise<string | undefined>((resolve) => {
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
          resolve(
            reason === "exit 0" && !probeSignal.aborted ? startedId : undefined,
          );
        });
      });
      return threadId ? await readCodexRollouts(home, threadId) : undefined;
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
    execFile(
      binary,
      args,
      { ...options, signal, timeout: PROBE_TIMEOUT_MS, killSignal: "SIGKILL" },
      (error, stdout) => {
        if (!error) {
          resolve({ stdout });
          return;
        }
        resolve({
          probeFailure: signal.aborted
            ? "command-aborted"
            : error.killed
              ? "command-timed-out"
              : "command-failed",
          ...(error.code === undefined ? {} : { commandCode: error.code }),
        });
      },
    );
  });
}

export async function probeClaudeQuota(
  signal: AbortSignal,
): Promise<Snapshot | undefined> {
  const binary = Bun.which("claude");
  if (!binary) {
    return undefined;
  }
  const env = externalProcessEnv(process.env);
  // Use the signed-in subscription and keep the probe out of the parent session.
  delete env.CLAUDECODE;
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
    return "stdout" in report
      ? parseClaudeUsage(report.stdout, Date.now() / 1000)
      : undefined;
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
