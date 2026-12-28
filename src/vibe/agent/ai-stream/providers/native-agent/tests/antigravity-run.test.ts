import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  chmodSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, join } from "node:path";
import { after, describe, it } from "node:test";

import { z } from "zod";

import { readQuotaSnapshot } from "../../../../coding-agent/runtime/journal";
import {
  agentDir,
  transcriptTail,
} from "../../../../coding-agent/runtime/paths";
import {
  AGY_REFUSAL_QUOTA_KEY,
  parseSnapshot,
} from "../../../../coding-agent/usage/snapshots";
import { ANTIGRAVITY_TOOL_PERMISSION_DENIED } from "../antigravity/constants";
import { canPermitAntigravityWorkspaceRead } from "../antigravity/permissions";
import {
  type AntigravityReconnectInfo,
  AntigravityResumeMismatchError,
  AntigravityRun,
  type AntigravitySessionOptions,
  DEFAULT_ANTIGRAVITY_MODEL,
} from "../antigravity/run";
import type { RunInput } from "../codex/run";
import type { NativeEvent, NativeEventSink } from "../native-events";

const FIXTURE = join(import.meta.dirname, "fake-agy.fixture.mjs");
const originalPath = process.env.PATH;
const originalAgyBin = process.env.PCV_AGY_BIN;
const originalProbe = process.env.AGY_FIXTURE_ENV;
const originalProbeFile = process.env.AGY_PROBE_FILE;
const testDirs: string[] = [];

after(() => {
  for (const [key, value] of [
    ["PATH", originalPath],
    ["PCV_AGY_BIN", originalAgyBin],
    ["AGY_FIXTURE_ENV", originalProbe],
    ["AGY_PROBE_FILE", originalProbeFile],
  ] as const) {
    if (value === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = value;
    }
  }
  for (const dir of testDirs) {
    assert.equal(spawnSync("find", [dir, "-delete"]).status, 0);
  }
});

const probeSchema = z.object({
  kind: z.string(),
  cwd: z.string().optional(),
  argv: z.array(z.string()).optional(),
  envProbe: z.string().nullish(),
  message: z
    .object({
      id: z.union([z.number(), z.string()]).optional(),
      method: z.string().optional(),
      params: z
        .object({
          sessionId: z.string().optional(),
          modelId: z.string().optional(),
          configId: z.string().optional(),
          value: z.string().optional(),
          _meta: z
            .object({
              antigravity: z.object({
                systemPrompt: z.object({ append: z.string() }),
              }),
            })
            .optional(),
          mcpServers: z.array(z.json()).optional(),
          prompt: z.array(z.object({ text: z.string().optional() })).optional(),
        })
        .optional(),
      result: z.json().optional(),
    })
    .optional(),
});

function readProbe(file: string): z.infer<typeof probeSchema>[] {
  return readFileSync(file, "utf8")
    .trim()
    .split("\n")
    .filter(Boolean)
    .map((line) => probeSchema.parse(JSON.parse(line)));
}

function fixture(
  options: Partial<RunInput> = {},
  sessionOptions?: AntigravitySessionOptions,
  onEvent?: NativeEventSink,
): {
  dir: string;
  probeFile: string;
  run: AntigravityRun;
  threads: string[];
} {
  const dir = mkdtempSync(join(tmpdir(), "vibe-agy-run-"));
  testDirs.push(dir);
  const bin = join(dir, "agy");
  writeFileSync(bin, `#!/bin/sh\nexec node "${FIXTURE}" "$@"\n`);
  chmodSync(bin, 0o755);
  const probeFile = join(dir, "probe.jsonl");
  delete process.env.PCV_AGY_BIN;
  process.env.PATH = [dir, originalPath].join(delimiter);
  process.env.AGY_PROBE_FILE = probeFile;
  const input: RunInput = {
    name: "test",
    prompt: "task",
    cwd: dir,
    sandbox: "danger-full-access",
    ...options,
  };
  mkdirSync(agentDir(dir, input.name), { recursive: true });
  const threads: string[] = [];
  const run = new AntigravityRun(
    dir,
    input,
    (value) => {
      threads.push(value);
    },
    "Standard brief instructions.",
    onEvent,
    sessionOptions,
  );
  return { dir, probeFile, run, threads };
}

describe(
  "Antigravity ACP runner",
  { skip: process.platform === "win32" },
  () => {
    it("runs a turn over agy acp with preamble, defaults, usage logging and caller env", async () => {
      process.env.AGY_FIXTURE_ENV = "synthetic-inherited-value";
      const { dir, probeFile, run, threads } = fixture({ prompt: "hello" });
      try {
        await run.start();
        const result = await run.result();
        assert.equal(result.status, "completed");
        assert.equal(threads.length, 1);
        assert.equal(
          result.message,
          `new:${threads[0]}:Standard brief instructions.\n\n## Task\n\nhello`,
        );
        assert.match(transcriptTail(dir, "test", 20), /hello[\s\S]+new:/);

        const usage = z
          .object({
            usage: z.object({
              total_tokens: z.number(),
              input_tokens: z.number(),
            }),
          })
          .safeParse(
            JSON.parse(
              readFileSync(
                join(agentDir(dir, "test"), "agy-usage.jsonl"),
                "utf8",
              ),
            ),
          );
        assert.ok(usage.success);
        assert.equal(usage.data.usage.total_tokens, 25);
        assert.equal(usage.data.usage.input_tokens, 10);

        const probe = readProbe(probeFile);
        const boot = probe.find((entry) => entry.kind === "boot");
        assert.equal(boot?.cwd, dir);
        assert.equal(boot?.envProbe, "synthetic-inherited-value");
        assert.deepEqual(boot?.argv, ["acp", "--dangerously-skip-permissions"]);

        const methods = probe
          .filter((entry) => entry.kind === "in")
          .map((entry) => entry.message?.method);
        assert.deepEqual(methods, [
          "initialize",
          "session/new",
          "session/set_model",
          "session/prompt",
        ]);
        const setModel = probe.find(
          (entry) => entry.message?.method === "session/set_model",
        );
        assert.equal(
          setModel?.message?.params?.modelId,
          DEFAULT_ANTIGRAVITY_MODEL,
        );
      } finally {
        await run.close();
      }
    });

    it("names the unavailable model instead of a generic exit", async () => {
      process.env.AGY_FIXTURE_MODELS =
        "gemini-helium-high,gemini-4-hydrogen-high";
      try {
        const { run } = fixture({
          prompt: "hello",
          model: "gemini-4-neon-high",
        });
        await assert.rejects(
          run.start(),
          /does not offer model "gemini-4-neon-high"[\s\S]*gemini-helium-high/,
        );
        const result = await run.result();
        assert.equal(result.status, "failed");
        assert.match(
          result.error ?? "",
          /does not offer model "gemini-4-neon-high"/,
        );
      } finally {
        delete process.env.AGY_FIXTURE_MODELS;
      }
    });

    it("resumes a saved session and applies model and effort config", async () => {
      const { probeFile, run, threads } = fixture({
        prompt: "continue work",
        model: "gemini-4-neon-medium",
        effort: "medium",
        resume: "session-saved-42",
      });
      try {
        await run.start();
        const result = await run.result();
        assert.equal(result.status, "completed");
        assert.deepEqual(threads, ["session-saved-42"]);
        assert.equal(result.message, "resumed:session-saved-42:continue work");

        const probe = readProbe(probeFile);
        const resumeCall = probe.find(
          (entry) => entry.message?.method === "session/resume",
        );
        assert.equal(
          resumeCall?.message?.params?.sessionId,
          "session-saved-42",
        );
        const effortCall = probe.find(
          (entry) => entry.message?.method === "session/set_config_option",
        );
        assert.equal(effortCall?.message?.params?.configId, "thought_level");
        assert.equal(effortCall?.message?.params?.value, "medium");
      } finally {
        await run.close();
      }
    });

    for (const append of [true, false]) {
      it(`resumes with ${append ? "appended system instructions" : "a tagged fallback"} and sends only the delta`, async () => {
        const mcpServers = [
          { name: "vibe", command: "/bin/bridge", args: [], env: [] },
        ];
        const seen: string[] = [];
        const { run, probeFile } = fixture(
          { resume: "saved", prompt: "only the new message" },
          {
            sandboxed: true,
            get env() {
              return {
                ...process.env,
                AGY_FIXTURE_APPEND: append ? "1" : "0",
                AGY_FIXTURE_RESTORE: "1",
              };
            },
            systemContext: "Updated context.",
            mcpServers,
          },
          (event) => {
            if (event.type === "text-delta") {
              seen.push(event.text);
            }
          },
        );
        try {
          await run.start();
          assert.equal((await run.result()).status, "completed");
          const probe = readProbe(probeFile);
          assert.ok(probe[0]?.argv?.includes("--sandbox"));
          assert.ok(
            !probe[0]?.argv?.includes("--dangerously-skip-permissions"),
          );
          const open = probe.find(
            (entry) => entry.message?.method === "session/resume",
          )?.message?.params;
          assert.deepEqual(open?.mcpServers, mcpServers);
          assert.equal(
            open?._meta?.antigravity.systemPrompt.append,
            append ? "Updated context." : undefined,
          );
          const prompt = probe.find(
            (entry) => entry.message?.method === "session/prompt",
          )?.message?.params?.prompt;
          assert.deepEqual(
            prompt?.map(({ text }) => text),
            append
              ? ["only the new message"]
              : [
                  "<vibe-context-update>\nUpdated context.\n</vibe-context-update>",
                  "only the new message",
                ],
          );
          assert.doesNotMatch(seen.join(""), /restored history/);
        } finally {
          await run.close();
        }
      });
    }

    it("steers a running turn mid-flight via concurrent session/prompt", async () => {
      const { dir, probeFile, run } = fixture({ prompt: "HOLD" });
      try {
        await run.start();
        await run.say("stop counting and write DONE");
        const result = await run.result();
        assert.equal(result.status, "completed");
        assert.equal(result.message, "steered:stop counting and write DONE");
        const tail = transcriptTail(dir, "test", 20);
        assert.match(tail, /orchestrator \(mid-turn\)/);
        assert.match(tail, /stop counting and write DONE/);

        const prompts = readProbe(probeFile).filter(
          (entry) => entry.message?.method === "session/prompt",
        );
        assert.equal(prompts.length, 2);
        assert.equal(
          prompts[0]?.message?.params?.sessionId,
          prompts[1]?.message?.params?.sessionId,
        );
        assert.equal(
          prompts[1]?.message?.params?.prompt?.[0]?.text,
          "stop counting and write DONE",
        );

        await assert.rejects(run.say("too late"), { code: "conflict" });
        await assert.rejects(run.say("   "), { code: "invalid" });
      } finally {
        await run.close();
      }
    });

    it("supports multiple consecutive mid-turn steers on the same session", async () => {
      const { run } = fixture({ prompt: "HOLD_DOUBLE" });
      try {
        await run.start();
        await run.say("first steer");
        await run.say("second steer");
        const result = await run.result();
        assert.equal(result.status, "completed");
        assert.equal(result.message, "steered:second steer");
      } finally {
        await run.close();
      }
    });

    it("interrupts a running turn via session/cancel without losing the session ID", async () => {
      const { probeFile, run, threads } = fixture({ prompt: "HOLD" });
      try {
        await run.start();
        assert.equal(await run.interrupt(), true);
        const result = await run.result();
        assert.equal(result.status, "interrupted");
        assert.equal(result.threadId, threads[0]);
        const cancelled = readProbe(probeFile).find(
          (entry) => entry.message?.method === "session/cancel",
        );
        assert.equal(cancelled?.message?.params?.sessionId, threads[0]);
      } finally {
        await run.close();
      }
    });

    it("records tool updates in transcript and returns the final answer after tools", async () => {
      const { dir, run } = fixture({ prompt: "TOOL_THEN" });
      try {
        await run.start();
        const result = await run.result();
        assert.equal(result.status, "completed");
        assert.equal(result.message, "Final after tool");
        const tail = transcriptTail(dir, "test", 20);
        assert.match(tail, /echo 1 >> count\.txt/);
        assert.match(tail, /Final after tool/);
      } finally {
        await run.close();
      }
    });

    it("auto-approves session/request_permission server requests", async () => {
      const { run } = fixture({ prompt: "PERM" });
      try {
        await run.start();
        const result = await run.result();
        assert.equal(result.status, "completed");
        assert.equal(result.message, "perm:allow-all");
      } finally {
        await run.close();
      }
    });

    it("grants one permission only for this turn's attributed gateway call in sandbox mode", async () => {
      const gatewayName = "vibe012345abcdef";
      const { run, probeFile } = fixture(
        { prompt: "GATEWAY_PERM" },
        {
          sandboxed: true,
          gatewayName,
          mcpServers: [
            { name: gatewayName, command: "/bin/unused", args: [], env: [] },
          ],
          get env() {
            return { ...process.env, AGY_FIXTURE_TRANSPORT_ONLY: "1" };
          },
        },
      );
      try {
        await run.start();
        const result = await run.result();
        assert.equal(
          result.status,
          "completed",
          result.error ?? "Antigravity run failed",
        );
        assert.equal(result.message, "Gateway transport permitted");
        const probe = readProbe(probeFile);
        const reply = (id: string) =>
          probe.find(({ message }) => message?.id === id)?.message?.result;
        const cancelled = { outcome: { outcome: "cancelled" } };
        const denied = { outcome: { outcome: "selected", optionId: "deny" } };
        assert.deepEqual(reply("native-tool"), denied);
        assert.deepEqual(reply("foreign-server"), denied);
        assert.deepEqual(reply("foreign-session"), cancelled);
        assert.deepEqual(reply("allow-always-only"), denied);
        assert.deepEqual(reply("gateway-tool"), {
          outcome: { outcome: "selected", optionId: "once" },
        });
      } finally {
        await run.close();
      }
    });

    it("permits an attributed workspace read and keeps tool-result arrays and the final reply", async () => {
      const events: NativeEvent[] = [];
      const { run, dir, probeFile } = fixture(
        { prompt: "ACP_WORKSPACE_READ" },
        { sandboxed: true },
        (event) => {
          events.push(event);
        },
      );
      writeFileSync(join(dir, "workspace.txt"), "Read from the test workspace");
      try {
        await run.start();
        const result = await run.result();
        assert.equal(
          result.status,
          "completed",
          result.error ?? JSON.stringify(events),
        );
        assert.equal(result.message, "Read from the test workspace");
        assert.deepEqual(
          events.find((event) => event.type === "tool-end"),
          {
            type: "tool-end",
            callId: "native-acp-call",
            output: result.message,
            isError: false,
          },
        );
        assert.deepEqual(
          readProbe(probeFile).find(
            ({ message }) => message?.id === "native-acp-permission",
          )?.message?.result,
          { outcome: { outcome: "selected", optionId: "once" } },
        );
      } finally {
        await run.close();
      }
    });

    it("bounds an identified read to the canonical workspace", () => {
      const { dir } = fixture();
      writeFileSync(join(dir, "workspace.txt"), "synthetic");
      symlinkSync(join(dir, "workspace.txt"), join(dir, "alias.txt"));
      const read = { toolCallId: "read", kind: "read", name: "read_file" };
      const allowsRead = (path: string): boolean =>
        canPermitAntigravityWorkspaceRead({
          cwd: dir,
          announced: undefined,
          request: { ...read, rawInput: { Path: path } },
        });
      assert.equal(allowsRead("workspace.txt"), true);
      assert.equal(allowsRead("../workspace.txt"), false);
      assert.equal(allowsRead("alias.txt"), false);
      assert.equal(allowsRead("workspace.txt "), false);
      assert.equal(
        canPermitAntigravityWorkspaceRead({
          cwd: dir,
          announced: { ...read, rawInput: { Path: "../workspace.txt" } },
          request: { ...read, rawInput: { Path: "workspace.txt" } },
        }),
        false,
      );
    });

    it("rejects unknown and out-of-workspace reads and reports denied zero-text turns as failed", async () => {
      for (const prompt of ["ACP_UNKNOWN_READ", "ACP_OUTSIDE_READ"]) {
        const events: NativeEvent[] = [];
        const { run, probeFile } = fixture(
          { prompt },
          { sandboxed: true },
          (event) => {
            events.push(event);
          },
        );
        try {
          await run.start();
          const result = await run.result();
          assert.equal(result.status, "failed");
          assert.equal(result.message, "");
          assert.equal(result.error, ANTIGRAVITY_TOOL_PERMISSION_DENIED);
          assert.deepEqual(events.at(-1), {
            type: "turn-end",
            finalText: "",
            status: "failed",
            error: ANTIGRAVITY_TOOL_PERMISSION_DENIED,
          });
          assert.deepEqual(
            events.find((event) => event.type === "tool-end"),
            {
              type: "tool-end",
              callId: "native-acp-call",
              output: "Permission denied by ACP client",
              isError: true,
            },
          );
          assert.deepEqual(
            readProbe(probeFile).find(
              ({ message }) => message?.id === "native-acp-permission",
            )?.message?.result,
            { outcome: { outcome: "selected", optionId: "deny" } },
          );
        } finally {
          await run.close();
        }
      }
    });

    for (const prompt of ["ACP_COMMAND", "ACP_EDIT", "ACP_FUTURE"]) {
      it(`applies the selected sandbox to ${prompt} permissions`, async () => {
        for (const fullAccess of [false, true]) {
          const { run, dir, probeFile } = fixture(
            { prompt },
            { sandboxed: true, fullAccess },
          );
          const file = join(dir, "workspace.txt");
          writeFileSync(file, "Before");
          try {
            await run.start();
            const result = await run.result();
            const probe = readProbe(probeFile);
            assert.deepEqual(probe[0]?.argv, [
              "acp",
              fullAccess ? "--dangerously-skip-permissions" : "--sandbox",
              "--disable-telemetry",
              "--include-default-customizations=false",
            ]);
            assert.equal(result.status, fullAccess ? "completed" : "failed");
            assert.equal(
              readFileSync(file, "utf8"),
              fullAccess && prompt === "ACP_EDIT" ? "After" : "Before",
            );
            assert.deepEqual(
              probe.find(
                ({ message }) => message?.id === "native-acp-permission",
              )?.message?.result,
              {
                outcome: {
                  outcome: "selected",
                  optionId: fullAccess ? "once" : "deny",
                },
              },
            );
          } finally {
            await run.close();
          }
        }
      });
    }

    it("fails a turn that ends on a quota refusal and records the used-up window", async () => {
      const originalHome = process.env.PCV_SUBAGENTS_HOME;
      const refuse = async (model: string): Promise<void> => {
        const events: NativeEvent[] = [];
        const { run, dir } = fixture(
          { prompt: "QUOTA_REACHED", model },
          undefined,
          (event) => events.push(event),
        );
        process.env.PCV_SUBAGENTS_HOME ??= dir;
        try {
          await run.start();
          const result = await run.result();
          const reason =
            "Individual quota reached. Please upgrade your subscription to increase your limits. Resets in 167h45m26s.";
          assert.equal(result.status, "failed");
          assert.equal(result.error, reason);
          const end = events.find((event) => event.type === "turn-end");
          assert.equal(end?.status, "failed");
          assert.equal(end?.error, reason);
        } finally {
          await run.close();
        }
      };
      delete process.env.PCV_SUBAGENTS_HOME;
      try {
        await refuse(DEFAULT_ANTIGRAVITY_MODEL);
        await refuse("claude-sonnet-5-5-medium");
        const saved = parseSnapshot(
          readQuotaSnapshot(
            process.env.PCV_SUBAGENTS_HOME ?? "",
            AGY_REFUSAL_QUOTA_KEY,
          ) ?? "",
        );
        // The second refusal keeps the first source's record.
        assert.deepEqual(Object.keys(saved?.windows ?? {}).toSorted(), [
          "3p-weekly",
          "gemini-weekly",
        ]);
        const weekly = saved?.windows?.["gemini-weekly"];
        assert.equal(weekly?.used_percentage, 100);
        assert.equal(
          Math.round(Number(weekly?.resets_at) - (weekly?.refused_at ?? 0)),
          167 * 3600 + 45 * 60 + 26,
        );
      } finally {
        if (originalHome === undefined) {
          delete process.env.PCV_SUBAGENTS_HOME;
        } else {
          process.env.PCV_SUBAGENTS_HOME = originalHome;
        }
      }
    });

    it("reports a refused ACP turn as failed", async () => {
      const { run } = fixture({ prompt: "REFUSAL" });
      try {
        await run.start();
        const result = await run.result();
        assert.equal(result.status, "failed");
        assert.match(result.error ?? "", /refusal/);
      } finally {
        await run.close();
      }
    });

    it("reports JSON-RPC failures, auth errors and unexpected process exit", async () => {
      const failed = fixture({ prompt: "FAIL" });
      try {
        await failed.run.start();
        const res = await failed.run.result();
        assert.equal(res.status, "failed");
        assert.match(res.error ?? "", /model execution failed/);
      } finally {
        await failed.run.close();
      }

      const auth = fixture({ prompt: "AUTH_FAIL" });
      try {
        await auth.run.start();
        const res = await auth.run.result();
        assert.equal(res.status, "failed");
        assert.match(res.error ?? "", /agy acp --login/);
      } finally {
        await auth.run.close();
      }

      const crashed = fixture({ prompt: "CRASH" });
      try {
        await crashed.run.start();
        const res = await crashed.run.result();
        assert.equal(res.status, "failed");
        assert.match(res.error ?? "", /fatal acp crash/);
      } finally {
        await crashed.run.close();
      }
    });

    it("does not spawn after cancellation", async () => {
      const { run } = fixture({ prompt: "CRASH" });
      run.cancel();
      await run.start();
      assert.equal((await run.result()).status, "interrupted");
    });

    it("uses session/load playback to verify resumeCursor without leaking playback into live output", async () => {
      const seenText: string[] = [];
      let reconnectInfo: AntigravityReconnectInfo | undefined;
      const { dir, probeFile, run } = fixture(
        {
          resume: "session-verified-1",
          resumeCursor: "step-4",
          prompt: "follow-up question",
          history: [{ role: "assistant", content: "cross-model delta" }],
        },
        {
          sandboxed: true,
          onReconnectInfo: (info) => {
            reconnectInfo = info;
          },
        },
        (event) => {
          if (event.type === "text-delta") {
            seenText.push(event.text);
          }
        },
      );
      try {
        await run.start();
        const result = await run.result();
        assert.equal(result.status, "completed");
        assert.equal(
          result.message,
          "resumed:session-verified-1:follow-up question",
        );
        // Playback turns are captured as reconnect metadata, never emitted as live text or transcript.
        assert.doesNotMatch(seenText.join(""), /Earlier assistant answer/);
        assert.doesNotMatch(
          transcriptTail(dir, "test", 40),
          /Earlier assistant answer/,
        );
        assert.deepEqual(reconnectInfo, {
          mode: "load-playback",
          sessionId: "session-verified-1",
          replayedTurns: [
            { role: "user", content: "Earlier user question" },
            {
              role: "assistant",
              content: "Earlier assistant answer",
              messageId: "step-4",
            },
          ],
          replayedCursor: "step-4",
          historyImportMode: "embedded-resource",
        });
        assert.deepEqual(run.reconnectInfo, reconnectInfo);
        const methods = readProbe(probeFile)
          .filter((entry) => entry.kind === "in")
          .map((entry) => entry.message?.method);
        assert.deepEqual(methods, [
          "initialize",
          "session/load",
          "session/set_model",
          "session/prompt",
        ]);
      } finally {
        await run.close();
      }
    });

    it("rejects with AntigravityResumeMismatchError before inference when session/load cursor diverges", async () => {
      const { probeFile, run } = fixture(
        {
          resume: "session-diverged-1",
          resumeCursor: "step-99",
          prompt: "should not run",
        },
        {
          sandboxed: true,
          get env() {
            return { ...process.env, AGY_FIXTURE_LOAD_CURSOR: "step-4" };
          },
        },
      );
      try {
        await assert.rejects(run.start(), AntigravityResumeMismatchError);
        const methods = readProbe(probeFile)
          .filter((entry) => entry.kind === "in")
          .map((entry) => entry.message?.method);
        assert.deepEqual(methods, ["initialize", "session/load"]);
      } finally {
        await run.close();
      }
    });

    it("falls back from session/resume load hint to session/load and maps missing sessions to AntigravityResumeMismatchError", async () => {
      const recovered = fixture(
        { resume: "session-hint-1", prompt: "continue" },
        {
          sandboxed: true,
          get env() {
            return { ...process.env, AGY_FIXTURE_RESUME_LOAD_HINT: "1" };
          },
        },
      );
      try {
        await recovered.run.start();
        const result = await recovered.run.result();
        assert.equal(result.status, "completed");
        assert.equal(recovered.run.reconnectInfo?.mode, "load-playback");
        const methods = readProbe(recovered.probeFile)
          .filter((entry) => entry.kind === "in")
          .map((entry) => entry.message?.method);
        assert.deepEqual(methods, [
          "initialize",
          "session/resume",
          "session/load",
          "session/set_model",
          "session/prompt",
        ]);
      } finally {
        await recovered.run.close();
      }

      const missing = fixture(
        { resume: "session-missing-1", prompt: "continue" },
        {
          sandboxed: true,
          get env() {
            return {
              ...process.env,
              AGY_FIXTURE_RESUME_LOAD_HINT: "1",
              AGY_FIXTURE_LOAD_NOT_FOUND: "1",
            };
          },
        },
      );
      try {
        await assert.rejects(
          missing.run.start(),
          AntigravityResumeMismatchError,
        );
      } finally {
        await missing.run.close();
      }
    });

    it("supports ACP session/fork when advertised and rejects cleanly when unsupported", async () => {
      const forked = fixture(
        { prompt: "branch turn" },
        {
          sandboxed: true,
          forkFromSessionId: "session-parent-1",
          get env() {
            return { ...process.env, AGY_FIXTURE_FORK: "1" };
          },
        },
      );
      try {
        await forked.run.start();
        const result = await forked.run.result();
        assert.equal(result.status, "completed");
        assert.equal(result.threadId, "agy-forked-session-parent-1");
        assert.equal(forked.run.reconnectInfo?.mode, "fork");
      } finally {
        await forked.run.close();
      }

      const unsupported = fixture(
        { prompt: "branch turn" },
        {
          sandboxed: true,
          forkFromSessionId: "session-parent-1",
          get env() {
            return { ...process.env, AGY_FIXTURE_FORK: "0" };
          },
        },
      );
      try {
        await assert.rejects(unsupported.run.start(), { code: "conflict" });
      } finally {
        await unsupported.run.close();
      }
    });
  },
);
