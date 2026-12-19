/**
 * Tool-call argument repair and JSON failure labels.
 *
 * Pure helpers shared by the streaming tool-call buffer and the message
 * history readers (execute-tool-args). Kept free of the AI SDK so pages that
 * only read stored tool calls (the threads page) do not load the streaming
 * module graph.
 */

import { z } from "zod";

/** How streamed tool-call arguments were repaired (no argument content). */
export type ToolArgsRepair =
  | "none"
  | "premature-close"
  | "repeated-object"
  | "unparsable"
  | "empty";

/** Fixed label for why tool-call arguments failed to parse. */
export type ToolArgsJsonFailure =
  | "unexpected-end"
  | "unterminated-string"
  | "trailing-content"
  | "invalid-syntax";

export function parsesAsJson(text: string): boolean {
  try {
    JSON.parse(text);
    return true;
  } catch {
    return false;
  }
}

export function describeJsonFailure(
  text: string,
  firstParsableChars: number | null,
): ToolArgsJsonFailure {
  if (
    firstParsableChars !== null &&
    text.trimEnd().length > firstParsableChars
  ) {
    return "trailing-content";
  }
  try {
    JSON.parse(text);
  } catch (error) {
    // Parser messages can include argument characters. Keep only fixed labels.
    if (error instanceof SyntaxError) {
      if (/unexpected (?:end|eof)/i.test(error.message)) {
        return "unexpected-end";
      }
      if (/unterminated string/i.test(error.message)) {
        return "unterminated-string";
      }
    }
  }
  return "invalid-syntax";
}

function topLevelKeyCount(text: string): number {
  const parsed = z.record(z.string(), z.json()).safeParse(JSON.parse(text));
  return parsed.success ? Object.keys(parsed.data).length : 0;
}

const MAX_SPLIT_CANDIDATES = 64;

/**
 * Repair arguments that are not one JSON value. Only two shapes are touched,
 * both seen from streaming hosts: an object closed too early whose remaining
 * members follow (`{"a":1}, "b":{...}}`), and a complete object followed by
 * another complete object (the call sent twice). Anything else is returned
 * unchanged and reported as unparsable.
 */
export function repairToolArguments(raw: string): {
  text: string;
  repair: ToolArgsRepair;
} {
  const trimmed = raw.trim();
  if (trimmed === "") {
    return { text: raw, repair: "empty" };
  }
  if (parsesAsJson(trimmed)) {
    return { text: raw, repair: "none" };
  }
  let candidates = 0;
  for (
    let at = trimmed.indexOf("}");
    at >= 0;
    at = trimmed.indexOf("}", at + 1)
  ) {
    candidates += 1;
    if (candidates > MAX_SPLIT_CANDIDATES) {
      break;
    }
    const head = trimmed.slice(0, at + 1);
    if (!head.startsWith("{") || !parsesAsJson(head)) {
      continue;
    }
    const rest = trimmed.slice(at + 1).trimStart();
    if (rest.startsWith(",")) {
      const joined = `${trimmed.slice(0, at)}${rest}`;
      if (parsesAsJson(joined)) {
        return { text: joined, repair: "premature-close" };
      }
    }
    if (rest.startsWith("{")) {
      const tail = repairToolArguments(rest);
      if (tail.repair === "none" || tail.repair === "repeated-object") {
        const best =
          topLevelKeyCount(tail.text) >= topLevelKeyCount(head)
            ? tail.text
            : head;
        return { text: best, repair: "repeated-object" };
      }
    }
  }
  return { text: raw, repair: "unparsable" };
}
