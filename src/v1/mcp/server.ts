import { randomUUID } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import type { RequestHandlerExtra } from "@modelcontextprotocol/sdk/shared/protocol.js";
import type {
  CallToolResult,
  ServerNotification,
  ServerRequest,
} from "@modelcontextprotocol/sdk/types.js";
import { type WidgetData, WidgetDataSchema } from "next-vibe/core/utils/json";
import { EXECUTE_TOOL_ALIAS } from "next-vibe/execute-tool/constants";
import { TOOL_HELP_ALIAS } from "next-vibe/help-tool/constants";
import { createLogger } from "next-vibe/logger/create-logger";
import { z } from "zod";

import { describeTool, findTool, listTools } from "./catalogue";
import { Consent } from "./consent";
import { cacheDir, PACKAGE_LOCALE, settings } from "./constants";
import { runLocalTool, textAnswer, type ToolAnswer } from "./local-tools";
import { missingKeyMessage, runRemoteTool } from "./remote-tools";

const PROGRESS_MS = 10_000;
/** About 8,000 tokens. */
const MAX_RESULT_CHARS = 30_000;
const inputSchema = z.record(z.string(), WidgetDataSchema);

type CallContext = RequestHandlerExtra<ServerRequest, ServerNotification>;

/** A long text goes to a file: the client keeps every result in its context. */
function shortened(text: string): string {
  if (text.length <= MAX_RESULT_CHARS) {
    return text;
  }
  const folder = join(cacheDir(), "results");
  mkdirSync(folder, { recursive: true, mode: 0o700 });
  const path = join(folder, `${randomUUID()}.txt`);
  writeFileSync(path, text, { mode: 0o600 });
  return `${text.slice(0, MAX_RESULT_CHARS)}\n[Cut: ${String(text.length)} characters in all. The whole result is in ${path}. Filters in the input make it shorter.]`;
}

function toResult({ ok, blocks }: ToolAnswer): CallToolResult {
  return {
    content: blocks.map((block) => {
      if (block.type === "image") {
        return block;
      }
      return {
        type: "text",
        text: block.type === "text" ? shortened(block.text) : block.url,
      };
    }),
    isError: !ok,
  };
}

/** Clients give up on a silent call; many extend their limit on progress. */
function reportProgress(context: CallContext): () => void {
  const progressToken = context._meta?.progressToken;
  if (progressToken === undefined) {
    return () => undefined;
  }
  let progress = 0;
  const timer = setInterval(() => {
    progress++;
    void context
      .sendNotification({
        method: "notifications/progress",
        params: { progressToken, progress },
      })
      .catch(() => clearInterval(timer));
  }, PROGRESS_MS);
  return () => clearInterval(timer);
}

async function runPaidTool(
  tool: string,
  input: Record<string, WidgetData>,
  maxCredits: number | undefined,
  consent: Consent,
  signal: AbortSignal,
): Promise<ToolAnswer> {
  const apiKey = settings.apiKey();
  if (!apiKey) {
    return textAnswer(false, missingKeyMessage(tool));
  }
  const limit = settings.askAboveCredits();
  const run = (credits: number): ReturnType<typeof runRemoteTool> =>
    runRemoteTool({ tool, input, maxCredits: credits, apiKey, signal });
  let answer = await run(limit);
  if (answer.kind === "price") {
    const { credits } = answer;
    const yes = await consent.acceptPrice(tool, credits);
    if (yes === false) {
      return textAnswer(
        false,
        `${tool} would cost about ${String(credits)} credits and the person said no. Nothing was charged.`,
      );
    }
    if (yes === null && (maxCredits ?? 0) < credits) {
      return textAnswer(
        false,
        `${tool} costs about ${String(credits)} credits. Nothing was charged. Ask the person first. If they agree, repeat the call with maxCredits: ${String(credits)}.`,
      );
    }
    answer = await run(credits);
  }
  switch (answer.kind) {
    case "done":
      return textAnswer(
        true,
        JSON.stringify({
          result: answer.result,
          creditsCharged: answer.credits,
        }),
      );
    case "price":
      return textAnswer(
        false,
        `The price of ${tool} rose to about ${String(answer.credits)} credits meanwhile. Nothing was charged. Try again.`,
      );
    default:
      return textAnswer(false, answer.message);
  }
}

export async function startMcpServer(
  name: string,
  version: string,
): Promise<void> {
  const server = new McpServer(
    { name, version },
    {
      instructions: `Images, video, music, speech, AI agents, the browser and the desktop, behind two tools. Find a tool and its input fields with ${TOOL_HELP_ALIAS}, then run it with ${EXECUTE_TOOL_ALIAS}.`,
    },
  );
  const consent = new Consent(server.server);
  const logger = createLogger(false, PACKAGE_LOCALE);

  const dispatchers: Record<string, () => void> = {
    [TOOL_HELP_ALIAS]: () => {
      server.registerTool(
        TOOL_HELP_ALIAS,
        {
          description:
            "Find tools to make and edit images, video, music and speech, run an AI agent, control Chrome or this desktop. No input lists all; query filters; toolName returns one tool's input schema.",
          inputSchema: {
            query: z.string().optional(),
            toolName: z.string().optional(),
          },
          annotations: { readOnlyHint: true },
        },
        async ({ query, toolName }) =>
          toResult(
            toolName
              ? await describeTool(toolName)
              : textAnswer(true, await listTools(query)),
          ),
      );
    },
    [EXECUTE_TOOL_ALIAS]: () => {
      server.registerTool(
        EXECUTE_TOOL_ALIAS,
        {
          description: `Run a tool found with ${TOOL_HELP_ALIAS}. Read its input schema there first.`,
          inputSchema: {
            toolName: z.string(),
            // Any fields: the tool checks them against its own schema.
            input: z.looseObject({}).optional(),
            maxCredits: z
              .number()
              .optional()
              .describe("Only after the person agreed to a price"),
          },
          annotations: { destructiveHint: true, openWorldHint: true },
        },
        async ({ toolName, input: given, maxCredits }, context) => {
          const input = inputSchema.parse(given ?? {});
          const found = await findTool(toolName);
          if (found.kind === "none") {
            return toResult(textAnswer(false, found.message));
          }
          const done = reportProgress(context);
          try {
            if (found.kind === "remote") {
              return toResult(
                await runPaidTool(
                  found.tool.name,
                  input,
                  maxCredits,
                  consent,
                  context.signal,
                ),
              );
            }
            const refusal = await consent.refuseGroup(found.tool.group);
            return toResult(
              refusal
                ? textAnswer(false, refusal)
                : await runLocalTool(found.tool, input, logger, context.signal),
            );
          } finally {
            done();
          }
        },
      );
    },
  };
  const { default: manifest } = await import("./package");
  for (const tool of manifest.pinned ?? []) {
    dispatchers[tool]?.();
  }

  // The helper process of the browser tools would keep this one alive.
  // oxlint-disable-next-line unicorn/prefer-add-event-listener -- the MCP SDK offers only this property
  server.server.onclose = (): void => process.exit(0);
  process.stdin.once("end", () => process.exit(0));
  await server.connect(new StdioServerTransport());
}
