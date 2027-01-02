/**
 * Shrink OLD bulky tool results before a step's prompt is built.
 *
 * Every tool step of a turn resends the whole conversation, so a page fetched
 * in step 2 is paid for again in steps 3 ... N. A 10-step research turn
 * therefore costs roughly sum(1..N) page loads instead of N. Once the model
 * has read a result (it wrote its next call after it) the full text rarely
 * matters again: the model keeps its conclusions in its own messages.
 *
 * Rule: of the steps with tool results (a run of adjacent tool messages), the
 * newest KEEP_FULL_STEPS stay verbatim. In older ones, results of re-fetchable lookup tools
 * (web search, URL fetch, browser) over MIN_CHARS become a short excerpt plus
 * a note naming the call, the original size and how to get the content again.
 * No cap, nothing is lost for good: the model can repeat the call.
 *
 * The history conversion (convert.ts) and prepareStep both apply it, so the
 * first request of a turn carries the same text the last step of the turn
 * before sent. Applied from step 1 only, every turn rewrote the cached prefix
 * (prod 2027-01-02: 329 KB at step 0, 188 KB and 29 s to first byte at step 1).
 *
 * Properties the loop relies on:
 *  - Pure and deterministic: the SDK hands prepareStep the ORIGINAL messages
 *    every step, and this function maps them to the same shortened text every
 *    time (no clock, no counters). The stored result (DB, UI) never changes.
 *  - Idempotent: an already shortened result is left alone.
 *  - Prompt-cache friendly: a result is rewritten exactly once, at the step it
 *    leaves the newest-KEEP_FULL_STEPS window, and then stays byte-identical.
 *    Everything before it is unchanged, so a provider prefix cache still hits
 *    up to that point. Only the few recent steps after it are re-read once
 *    (cache write); every later step then re-reads a prefix that is smaller
 *    by the full size of the shortened result. Keeping the newest steps
 *    verbatim means the part of the prompt that changes is the part that was
 *    not cached yet anyway.
 */

import type { ModelMessage, ToolResultPart } from "ai";
import { type WidgetData, WidgetDataSchema } from "next-vibe/core/utils/json";

/** Newest steps with tool results that keep their full results. */
export const KEEP_FULL_STEPS = 2;
/** Results at or under this size are never shortened. */
export const SHRINK_MIN_CHARS = 4_000;
/** Characters of the original that stay in the excerpt. */
export const SHRINK_EXCERPT_CHARS = 800;

const SHRINK_MARKER = "[Earlier tool result shortened:";

/** Lookup tools whose output is bulky and can be fetched again. */
const SHRINKABLE_TOOLS: ReadonlySet<string> = new Set([
  "web-search",
  "fetch-url-content",
  "fetch-url",
  "fetch",
]);
const SHRINKABLE_PREFIXES: readonly string[] = ["browser-"];

export function isShrinkableTool(toolName: string): boolean {
  return (
    SHRINKABLE_TOOLS.has(toolName) ||
    SHRINKABLE_PREFIXES.some((prefix) => toolName.startsWith(prefix))
  );
}

export interface ShrinkStats {
  /** Results shortened in this call. */
  shrunkResults: number;
  /** Characters removed from the prompt. */
  charsSaved: number;
}

function isRecord(value: WidgetData): value is { [key: string]: WidgetData } {
  return (
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    !(value instanceof Date)
  );
}

/** The tool the model meant: execute-tool's target when wrapped. */
function targetToolName(toolName: string, input: WidgetData): string {
  if (isRecord(input) && typeof input["toolName"] === "string") {
    return input["toolName"];
  }
  return toolName;
}

/** Short, stable description of a call's arguments for the note. */
function describeArgs(input: WidgetData): string {
  const args =
    isRecord(input) && isRecord(input["input"]) ? input["input"] : input;
  if (!isRecord(args)) {
    return "";
  }
  const parts: string[] = [];
  for (const key of ["query", "url", "selector", "uid"]) {
    const value = args[key];
    if (typeof value === "string" || typeof value === "number") {
      parts.push(`${key}=${JSON.stringify(String(value).slice(0, 160))}`);
    }
  }
  return parts.join(", ");
}

function outputText(output: ToolResultPart["output"]): string | null {
  switch (output.type) {
    case "text":
    case "error-text":
      return output.value;
    case "json":
    case "error-json":
      return JSON.stringify(output.value) ?? null;
    case "content":
      return output.value
        .map((part) => (part.type === "text" ? part.text : ""))
        .join("\n");
    default:
      return null;
  }
}

function hasMedia(output: ToolResultPart["output"]): boolean {
  return (
    output.type === "content" && output.value.some((p) => p.type !== "text")
  );
}

/** The size as the note states it. */
function charCount(chars: number): string {
  return `had ${chars.toLocaleString("en-US")} characters;`;
}

function excerpt(text: string, chars: number): string {
  return text.slice(0, chars).toWellFormed();
}

/** Whether `earlier` is the shortened form of `full`. */
export function isShortenedCopyOf(earlier: string, full: string): boolean {
  return (
    earlier.includes(SHRINK_MARKER) &&
    earlier.includes(charCount(full.length)) &&
    earlier.startsWith(excerpt(full, SHRINK_EXCERPT_CHARS))
  );
}

function shrinkNote(
  toolName: string,
  args: string,
  originalChars: number,
): string {
  const call = args ? `"${toolName}" (${args})` : `"${toolName}"`;
  return `\n\n${SHRINK_MARKER} the result of ${call} ${charCount(originalChars)} only the first ${SHRINK_EXCERPT_CHARS} are kept to save cost. You already used it for your following steps. If you need the full content again, call the tool again with the same arguments.]`;
}

/**
 * Shorten consumed bulky tool results. Returns the same array when nothing
 * qualifies.
 */
export function shrinkConsumedToolResults(
  messages: ModelMessage[],
  options: {
    keepFullSteps?: number;
    minChars?: number;
    excerptChars?: number;
  } = {},
): { messages: ModelMessage[]; stats: ShrinkStats } {
  const keepFullSteps = options.keepFullSteps ?? KEEP_FULL_STEPS;
  const minChars = options.minChars ?? SHRINK_MIN_CHARS;
  const excerptChars = options.excerptChars ?? SHRINK_EXCERPT_CHARS;
  const stats: ShrinkStats = { shrunkResults: 0, charsSaved: 0 };

  // The history has one tool message per result, a live step one for all of
  // them: a step is the run of adjacent tool messages in both.
  const toolSteps: number[][] = [];
  const callInputs = new Map<string, { toolName: string; input: WidgetData }>();
  messages.forEach((message, index) => {
    if (message.role === "tool") {
      if (messages[index - 1]?.role === "tool") {
        toolSteps.at(-1)?.push(index);
      } else {
        toolSteps.push([index]);
      }
    } else if (message.role === "assistant" && Array.isArray(message.content)) {
      for (const part of message.content) {
        if (part.type === "tool-call") {
          callInputs.set(part.toolCallId, {
            toolName: part.toolName,
            input: WidgetDataSchema.safeParse(part.input).data,
          });
        }
      }
    }
  });
  const oldCount = toolSteps.length - keepFullSteps;
  if (oldCount <= 0) {
    return { messages, stats };
  }
  const oldIndexes = new Set(toolSteps.slice(0, oldCount).flat());

  const next = messages.map((message, index): ModelMessage => {
    if (!oldIndexes.has(index) || message.role !== "tool") {
      return message;
    }
    let changed = false;
    const content = message.content.map((part) => {
      if (part.type !== "tool-result") {
        return part;
      }
      const call = callInputs.get(part.toolCallId);
      const target = targetToolName(part.toolName, call?.input);
      if (!isShrinkableTool(target) || hasMedia(part.output)) {
        return part;
      }
      const text = outputText(part.output);
      if (
        text === null ||
        text.length <= minChars ||
        text.includes(SHRINK_MARKER)
      ) {
        return part;
      }
      const note = shrinkNote(target, describeArgs(call?.input), text.length);
      const shortened = `${excerpt(text, excerptChars)}${note}`;
      changed = true;
      stats.shrunkResults += 1;
      stats.charsSaved += text.length - shortened.length;
      return {
        ...part,
        output: {
          type:
            part.output.type === "error-json" ||
            part.output.type === "error-text"
              ? ("error-text" as const)
              : ("text" as const),
          value: shortened,
        },
      };
    });
    return changed ? { ...message, content } : message;
  });

  return stats.shrunkResults === 0
    ? { messages, stats }
    : { messages: next, stats };
}
