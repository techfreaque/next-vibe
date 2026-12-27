/**
 * Re-escape a JSON object a model wrote by hand around a large text body.
 *
 * glm-5.3 sent execute-tool `input` as a JSON string whose `content` held a
 * whole source file without JSON escaping (prod 2026-12-17: 10 cortex-write
 * calls failed with "expected record, received string", the model gave up the
 * requested file name and wrote under a new one). The text inside a string
 * value carried raw newlines and tabs, unescaped double quotes
 * (`#include "SD.h"`, `printf("%d", x)`) and backslashes that are no JSON
 * escape (`'\0'`, `\x1b`).
 *
 * Only string contents change. A double quote inside a value ends the string
 * only where the object structure continues right after it: a comma followed
 * by the next `"key":`, or the closing bracket of the enclosing container
 * followed by another closer, a comma or the end of the text. Every other
 * quote is part of the text and gets escaped. Truncated text (unterminated
 * string or object) is never completed: a cut-off file must not be written
 * as if it were whole, so it returns null and the validation error stands.
 */

const VALID_ESCAPES = new Set(['"', "\\", "/", "b", "f", "n", "r", "t"]);
const HEX4 = /^[0-9a-fA-F]{4}$/;
/** The next member of an object: `"key"` then `:` (keys are short). */
const NEXT_KEY = /^"(?:[^"\\\r\n]|\\.){1,100}"\s*:/;
const WHITESPACE = /\s/;

function skipWhitespace(text: string, from: number): number {
  let at = from;
  while (at < text.length && WHITESPACE.test(text[at] ?? "")) {
    at += 1;
  }
  return at;
}

/** Whether the quote at `quoteAt` closes a value string in `container`. */
function closesValue(
  text: string,
  quoteAt: number,
  container: "{" | "[" | undefined,
): boolean {
  const next = skipWhitespace(text, quoteAt + 1);
  if (next >= text.length) {
    return container === undefined;
  }
  const char = text[next];
  if (char === ",") {
    const after = skipWhitespace(text, next + 1);
    if (container === "{") {
      return NEXT_KEY.test(text.slice(after, after + 120));
    }
    return container === "[" && text[after] === '"';
  }
  if (
    (char === "}" && container === "{") ||
    (char === "]" && container === "[")
  ) {
    const after = skipWhitespace(text, next + 1);
    return (
      after >= text.length ||
      text[after] === "," ||
      text[after] === "}" ||
      text[after] === "]"
    );
  }
  return false;
}

function escapeControl(char: string): string {
  switch (char) {
    case "\n":
      return "\\n";
    case "\r":
      return "\\r";
    case "\t":
      return "\\t";
    case "\b":
      return "\\b";
    case "\f":
      return "\\f";
    default:
      return `\\u${char.charCodeAt(0).toString(16).padStart(4, "0")}`;
  }
}

/** Quote marks as they stand in pasted text and in JSON-escaped text. */
const QUOTE_MARKS = ['\\"\\"\\"', '"""', "'''", '\\"', '"', "'"];

/**
 * How many `\n` sequences stand between quoted parts, where no source text
 * holds one: there they are JSON escapes for a line break. A `#` comment ends
 * at its first `\n`, which is not counted: a comment may mention `\n`.
 */
export function countUnquotedEscapedBreaks(text: string): number {
  let count = 0;
  let quote: string | null = null;
  let comment = false;
  let at = 0;
  while (at < text.length) {
    const char = text[at] ?? "";
    if (char === "\n") {
      comment = false;
      // Only a triple quote goes on over a line break.
      if (quote !== null && !/^(?:\\?["']){3}$/.test(quote)) {
        quote = null;
      }
      at += 1;
      continue;
    }
    const mark: string | undefined = comment
      ? undefined
      : quote === null
        ? QUOTE_MARKS.find((candidate) => text.startsWith(candidate, at))
        : text.startsWith(quote, at)
          ? quote
          : undefined;
    if (mark !== undefined) {
      quote = quote === null ? mark : null;
      at += mark.length;
      continue;
    }
    if (char === "\\") {
      if (text[at + 1] === "n" && quote === null) {
        count += comment ? 0 : 1;
        comment = false;
      }
      at += 2;
      continue;
    }
    if (char === "#" && quote === null) {
      comment = true;
    }
    at += 1;
  }
  return count;
}

/**
 * Whether a value with raw line breaks is still JSON-escaped text that only
 * missed some escapes. glm-5.3 wrote a script as `import a\nimport b\n...`
 * with one real line break in it; read as pasted text, every `\n` stayed in
 * the code and Python saw one long line (prod 2026-12-20 to 12-25, 6 runs).
 * One such `\n` settles it for `code`. Prose may mention `\n`, so any other
 * value needs more of them than it has real line breaks.
 */
function isEscapedText(body: string, key: string | null): boolean {
  const escapedBreaks = countUnquotedEscapedBreaks(body);
  return key === "code"
    ? escapedBreaks > 0
    : escapedBreaks > body.split("\n").length - 1;
}

interface ScannedString {
  body: string;
  /** Index after the closing quote. */
  end: number;
  hasRawLineBreak: boolean;
}

/**
 * One string starting after its opening quote at `from`: its JSON-escaped
 * body and the index after its closing quote, or null when it never closes.
 *
 * `raw` mode: the model pasted the text as is, so every backslash is part of
 * the text (`printf("%d\n")` keeps its `\n`). Otherwise valid JSON escapes
 * stay escapes and only invalid ones become literal backslashes.
 */
function scanString(
  text: string,
  from: number,
  isKey: boolean,
  container: "{" | "[" | undefined,
  raw: boolean,
): ScannedString | null {
  let body = "";
  let hasRawLineBreak = false;
  let at = from;
  while (at < text.length) {
    const char = text[at] ?? "";
    if (char === "\\" && !raw) {
      const escaped = text[at + 1];
      if (escaped === undefined) {
        return null;
      }
      if (escaped === "u" && HEX4.test(text.slice(at + 2, at + 6))) {
        body += text.slice(at, at + 6);
        at += 6;
      } else if (VALID_ESCAPES.has(escaped)) {
        body += `\\${escaped}`;
        at += 2;
      } else {
        // `\0`, `\x1b`, `\d`: a backslash that is part of the text.
        body += "\\\\";
        at += 1;
      }
      continue;
    }
    if (char === "\\") {
      body += "\\\\";
      at += 1;
      continue;
    }
    if (char === '"') {
      if (isKey || closesValue(text, at, container)) {
        return { body, end: at + 1, hasRawLineBreak };
      }
      body += '\\"';
      at += 1;
      continue;
    }
    if (char < " ") {
      hasRawLineBreak ||= char === "\n" || char === "\r";
      body += escapeControl(char);
      at += 1;
      continue;
    }
    body += char;
    at += 1;
  }
  return null;
}

/**
 * Valid JSON text for a hand-written object, or null when the text is not an
 * object with only string escaping problems.
 */
export function reescapeLooseJsonObject(raw: string): string | null {
  const text = raw.trim();
  if (!text.startsWith("{")) {
    return null;
  }
  const stack: Array<"{" | "["> = [];
  // Inside an object: is the next string a key (true) or a value (false)?
  const expectKey: boolean[] = [];
  let lastKey: string | null = null;
  let out = "";
  let at = 0;
  while (at < text.length) {
    const char = text[at] ?? "";
    if (char === '"') {
      const container = stack.at(-1);
      const isKey = container === "{" && expectKey.at(-1) === true;
      // A value with raw line breaks was pasted unescaped: read it raw so
      // its own backslash sequences stay text. Else keep JSON escapes.
      // Escaped text with a stray line break in it is not pasted text.
      const pasted: ScannedString | null = isKey
        ? null
        : scanString(text, at + 1, false, container, true);
      const scanned: ScannedString | null =
        pasted?.hasRawLineBreak === true &&
        !isEscapedText(text.slice(at + 1, pasted.end - 1), lastKey)
          ? pasted
          : scanString(text, at + 1, isKey, container, false);
      if (!scanned) {
        return null;
      }
      if (isKey) {
        lastKey = scanned.body;
      }
      out += `"${scanned.body}"`;
      at = scanned.end;
      if (container === "{") {
        // A key is followed by `:` and a value by `,`; both reset below.
        expectKey[expectKey.length - 1] = false;
      }
      continue;
    }
    if (char === "{" || char === "[") {
      stack.push(char);
      expectKey.push(char === "{");
    } else if (char === "}" || char === "]") {
      const open = stack.pop();
      expectKey.pop();
      if ((char === "}" && open !== "{") || (char === "]" && open !== "[")) {
        return null;
      }
      // Strings are copied whole, so a comma at the end closes nothing.
      out = out.replace(/,\s*$/, "");
      if (stack.length === 0) {
        out += char;
        at += 1;
        // Anything after the outer object is not ours to guess.
        return skipWhitespace(text, at) >= text.length ? out : null;
      }
    } else if (char === "," && stack.at(-1) === "{") {
      expectKey[expectKey.length - 1] = true;
    } else if (char === ":" && stack.at(-1) === "{") {
      expectKey[expectKey.length - 1] = false;
    }
    out += char;
    at += 1;
  }
  return null;
}
