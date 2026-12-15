import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, it } from "node:test";

import { tool } from "ai";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { ChatMessageRole } from "../../../../chat/enum";
import type { NativeEvent } from "../../../../coding-agent/runtime/native-events";
import { createNativeCliRunner } from "../cli-runners";
import { buildNativeHistory, nativeSystemPrompt } from "../structured-history";
import { type NativeSessionRow, planNativeSync } from "../sync-plan";
import { startRunToolGateway } from "../tool-gateway";

const fakeAgy = join(
  import.meta.dirname,
  "../../../../coding-agent/tests/fake-agy.fixture.mjs",
);
const cleanup: Array<() => Promise<void> | void> = [];

afterEach(async () => {
  for (const close of cleanup.splice(0).reverse()) {
    await close();
  }
});

const probeSchema = z.object({
  argv: z.array(z.string()).optional(),
  message: z
    .object({
      id: z.union([z.number(), z.string()]).optional(),
      method: z.string().optional(),
      params: z
        .object({
          sessionId: z.string().optional(),
          modelId: z.string().optional(),
          _meta: z
            .object({
              antigravity: z.object({
                systemPrompt: z.object({ append: z.string() }),
              }),
            })
            .optional(),
          mcpServers: z.array(z.object({ name: z.string() })).optional(),
          prompt: z.array(z.json()).optional(),
        })
        .optional(),
      result: z.json().optional(),
    })
    .optional(),
});

function fakeCli(embedded = true) {
  const dir = mkdtempSync(join(tmpdir(), "vibe-agy-test-"));
  cleanup.push(() => {
    assert.equal(spawnSync("find", [dir, "-delete"]).status, 0);
  });
  const bin = join(dir, "agy");
  const probeFile = join(dir, "probe.jsonl");
  writeFileSync(
    bin,
    [
      "#!/bin/sh",
      `export AGY_PROBE_FILE="${probeFile}"`,
      "export AGY_FIXTURE_APPEND=1 AGY_FIXTURE_RESTORE=1",
      `export AGY_FIXTURE_EMBEDDED=${embedded ? "1" : "0"}`,
      `exec node "${fakeAgy}" "$@"`,
      "",
    ].join("\n"),
    { mode: 0o700 },
  );
  const previous = process.env.PCV_AGY_BIN;
  process.env.PCV_AGY_BIN = bin;
  cleanup.push(() => {
    if (previous === undefined) {
      delete process.env.PCV_AGY_BIN;
    } else {
      process.env.PCV_AGY_BIN = previous;
    }
  });
  return {
    dir,
    probe: () =>
      readFileSync(probeFile, "utf8")
        .trim()
        .split("\n")
        .map((line) => probeSchema.parse(JSON.parse(line))),
  };
}

const neon = "gemini-4-neon-high";
const sonnet = "claude-sonnet-5-5";
const noAttachment = (): string => "";

type TestRow = Parameters<typeof buildNativeHistory>[0][number] & {
  id: string;
};

function row(id: string, role: ChatMessageRole, content: string): TestRow {
  return { id, role, content, metadata: null };
}

async function runCli(options: Parameters<typeof createNativeCliRunner>[0]) {
  const run = createNativeCliRunner(options);
  try {
    await run.start();
    return await run.result();
  } finally {
    await run.close();
  }
}

describe(
  "native Antigravity wire requests",
  { skip: process.platform === "win32" },
  () => {
    it("sends a separate system prompt, earlier role turns and current user on seed, resume and model changes", async () => {
      const { dir, probe } = fakeCli();
      let read = 0;
      const events: NativeEvent[] = [];

      async function turn(
        chain: readonly TestRow[],
        previous: NativeSessionRow | null,
        model: string,
        system: string,
      ) {
        const plan = planNativeSync({
          row: previous,
          chainMessageIds: chain.map(({ id }) => id),
          cli: "agy",
          model,
          workspace: dir,
          compactionGeneration: null,
        });
        const context = await buildNativeHistory(
          plan.kind === "resume" ? chain.slice(plan.deltaFrom) : chain,
          noAttachment,
        );
        const instructions = nativeSystemPrompt([
          { role: "system", content: system },
          { role: "user", content: [{ type: "text", text: context.prompt }] },
        ]);
        const result = await runCli({
          cli: "agy",
          model,
          ...context,
          system: instructions,
          workspace: dir,
          runDir: dir,
          resumeSessionId: plan.kind === "resume" ? plan.sessionId : undefined,
          onEvent: (event) => events.push(event),
        });
        const requests = probe().slice(read);
        assert.equal(
          result.status,
          "completed",
          result.error ?? "Antigravity run failed",
        );
        read += requests.length;
        const open = requests.find(({ message }) =>
          ["session/new", "session/resume"].includes(message?.method ?? ""),
        )?.message;
        assert.ok(
          open?.params?._meta?.antigravity.systemPrompt.append.startsWith(
            instructions,
          ),
        );
        const selectedModel = requests.find(
          ({ message }) => message?.method === "session/set_model",
        )?.message?.params?.modelId;
        assert.equal(selectedModel, model);
        const prompt = requests.find(
          ({ message }) => message?.method === "session/prompt",
        )?.message?.params?.prompt;
        return { result, open, prompt };
      }

      const question = row("u1", ChatMessageRole.USER, "Previous API question");
      const answer = row(
        "a1",
        ChatMessageRole.ASSISTANT,
        "Previous API answer",
      );
      const first = row("u2", ChatMessageRole.USER, "First native question");
      const firstAnswer = row(
        "a2",
        ChatMessageRole.ASSISTANT,
        "First native answer",
      );
      const next = row("u3", ChatMessageRole.USER, "Next native question");
      const nextAnswer = row(
        "a3",
        ChatMessageRole.ASSISTANT,
        "Next native answer",
      );
      const intervening = row(
        "u4",
        ChatMessageRole.USER,
        "Another API question",
      );
      const interveningAnswer = row(
        "a4",
        ChatMessageRole.ASSISTANT,
        "Another API answer",
      );
      const returned = row("u5", ChatMessageRole.USER, "Return to Antigravity");
      const returnedAnswer = row(
        "a5",
        ChatMessageRole.ASSISTANT,
        "Returned native answer",
      );
      const changed = row(
        "u6",
        ChatMessageRole.USER,
        "Question for the changed model",
      );

      const resource = (...rows: TestRow[]) => ({
        type: "resource",
        resource: {
          uri: "vibe://history/previous-turns.json",
          mimeType: "application/json",
          text: JSON.stringify(
            rows.map(({ role, content }) => ({ role, content })),
          ),
        },
      });
      const text = ({ content }: TestRow) => ({ type: "text", text: content });

      const initial = [question, answer, first];
      const seeded = await turn(initial, null, neon, "Initial system");
      assert.equal(seeded.open?.method, "session/new");
      assert.deepEqual(seeded.prompt, [
        resource(question, answer),
        text(first),
      ]);

      const checkpoint: NativeSessionRow = {
        sessionId: seeded.result.threadId,
        cli: "agy",
        model: neon,
        workspace: dir,
        headMessageId: firstAnswer.id,
        compactionGeneration: null,
        status: "idle",
      };
      const continued = [...initial, firstAnswer, next];
      const resumed = await turn(continued, checkpoint, neon, "Updated system");
      assert.equal(resumed.open?.method, "session/resume");
      assert.equal(resumed.open?.params?.sessionId, checkpoint.sessionId);
      assert.deepEqual(resumed.prompt, [text(next)]);

      const mixed = [
        ...continued,
        nextAnswer,
        intervening,
        interveningAnswer,
        returned,
      ];
      const mixedResume = await turn(
        mixed,
        { ...checkpoint, headMessageId: nextAnswer.id },
        neon,
        "System after the API turns",
      );
      assert.equal(mixedResume.open?.method, "session/resume");
      assert.equal(mixedResume.open?.params?.sessionId, checkpoint.sessionId);
      assert.deepEqual(mixedResume.prompt, [
        resource(intervening, interveningAnswer),
        text(returned),
      ]);

      const switched = await turn(
        [...mixed, returnedAnswer, changed],
        { ...checkpoint, headMessageId: returnedAnswer.id },
        sonnet,
        "System for the changed model",
      );
      assert.equal(switched.open?.method, "session/new");
      assert.notEqual(switched.result.threadId, checkpoint.sessionId);
      assert.deepEqual(switched.prompt, [
        resource(...mixed, returnedAnswer),
        text(changed),
      ]);
      assert.ok(
        !events.some(
          (event) =>
            event.type === "text-delta" && event.text === "restored history",
        ),
      );
      assert.deepEqual(probe()[0]?.argv, [
        "acp",
        "--sandbox",
        "--disable-telemetry",
        "--include-default-customizations=false",
      ]);
    });

    it("fails before opening a session when ACP cannot carry the history", async () => {
      const { dir, probe } = fakeCli(false);
      const result = await runCli({
        cli: "agy",
        model: neon,
        prompt: "Current question",
        history: [{ role: "assistant", content: "Earlier answer" }],
        system: "Instructions",
        workspace: dir,
        runDir: dir,
        onEvent: () => undefined,
      });
      assert.equal(result.status, "failed");
      assert.equal(
        result.error,
        "Antigravity does not support embedded conversation context.",
      );
      assert.deepEqual(
        probe().flatMap(({ message }) => message?.method ?? []),
        ["initialize"],
      );
    });

    it("allows one transport request for the registered run gateway while denying native and unrelated permissions", async () => {
      const { dir, probe } = fakeCli();
      const noop = (): void => undefined;
      const logger: EndpointLogger = {
        error: noop,
        info: noop,
        warn: noop,
        debug: noop,
        vibe: noop,
        isDebugEnabled: false,
      };
      const calls: string[] = [];
      const gateway = await startRunToolGateway({
        runDir: dir,
        logger,
        tools: {
          echo: tool({
            description: "Echo the test message",
            inputSchema: z.object({ message: z.string() }),
          }),
        },
        call: ({ name, arguments: args }) => {
          calls.push(name);
          return Promise.resolve({
            content: [{ type: "text", text: String(args.message) }],
          });
        },
      });
      assert(gateway.success, gateway.message ?? "Gateway setup failed");
      cleanup.push(gateway.data.close);
      const events: NativeEvent[] = [];
      const result = await runCli({
        cli: "agy",
        model: neon,
        prompt: "GATEWAY_PERM",
        system: "Instructions",
        workspace: dir,
        runDir: dir,
        mcpServers: [gateway.data.mcpServer],
        onEvent: (event) => events.push(event),
      });
      assert.equal(
        result.status,
        "completed",
        result.error ?? "Antigravity run failed",
      );
      assert("message" in result);
      assert.equal(result.message, "through ACP");
      assert.deepEqual(calls, ["echo"]);
      assert.deepEqual(
        events.filter(
          ({ type }) => type === "tool-start" || type === "tool-end",
        ),
        [],
      );
      const requests = probe();
      for (const id of ["native-tool", "foreign-server", "allow-always-only"]) {
        assert.deepEqual(
          requests.find(({ message }) => message?.id === id)?.message?.result,
          { outcome: { outcome: "selected", optionId: "deny" } },
        );
      }
      assert.deepEqual(
        requests.find(({ message }) => message?.id === "foreign-session")
          ?.message?.result,
        { outcome: { outcome: "cancelled" } },
      );
      assert.deepEqual(
        requests.find(({ message }) => message?.id === "gateway-tool")?.message
          ?.result,
        { outcome: { outcome: "selected", optionId: "once" } },
      );
    });
  },
);

it("keeps a completed tool result in history when the current user row is empty or absent", async () => {
  const completed: TestRow = {
    id: "tool",
    role: ChatMessageRole.TOOL,
    content: null,
    metadata: {
      toolCall: {
        toolCallId: "tool-1",
        toolName: "echo",
        args: { message: "a" },
        result: "tool output",
      },
    },
  };
  for (const rows of [
    [completed],
    [completed, row("empty", ChatMessageRole.USER, "")],
  ]) {
    assert.deepEqual(await buildNativeHistory(rows, noAttachment), {
      prompt: "Continue from the last turn.",
      history: [
        { role: "assistant", content: '[Tool call echo] {"message":"a"}' },
        { role: "user", content: "[Tool result echo] tool output" },
      ],
    });
  }
});
