/**
 * MiniMax writes tool calls in its own markup. A host that leaves them in the
 * content made the person read the markup while nothing ran. The shapes are
 * stored answers of Atlas, 2026-12-28 and 29.
 */

import { describe, expect, it } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";
import { z } from "zod";

import { withBufferedToolCalls } from "./tool-call-delta-buffer";

const logger = createEndpointLogger(false, defaultLocale);
const M = "]<]minimax[>[";

const requestBody = JSON.stringify({
  tools: [
    {
      type: "function",
      function: {
        name: "execute-tool",
        parameters: {
          type: "object",
          properties: {
            toolName: { type: "string" },
            input: { type: "object" },
            callbackMode: { type: "string" },
          },
        },
      },
    },
    {
      type: "function",
      function: {
        name: "cortex-exec",
        parameters: {
          type: "object",
          properties: {
            command: { type: "string" },
            timeoutMs: { type: "number" },
          },
        },
      },
    },
  ],
});

const chunkSchema = z.object({
  choices: z.array(
    z.object({
      finish_reason: z.string().nullish(),
      delta: z
        .object({
          content: z.string().nullish(),
          tool_calls: z
            .array(
              z.object({
                function: z.object({ name: z.string(), arguments: z.string() }),
              }),
            )
            .optional(),
        })
        .optional(),
    }),
  ),
});

async function read(
  parts: string[],
  body: string | null = requestBody,
): Promise<{
  text: string;
  calls: Array<[string, z.infer<z.ZodJSONSchema>]>;
  finish: string[];
}> {
  const events = [
    ...parts.map((content) => ({ choices: [{ delta: { content } }] })),
    { choices: [{ delta: {}, finish_reason: "stop" }] },
  ];
  const sse = `${events.map((event) => `data: ${JSON.stringify(event)}\n\n`).join("")}data: [DONE]\n\n`;
  const response = withBufferedToolCalls(
    new Response(sse, { headers: { "content-type": "text/event-stream" } }),
    { provider: "OpenRouter", logger, requestBody: body },
  );
  let text = "";
  const calls: Array<[string, z.infer<z.ZodJSONSchema>]> = [];
  const finish: string[] = [];
  for (const line of (await response.text()).split("\n")) {
    if (!line.startsWith("data: {")) {
      continue;
    }
    const choice = chunkSchema.parse(JSON.parse(line.slice(6))).choices[0];
    text += choice?.delta?.content ?? "";
    for (const call of choice?.delta?.tool_calls ?? []) {
      calls.push([
        call.function.name,
        z.json().parse(JSON.parse(call.function.arguments)),
      ]);
    }
    if (choice?.finish_reason) {
      finish.push(choice.finish_reason);
    }
  }
  return { text, calls, finish };
}

/** Whole, cut in two at every point, and one character at a time. */
function everyCut(answer: string): string[][] {
  return [
    [answer],
    ...Array.from({ length: answer.length - 1 }, (unused, i) => [
      answer.slice(0, i + 1),
      answer.slice(i + 1),
    ]),
    [...answer],
  ];
}

const twoCalls = `${M}<tool_call>\n${M}<invoke name="execute-tool">${M}<input>${M}<toolName>favorites${M}</toolName>${M}</input>${M}<toolName>tool-help${M}</toolName>${M}</invoke>\n${M}<invoke name="cortex-exec">${M}<command>echo "<a>" > x.html${M}</command>${M}<timeoutMs>5000${M}</timeoutMs>${M}</invoke>\n${M}</tool_call>`;

const openerBeforeMarker = `Hi!\n\n<invoke name="execute-tool">${M}<callbackMode>endLoop${M}</callbackMode>${M}<input>${M}<title>A quick hello${M}</title>${M}</input>${M}<toolName>rename-thread${M}</toolName>${M}</invoke>\n${M}</tool_call>`;

describe("MiniMax markup left in the answer text", () => {
  it("runs the calls and shows none of the markup, at every cut", async () => {
    for (const parts of everyCut(`Looking.${twoCalls}`)) {
      expect(await read(parts)).toEqual({
        text: "Looking.",
        calls: [
          [
            "execute-tool",
            { input: { toolName: "favorites" }, toolName: "tool-help" },
          ],
          [
            "cortex-exec",
            { command: 'echo "<a>" > x.html', timeoutMs: 5000 },
          ],
        ],
        finish: ["tool_calls"],
      });
    }
  });

  it("reads a call whose first tag lost the marker, at every cut", async () => {
    for (const parts of everyCut(openerBeforeMarker)) {
      expect(await read(parts)).toEqual({
        text: "Hi!\n\n",
        calls: [
          [
            "execute-tool",
            {
              callbackMode: "endLoop",
              input: { title: "A quick hello" },
              toolName: "rename-thread",
            },
          ],
        ],
        finish: ["tool_calls"],
      });
    }
  });

  it("reads a call tag that lost the marker behind <tool_call>", async () => {
    const answer = `${M}<tool_call>\n<invoke name="cortex-exec">${M}<command>ls${M}</command>${M}</invoke>\n${M}</tool_call>`;
    for (const parts of everyCut(answer)) {
      expect((await read(parts)).calls).toEqual([
        ["cortex-exec", { command: "ls" }],
      ]);
    }
  });

  it("hides a block that holds no call", async () => {
    for (const parts of everyCut(
      `${M}<tool_call>\n${M}</invoke\n${M}</tool_call>`,
    )) {
      expect(await read(parts)).toEqual({
        text: "",
        calls: [],
        finish: ["stop"],
      });
    }
  });

  it("leaves other text alone, at every cut", async () => {
    for (const answer of [
      'Use <invoke name="x"> or <tool_call> when a < b [1].',
      `The marker is \`${M}<tool_call>\`.`,
      `\`\`\`\n${M}<tool_call>\n\`\`\``,
      "ends in <tool_",
    ]) {
      for (const parts of everyCut(answer)) {
        expect(await read(parts)).toEqual({
          text: answer,
          calls: [],
          finish: ["stop"],
        });
      }
    }
  });

  it("changes nothing for a request without tools", async () => {
    expect(await read([twoCalls], null)).toEqual({
      text: twoCalls,
      calls: [],
      finish: ["stop"],
    });
  });
});
