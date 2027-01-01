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
  | "missing-close"
  | "none"
  | "premature-close"
  | "repeated-object"
  | "split-object"
  | "surplus-close"
  | "trailing-comma"
  | "unquoted-key"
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

function topLevelKeys(text: string): string[] {
  const parsed = z.record(z.string(), z.json()).safeParse(JSON.parse(text));
  return parsed.success ? Object.keys(parsed.data) : [];
}

/**
 * `{"code":"..."}, {"files":["..."]}]`: one object's members in two objects
 * (glm-5.3-flash run_code, prod 2027-01-01 8iUbp1fJ). Only when no field stands
 * in both: two objects with the same field are two calls.
 */
function joinedObjects(head: string, tail: string): string | null {
  const first = topLevelKeys(head);
  const second = topLevelKeys(tail);
  return first.length > 0 &&
    second.length > 0 &&
    !second.some((key) => first.includes(key))
    ? `${head.trimEnd().slice(0, -1)},${tail.trimStart().slice(1)}`
    : null;
}

const MAX_SPLIT_CANDIDATES = 64;

/** `</tool_calls>`, or arya's `</｜DSML｜ parameter>`, also cut off in the middle. */
const CLOSING_TAG = /<\/[\w:.｜|\s-]+>?$/;

/**
 * A complete object followed by nothing but further closing brackets and
 * closing tags (`{"toolName":"x","input":{...}}}]</tool_calls>`, kimi, arya and
 * deepseek writing the end of a call list, prod 2026-12-27 35b4mJKB): the
 * object is the whole call. An object cut off before its end never parses, so
 * it is never touched, and a tag inside a string is no end of an object.
 */

function withoutSurplusClosers(text: string): string | null {
  let end = text.length;
  while (end > 0) {
    if (/[}\]\s]/.test(text.charAt(end - 1))) {
      end -= 1;
      continue;
    }
    const tag = CLOSING_TAG.exec(text.slice(Math.max(0, end - 48), end))?.[0];
    if (!tag) {
      break;
    }
    end -= tag.length;
  }
  for (let at = end; at < text.length; at += 1) {
    if (text[at] === "}") {
      const head = text.slice(0, at + 1);
      if (head.startsWith("{") && parsesAsJson(head)) {
        return head;
      }
    }
  }
  return null;
}

/**
 * `{"prompt":"...", }`: a comma with no member after it, which JSON alone
 * forbids (glm-5.3-flash, prod 2026-12-27 8iUbp1fJ). Commas inside strings stay.
 */
function withoutTrailingCommas(text: string): string | null {
  const cleaned = text.replaceAll(
    /"(?:[^"\\]|\\[\s\S])*"|,(?=\s*[}\]])/g,
    (part) => (part === "," ? "" : part),
  );
  return cleaned !== text && parsesAsJson(cleaned) ? cleaned : null;
}

/**
 * `{"query": "...", maxResults": 5}`: a field name without its opening quote or
 * both (glm-5.4, prod 2027-01-01 8iUbp1fJ). Text inside strings stays.
 */
function withQuotedKeys(text: string): string | null {
  const quoted = text.replaceAll(
    /"(?:[^"\\]|\\[\s\S])*"|([{,]\s*)([A-Za-z_]\w*)"?(?=\s*:)/g,
    (part, before: string | undefined, key: string | undefined) =>
      before && key ? `${before}"${key}"` : part,
  );
  return quoted !== text && parsesAsJson(quoted) ? quoted : null;
}

/**
 * `{"toolName":"x","input":{"prompt":"..."}`: the values are whole and the
 * last closing brackets are missing (uncensored-lm, prod 2026-12-30 35b4mJKB).
 * A text that stops inside a value or after a comma is not touched.
 */
function withMissingClosers(text: string): string | null {
  if (!text.startsWith("{") || !text.endsWith("}")) {
    return null;
  }
  const open: string[] = [];
  for (const [part] of text.matchAll(/"(?:[^"\\]|\\[\s\S])*"|[{}[\]]/g)) {
    if (part === "{") {
      open.push("}");
    } else if (part === "[") {
      open.push("]");
    } else if (part === "}" || part === "]") {
      open.pop();
    }
  }
  const closed = `${text}${open.toReversed().join("")}`;
  return open.length > 0 && parsesAsJson(closed) ? closed : null;
}

/**
 * Repair arguments that are not one JSON value. Only these shapes are touched,
 * all seen from hosts: an object closed too early whose remaining members
 * follow (`{"a":1}, "b":{...}}`), a complete object followed by another
 * complete object (the call sent twice), one object's members in two objects
 * with a comma between, a complete object followed by
 * surplus closing brackets or tags, a comma before a closing bracket, a field
 * name without quotes, and missing closing brackets. The last one needs `endedByModel`: after a cut
 * the fields that are not there yet would be lost.
 * Anything else is returned unchanged and reported as unparsable.
 */
export function repairToolArguments(
  raw: string,
  endedByModel = false,
): {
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
  const closed = withoutSurplusClosers(trimmed);
  if (closed !== null) {
    return { text: closed, repair: "surplus-close" };
  }
  const uncommaed = withoutTrailingCommas(trimmed);
  if (uncommaed !== null) {
    return { text: uncommaed, repair: "trailing-comma" };
  }
  const quoted = withQuotedKeys(trimmed);
  if (quoted !== null) {
    return { text: quoted, repair: "unquoted-key" };
  }
  const completed = endedByModel ? withMissingClosers(trimmed) : null;
  if (completed !== null) {
    return { text: completed, repair: "missing-close" };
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
    // A call list closes its bracket after each of them (prod 35b4mJKB).
    const rest = trimmed.slice(at + 1).replace(/^[\s\]]+/, "");
    if (rest.startsWith(",")) {
      const joined = `${trimmed.slice(0, at)}${rest}`;
      if (parsesAsJson(joined)) {
        return { text: joined, repair: "premature-close" };
      }
      const tail = repairToolArguments(rest.slice(1));
      const merged = ["none", "surplus-close"].includes(tail.repair)
        ? joinedObjects(head, tail.text)
        : null;
      if (merged !== null) {
        return { text: merged, repair: "split-object" };
      }
    }
    if (rest.startsWith("{")) {
      const tail = repairToolArguments(rest);
      if (["none", "repeated-object", "surplus-close"].includes(tail.repair)) {
        const best =
          topLevelKeys(tail.text).length >= topLevelKeys(head).length
            ? tail.text
            : head;
        return { text: best, repair: "repeated-object" };
      }
    }
  }
  return { text: raw, repair: "unparsable" };
}
