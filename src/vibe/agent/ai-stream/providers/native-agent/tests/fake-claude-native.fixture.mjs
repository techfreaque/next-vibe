/// <reference types="node" />
// @ts-check
// Fake `claude -p --output-format stream-json --include-partial-messages` for the native agent provider tests.
// Reads the prompt from stdin, echoes what it got, runs one fake Bash tool and reports usage and cost.
// Prompt "HOLD" never ends (cancel tests); prompt "FAIL" ends with an error result, "LIMIT" with a used-up quota.
import { randomUUID } from "node:crypto";
import {
  appendFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import process from "node:process";
import { createInterface } from "node:readline";

import { z } from "zod";

/** @typedef {import("../codex/protocol").JsonObject} JsonObject */

const transcriptEntrySchema = z.intersection(
  z.record(z.string(), z.json()),
  z.object({ uuid: z.string().optional() }),
);

const args = process.argv.slice(2);
/** @param {string} flag */
const after = (flag) => {
  const index = args.indexOf(flag);
  return index < 0 ? undefined : args[index + 1];
};
const session = after(args.includes("--resume") ? "--resume" : "--session-id");
const configDir = process.env.CLAUDE_CONFIG_DIR;
const transcript =
  configDir &&
  join(
    configDir,
    "projects",
    process.cwd().replace(/[^a-zA-Z0-9]/g, "-"),
    `${session}.jsonl`,
  );
const previous =
  transcript && existsSync(transcript)
    ? readFileSync(transcript, "utf8")
        .trimEnd()
        .split("\n")
        .map((line) => {
          let entry;
          try {
            entry = transcriptEntrySchema.safeParse(JSON.parse(line));
          } catch {
            process.stderr.write(
              "Invalid JSON in the Claude fixture transcript.\n",
            );
            process.exit(2);
          }
          if (!entry.success) {
            process.stderr.write(
              "Invalid entry in the Claude fixture transcript.\n",
            );
            process.exit(2);
          }
          return entry.data;
        })
    : [];
const cursor = process.env.FAKE_CLAUDE_RECORD_SESSION ? randomUUID() : "a2";
// The supervised run (supervision/claude-run.ts) talks `--input-format
// stream-json`: the prompt is the first user frame and stdin stays open for
// steering. Since 2026-12-14 this fixture still read stdin to EOF with a
// blocking readFileSync(0), which failed (EAGAIN on the non-blocking pipe)
// or waited forever, so every fake-claude test failed. Plain `-p` runs
// still pass the prompt as all of stdin.
const userFrameSchema = z.object({
  type: z.literal("user"),
  message: z.object({ content: z.string() }),
});
/** @returns {Promise<string>} */
const readPrompt = async () => {
  if (!args.includes("--input-format")) {
    /** @type {Buffer[]} */
    const chunks = [];
    for await (const chunk of process.stdin) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }
    return Buffer.concat(chunks).toString("utf-8");
  }
  const reader = createInterface({ input: process.stdin });
  for await (const line of reader) {
    const frame = userFrameSchema.safeParse(JSON.parse(line));
    if (frame.success) {
      reader.close();
      process.stdin.pause();
      return frame.data.message.content;
    }
  }
  return "";
};
/** @param {string} type @param {JsonObject} fields */
const write = (type, fields) =>
  process.stdout.write(
    `${JSON.stringify({ type, session_id: session, ...fields })}\n`,
  );
/** @param {JsonObject} event */
const streamEvent = (event) => write("stream_event", { event });
const usage = {
  input_tokens: 10,
  output_tokens: 5,
  cache_read_input_tokens: 100,
  cache_creation_input_tokens: 20,
  cache_creation: { ephemeral_1h_input_tokens: 20 },
};

/** @param {string} prompt @param {string} answer */
const saveTranscript = (prompt, answer) => {
  if (!process.env.FAKE_CLAUDE_RECORD_SESSION || !transcript) {
    return;
  }
  mkdirSync(dirname(transcript), { recursive: true });
  const base = { sessionId: session, timestamp: new Date().toISOString() };
  const user = {
    ...base,
    type: "user",
    uuid: randomUUID(),
    parentUuid: previous.at(-1)?.uuid ?? null,
    message: { role: "user", content: prompt },
  };
  const assistant = {
    ...base,
    type: "assistant",
    uuid: cursor,
    parentUuid: user.uuid,
    message: { role: "assistant", content: answer },
  };
  appendFileSync(
    transcript,
    `${JSON.stringify(user)}\n${JSON.stringify(assistant)}\n`,
  );
};

/** @param {string} prompt */
const run = (prompt) => {
  // The state of the turn precedes what the person wrote.
  const asked = prompt.split("</system-reminder>\n\n").at(-1);
  const systemFile = after("--append-system-prompt-file");
  if (!systemFile) {
    process.stderr.write("The Claude fixture requires a system prompt file.\n");
    process.exit(2);
  }
  const system = readFileSync(systemFile, "utf-8");
  if (process.env.FAKE_CLAUDE_ARGS_OUT) {
    writeFileSync(
      process.env.FAKE_CLAUDE_ARGS_OUT,
      JSON.stringify({ args, prompt, system, cwd: process.cwd(), previous }),
    );
  }
  write("system", { subtype: "init", model: after("--model") });
  streamEvent({ type: "message_start" });
  streamEvent({
    type: "content_block_start",
    index: 0,
    content_block: { type: "text" },
  });
  streamEvent({
    type: "content_block_delta",
    index: 0,
    delta: { type: "text_delta", text: "Running ls." },
  });
  streamEvent({ type: "content_block_stop", index: 0 });
  write("assistant", {
    uuid: "a1",
    message: {
      id: "m1",
      content: [
        { type: "text", text: "Running ls." },
        { type: "tool_use", id: "tu1", name: "Bash", input: { command: "ls" } },
      ],
      usage,
    },
  });
  if (asked === "HOLD") {
    setInterval(() => undefined, 500);
  } else {
    write("user", {
      uuid: "u1",
      message: {
        content: [
          {
            type: "tool_result",
            tool_use_id: "tu1",
            content: "file.txt",
            is_error: false,
          },
        ],
      },
    });
    if (asked === "LIMIT") {
      const refusal = "You've hit your session limit · resets 8pm";
      saveTranscript(prompt, refusal);
      write("assistant", {
        uuid: cursor,
        message: { id: "m2", content: [{ type: "text", text: refusal }] },
      });
      write("result", {
        subtype: "success",
        is_error: true,
        result: refusal,
        total_cost_usd: 0.25,
      });
    } else if (asked === "FAIL") {
      write("result", {
        subtype: "error_max_budget_usd",
        is_error: true,
        result: "Budget exceeded",
        total_cost_usd: 0.5,
      });
    } else {
      streamEvent({ type: "message_start" });
      streamEvent({
        type: "content_block_start",
        index: 0,
        content_block: { type: "text" },
      });
      streamEvent({
        type: "content_block_delta",
        index: 0,
        delta: { type: "text_delta", text: `Got: ${prompt.length}` },
      });
      streamEvent({ type: "content_block_stop", index: 0 });
      saveTranscript(prompt, `Got: ${prompt.length}`);
      write("assistant", {
        uuid: cursor,
        message: {
          id: "m2",
          content: [{ type: "text", text: `Got: ${prompt.length}` }],
          usage,
        },
      });
      write("result", {
        subtype: "success",
        is_error: false,
        result: `Got: ${prompt.length}`,
        total_cost_usd: 0.25,
        usage: { ...usage, input_tokens: 20, output_tokens: 10 },
      });
    }
  }
};
void readPrompt().then(run);
