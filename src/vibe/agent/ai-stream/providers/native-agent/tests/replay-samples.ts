import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import type { LanguageModelV4StreamPart } from "@ai-sdk/provider";

import {
  cacheDir,
  fileStem,
  resolveInstanceName,
  slugify,
} from "../../../testing/fetch-cache";
import { NativePartsMapper } from "../parts-mapper";
import type { NativeCli } from "../tool-name";

/** Small protocol examples used by a clean checkout. Existing captured turns
 * use their original fixture prefix and never get overwritten. */
type Turn = {
  cli: NativeCli | "api";
  answer: string;
  write?: string;
  rename?: boolean;
};

const samples = {
  "native-claude-turn": [
    { cli: "claude", write: "native-ok.txt", answer: "NATIVE_OK" },
  ],
  "native-claude-continuation": [
    { cli: "claude", answer: "ACK_ONE" },
    { cli: "claude", answer: "SAPPHIRE" },
    { cli: "claude", answer: "SAPPHIRE_THREE" },
  ],
  "native-codex-continuation": [
    { cli: "codex", answer: "CODEX_READY" },
    { cli: "codex", answer: "SOLUMBER" },
  ],
  "native-agy-continuation": [
    { cli: "agy", answer: "AGY_READY" },
    { cli: "agy", answer: "NEONFROST" },
  ],
  "native-model-switch": [
    { cli: "claude", write: "native-switch.txt", answer: "CLAUDE_START" },
    { cli: "api", answer: "", rename: true },
    { cli: "api", answer: "GLM_MIDDLE" },
    { cli: "claude", answer: "CLAUDE_RETURN" },
    { cli: "codex", answer: "SAPPHIRE" },
    { cli: "api", answer: "SAPPHIRE+CLAUDE_RETURN" },
  ],
} satisfies Record<string, Turn[]>;

const models: Record<NativeCli | "api", string> = {
  claude: "claude:claude-haiku-5-5",
  codex: "codex:gpt-6.2-sol",
  agy: "agy:gemini-4-neon-high",
  "open-code": "open-code:opencode-go/fixture",
  api: "z-ai/glm-5.3-flash",
};

function apiResponse(
  answer: string,
  rename: boolean,
): {
  type: "sse";
  url: string;
  status: number;
  headers: Record<string, string>;
  events: string[];
} {
  const delta = rename
    ? {
        tool_calls: [
          {
            index: 0,
            id: "fixture-title",
            type: "function",
            function: {
              name: "execute-tool",
              arguments: JSON.stringify({
                toolName: "rename-thread",
                callbackMode: "endLoop",
                input: { title: "Test conversation" },
              }),
            },
          },
        ],
      }
    : { content: answer };
  const chunk = {
    id: "fixture-response",
    object: "chat.completion.chunk",
    created: 1,
    model: models.api,
  };
  return {
    type: "sse",
    url: "https://example.com/chat/completions",
    status: 200,
    headers: { "content-type": "text/event-stream" },
    events: [
      `data: ${JSON.stringify({ ...chunk, choices: [{ index: 0, delta: { role: "assistant", ...delta }, finish_reason: null }] })}`,
      `data: ${JSON.stringify({ ...chunk, choices: [{ index: 0, delta: {}, finish_reason: rename ? "tool_calls" : "stop" }], usage: { prompt_tokens: 300, completion_tokens: 15, total_tokens: 315, cost: 0.00005 } })}`,
      "data: [DONE]",
    ],
  };
}

function nativeResponse(
  cli: NativeCli,
  turn: Turn,
): { type: "parts"; modelId: string; parts: LanguageModelV4StreamPart[] } {
  const mapper = new NativePartsMapper(cli);
  const parts = turn.write
    ? [
        ...mapper.push({
          type: "tool-start",
          callId: "fixture-write",
          tool: "Write",
          input: { file_path: turn.write, content: "ok" },
        }),
        ...mapper.push({
          type: "tool-end",
          callId: "fixture-write",
          output: `Created ${turn.write}`,
          isError: false,
        }),
      ]
    : [];
  parts.push(
    ...mapper.push({ type: "text-delta", blockId: "reply", text: turn.answer }),
  );
  mapper.push({
    type: "usage",
    scope: "turn",
    usage: {
      inputTokens: 14000,
      outputTokens: 80,
      cacheReadTokens: 500,
      cacheWriteTokens: 30,
    },
  });
  parts.push(
    ...mapper.push({
      type: "turn-end",
      status: "completed",
      finalText: turn.answer,
    }),
  );
  return {
    type: "parts",
    modelId: models[cli],
    parts: [{ type: "stream-start", warnings: [] }, ...parts],
  };
}

export type NativeReplayName = keyof typeof samples;

export async function nativeReplayPrefix(
  name: NativeReplayName,
  cleanups: Array<() => Promise<void>>,
): Promise<string> {
  if (existsSync(cacheDir(name))) {
    return name;
  }
  const key = `native-replay-${crypto.randomUUID()}`;
  const dir = cacheDir(key);
  mkdirSync(dir, { recursive: false });
  const sampleFiles: string[] = [];
  cleanups.push(async () => {
    if (sampleFiles.length > 0) {
      await Bun.spawn([
        "find",
        ...sampleFiles,
        "-maxdepth",
        "0",
        "-type",
        "f",
        "-delete",
      ]).exited;
    }
    // Preserve any extra ordinal written by another recorder.
    await Bun.spawn([
      "find",
      dir,
      "-maxdepth",
      "0",
      "-type",
      "d",
      "-empty",
      "-delete",
    ]).exited;
  });
  const instance = await resolveInstanceName();
  for (const [index, turn] of samples[name].entries()) {
    const stem = fileStem(instance, slugify(models[turn.cli]), index + 1);
    const fixture =
      turn.cli === "api"
        ? apiResponse(turn.answer, "rename" in turn && turn.rename === true)
        : nativeResponse(turn.cli, turn);
    const file = join(dir, `${stem}-res.json`);
    writeFileSync(file, JSON.stringify(fixture), { flag: "wx" });
    sampleFiles.push(file);
  }
  return key;
}
