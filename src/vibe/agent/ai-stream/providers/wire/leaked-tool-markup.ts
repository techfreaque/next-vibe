/**
 * Tool calls a host left in the answer text of a native-tool stream.
 *
 * MiniMax writes every tag of a call behind its own marker:
 * `]<]minimax[>[<tool_call>\n]<]minimax[>[<invoke name="x">]<]minimax[>[<path>/a`.
 * A host that does not read it sends it as content with finish `stop`, so the
 * person saw the markup and nothing ran (Atlas 2026-12-28, 46 answers).
 * The marker cannot be normal prose, and it delimits the tags: a value may hold
 * any `<` without being read as markup.
 */

import "server-only";

import type { JSONValue } from "ai";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { isJsonObject, parseJsonObject, sseEventData } from "./sse-events";

const MARKER = "]<]minimax[>[";
const OPENER = String.raw`(?:<tool_call>|<invoke\s+name="[^"<>\n]{1,128}">)\s*`;
const BLOCK_START = new RegExp(`((?:${OPENER})*)\\]<\\]minimax\\[>\\[`, "g");
const LEADING_OPENERS = new RegExp(`^(?:${OPENER})*`);
const ONE_OPENER = new RegExp(OPENER, "g");
const PARTIAL_INVOKE =
  /^<invoke\s+(?:n(?:a(?:m(?:e(?:=(?:"[^"<>\n]{0,128}"?)?)?)?)?)?)?$/;
const FIRST_TAGS = ["<tool_call>", "<invoke "];
const BLOCK_END = `${MARKER}</tool_call>`;
/** Longest run of openers before the first marker that is still held back. */
const MAX_OPENER_CHARS = 400;

interface ToolSchema {
  type?: string | string[];
  properties?: Record<string, ToolSchema>;
  items?: ToolSchema;
}

const toolSchema: z.ZodType<ToolSchema> = z.lazy(() =>
  z.looseObject({
    type: z
      .union([z.string(), z.array(z.string())])
      .optional()
      .catch(undefined),
    properties: z.record(z.string(), toolSchema).optional().catch(undefined),
    items: toolSchema.optional().catch(undefined),
  }),
);

const requestToolsSchema = z.object({
  tools: z
    .array(
      z.object({
        function: z.object({
          name: z.string(),
          parameters: toolSchema.optional().catch(undefined),
        }),
      }),
    )
    .min(1),
});

export type OfferedTools = ReadonlyMap<string, ToolSchema | undefined>;

/** The tools of a chat-completion request body; null when it offers none. */
export function offeredTools(
  body: BodyInit | null | undefined,
): OfferedTools | null {
  if (typeof body !== "string" || !body.includes('"tools"')) {
    return null;
  }
  const parsed = requestToolsSchema.safeParse(parseJsonObject(body));
  return parsed.success
    ? new Map(
        parsed.data.tools.map((tool) => [
          tool.function.name,
          tool.function.parameters,
        ]),
      )
    : null;
}

interface Element {
  readonly key: string;
  text: string;
  readonly children: Element[];
}

interface MarkupCall {
  readonly name: string;
  readonly arguments: { [key: string]: JSONValue };
}

function elementValue(
  element: Element,
  schema: ToolSchema | undefined,
): JSONValue {
  const { children, text } = element;
  if (children.length > 0) {
    return children.every((child) => child.key === "item")
      ? children.map((child) => elementValue(child, schema?.items))
      : elementObject(children, schema);
  }
  const type = Array.isArray(schema?.type) ? schema.type[0] : schema?.type;
  if (type !== undefined && type !== "string") {
    try {
      return z.json().parse(JSON.parse(text));
    } catch {
      return text;
    }
  }
  return text;
}

function elementObject(
  children: Element[],
  schema: ToolSchema | undefined,
): { [key: string]: JSONValue } {
  return Object.fromEntries(
    children.map((child) => [
      child.key,
      elementValue(child, schema?.properties?.[child.key]),
    ]),
  );
}

/** The complete `<invoke>` calls of one block; an unclosed one never runs. */
function readCalls(block: string, tools: OfferedTools): MarkupCall[] {
  // An opening tag can lack its own marker (before the first one, or right
  // behind `<tool_call>`), so openers also separate tags.
  const segments = block
    .split(MARKER)
    .flatMap((segment) => [
      ...(LEADING_OPENERS.exec(segment)?.[0].match(ONE_OPENER) ?? []),
      segment.replace(LEADING_OPENERS, ""),
    ]);
  const calls: MarkupCall[] = [];
  const open: Element[] = [];
  for (const segment of segments) {
    const tag = /^<(\/?)([\w.:-]+)(?:\s+name="([^"]*)")?\s*>?/.exec(segment);
    if (!tag) {
      continue;
    }
    const [whole, closing, key, name] = tag;
    if (key === "tool_call") {
      open.length = 0;
    } else if (key === "invoke" && !closing) {
      open.length = 0;
      if (name) {
        open.push({ key: name, text: "", children: [] });
      }
    } else if (key === "invoke") {
      const call = open[0];
      if (call) {
        calls.push({
          name: call.key,
          arguments: elementObject(call.children, tools.get(call.key)),
        });
      }
      open.length = 0;
    } else if (closing) {
      if (open.length > 1 && open.at(-1)?.key === key) {
        open.pop();
      }
    } else if (open.length > 0) {
      const element = { key, text: segment.slice(whole.length), children: [] };
      open.at(-1)?.children.push(element);
      open.push(element);
    }
  }
  return calls;
}

/** `tail` can still grow into the start of a block. */
function mayStartBlock(tail: string): boolean {
  const rest = tail.replace(LEADING_OPENERS, "");
  return (
    MARKER.startsWith(rest) ||
    FIRST_TAGS.some((tag) => tag.startsWith(rest)) ||
    PARTIAL_INVOKE.test(rest)
  );
}

/** Code the model shows is text, also when it shows this markup. */
function isQuoted(before: string): boolean {
  return before.endsWith("`") || before.split("```").length % 2 === 0;
}

class MarkupReader {
  private held = "";
  private answer = "";
  private inBlock = false;
  calls = 0;

  constructor(
    private readonly tools: OfferedTools,
    private readonly logger: EndpointLogger,
  ) {}

  get holding(): boolean {
    return this.held !== "";
  }

  /** What of the text so far is the answer, and the calls now complete. */
  read(content: string, final: boolean): { text: string; calls: MarkupCall[] } {
    this.held += content;
    let text = "";
    const calls: MarkupCall[] = [];
    const release = (end: number): void => {
      const released = this.held.slice(0, end);
      text += released;
      this.answer += released;
      this.held = this.held.slice(end);
    };
    while (this.held !== "") {
      if (this.inBlock) {
        const closeAt = this.held.indexOf(BLOCK_END);
        if (closeAt < 0 && !final) {
          break;
        }
        const end = closeAt < 0 ? this.held.length : closeAt + BLOCK_END.length;
        const block = this.held.slice(0, end);
        const found = readCalls(block, this.tools);
        if (found.length > 0) {
          this.logger.info("[PromptTools] Read tool calls left in the text", {
            tools: found.map((call) => call.name),
          });
        } else {
          this.logger.warn("[PromptTools] Unreadable tool-call markup hidden", {
            chars: block.length,
            closed: closeAt >= 0,
          });
        }
        calls.push(...found);
        this.calls += found.length;
        this.held = this.held.slice(end);
        this.inBlock = false;
        continue;
      }
      BLOCK_START.lastIndex = 0;
      const start = BLOCK_START.exec(this.held);
      if (start) {
        const next = this.held.slice(start.index + start[0].length);
        const opens =
          start[1] !== "" || FIRST_TAGS.some((tag) => next.startsWith(tag));
        const undecided =
          !opens && !final && FIRST_TAGS.some((tag) => tag.startsWith(next));
        if (
          (!opens && !undecided) ||
          isQuoted(this.answer + this.held.slice(0, start.index))
        ) {
          release(start.index + start[0].length);
          continue;
        }
        release(start.index);
        if (undecided) {
          break;
        }
        this.inBlock = true;
        continue;
      }
      let keepFrom = this.held.length;
      if (!final) {
        const from = Math.max(0, this.held.length - MAX_OPENER_CHARS);
        for (let i = from; i < this.held.length; i++) {
          const char = this.held[i];
          if (
            (char === "<" || char === "]") &&
            mayStartBlock(this.held.slice(i))
          ) {
            keepFrom = i;
            break;
          }
        }
      }
      release(keepFrom);
      break;
    }
    return { text, calls };
  }
}

/** Indexes far above any the host counts its own calls with. */
const FIRST_MARKUP_CALL_INDEX = 1000;

/**
 * Rewrites the SSE events of one response so that marked-up calls arrive as
 * `tool_calls` deltas, which every later step already reads.
 */
export async function* readMarkupToolCalls(
  events: AsyncGenerator<string>,
  tools: OfferedTools | null,
  logger: EndpointLogger,
): AsyncGenerator<string> {
  if (!tools) {
    yield* events;
    return;
  }
  const reader = new MarkupReader(tools, logger);
  let index = FIRST_MARKUP_CALL_INDEX;
  const toolDeltas = (calls: MarkupCall[]): JSONValue[] =>
    calls.map((call) => ({
      index: index++,
      id: `call_${crypto.randomUUID()}`,
      type: "function",
      function: {
        name: call.name,
        arguments: JSON.stringify(call.arguments),
      },
    }));
  function* rest(): Generator<string> {
    const { text, calls } = reader.read("", true);
    if (text === "" && calls.length === 0) {
      return;
    }
    const delta = {
      content: text,
      ...(calls.length > 0 && { tool_calls: toolDeltas(calls) }),
    };
    yield `data: ${JSON.stringify({ choices: [{ index: 0, delta }] })}\n\n`;
  }

  for await (const raw of events) {
    const data = sseEventData(raw);
    if (data === "[DONE]") {
      yield* rest();
      yield raw;
      continue;
    }
    const chunk = data === "" ? null : parseJsonObject(data);
    const choices = chunk?.["choices"];
    const choice = Array.isArray(choices) ? choices[0] : undefined;
    if (!isJsonObject(choice)) {
      yield raw;
      continue;
    }
    const delta = isJsonObject(choice["delta"]) ? choice["delta"] : {};
    const content =
      typeof delta["content"] === "string" ? delta["content"] : "";
    const finish = choice["finish_reason"];
    const finishing = typeof finish === "string" && finish !== "";
    // Most chunks cannot touch any markup and stay byte for byte.
    if (!finishing && !reader.holding && !/[<\]]/.test(content)) {
      reader.read(content, false);
      yield raw;
      continue;
    }
    const { text, calls } = reader.read(content, finishing);
    const native = Array.isArray(delta["tool_calls"])
      ? delta["tool_calls"]
      : [];
    const added = toolDeltas(calls);
    const finishReason =
      finish === "stop" && reader.calls > 0 ? "tool_calls" : finish;
    if (text === content && added.length === 0 && finishReason === finish) {
      yield raw;
      continue;
    }
    yield `data: ${JSON.stringify({
      ...chunk,
      choices: [
        {
          ...choice,
          delta: {
            ...delta,
            content: text,
            ...(added.length > 0 && { tool_calls: [...native, ...added] }),
          },
          finish_reason: finishReason,
        },
      ],
    })}\n\n`;
  }
  yield* rest();
}
