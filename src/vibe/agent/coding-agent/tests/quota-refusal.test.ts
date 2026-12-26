import assert from "node:assert/strict";
import { it } from "node:test";

import { OpenCodeNativeMapper } from "../../ai-stream/providers/native-agent/open-code/mapper";
import { CodingAgentProvider } from "../enum";
import { ClaudeNativeMapper } from "../providers/claude-code/native-mapper";
import { CodexNativeMapper } from "../providers/codex/native-mapper";
import { quotaRefusal, settleTurn } from "../runtime/quota-refusal";
import { StructuredRun } from "../runtime/structured-run";

// Recorded answers: agy 2026-12-23 and 2026-12-26, Codex 2026-12-19.
const GOOGLE =
  "Individual quota reached. Please upgrade your subscription to increase your limits. Resets in 167h45m26s.";
const THIRD_PARTY =
  "Third-party quota reached. Please switch to Gemini models or upgrade your subscription to increase your limits. Resets in 150h43m20s.";
const CODEX =
  "You’ve hit your usage limit. Visit https://chatgpt.com/settings/usage to purchase more credits or try again at Dec 19th, 2026 7:14 AM.";
const CLAUDE = "You've hit your limit · resets 5am (Europe/Vienna)";

it("recognizes the recorded refusals and leaves reports about quotas alone", () => {
  for (const text of [GOOGLE, THIRD_PARTY, CODEX, CLAUDE]) {
    assert.equal(quotaRefusal(text), text);
  }
  assert.equal(quotaRefusal(`Reading files.\n⚠ ${GOOGLE}`), GOOGLE);
  for (const text of [
    `The CLI printed "${GOOGLE}", so I fixed the meter.`,
    `Fixed the meter. The refusal was:\n${GOOGLE}`,
    "Quota handling is done.",
    "",
  ]) {
    assert.equal(quotaRefusal(text), undefined);
  }
  assert.deepEqual(settleTurn("interrupted", GOOGLE), {
    status: "interrupted",
  });
});

it("fails Claude Code, Codex and OpenCode turns that end on a refusal", () => {
  const claude = new ClaudeNativeMapper()
    .push(JSON.stringify({ type: "result", subtype: "success", result: CLAUDE }))
    .find((event) => event.type === "turn-end");
  assert.equal(claude?.status, "failed");
  assert.equal(claude?.error, CLAUDE);

  const mapper = new CodexNativeMapper();
  mapper.push("item/completed", {
    threadId: "t",
    item: { id: "m", type: "agentMessage", text: CODEX },
  });
  const codex = mapper
    .push("turn/completed", {
      threadId: "t",
      turn: { id: "turn", status: "completed" },
    })
    .find((event) => event.type === "turn-end");
  assert.equal(codex?.status, "failed");
  assert.equal(codex?.error, CODEX);

  const openCode = new OpenCodeNativeMapper(() => undefined);
  openCode.open("ses", "model");
  openCode.update({
    sessionId: "ses",
    update: {
      sessionUpdate: "agent_message_chunk",
      content: { type: "text", text: GOOGLE },
    },
  });
  assert.deepEqual(
    openCode.settle({
      stopReason: "end_turn",
      usage: { inputTokens: 1, outputTokens: 1 },
    }),
    { status: "failed", error: GOOGLE },
  );
});

it("fails one-shot Claude Code and OpenCode runs with the refusal as the reason", async () => {
  for (const [provider, frame, reason] of [
    [
      CodingAgentProvider.CLAUDE_CODE,
      { type: "result", subtype: "success", is_error: true, result: CLAUDE },
      CLAUDE,
    ],
    [
      CodingAgentProvider.CLAUDE_CODE,
      { type: "result", subtype: "success", result: CLAUDE },
      CLAUDE,
    ],
    [
      CodingAgentProvider.OPEN_CODE,
      { type: "error", error: { name: "APIError", data: { message: GOOGLE } } },
      GOOGLE,
    ],
    [
      CodingAgentProvider.OPEN_CODE,
      { type: "text", part: { text: GOOGLE } },
      GOOGLE,
    ],
  ] as const) {
    const run = new StructuredRun(
      {
        bin: process.execPath,
        provider,
        args: ["-e", `console.log(${JSON.stringify(JSON.stringify(frame))})`],
        progress: () => undefined,
      },
      { cwd: process.cwd(), name: "test", prompt: "" },
    );
    run.start();
    const result = await run.result();
    assert.equal(result.status, "failed");
    assert.equal(result.error, reason);
  }
});
