import {
  isTelemetryUrlField,
  sanitizeTelemetryUrl,
} from "../core/utils/telemetry-url";
import type { LoggerMetadata } from "./types";

const SECRET_NAMES =
  "token|resetToken|verificationToken|confirmationToken|accessToken|refreshToken|authToken|magicLinkToken|emailCode|twoFactorCode|password|confirmPassword|newPassword|currentPassword|apiKey|api_key|secret|clientSecret|client_secret|webhookSecret|privateKey|reverseToken|idToken|sessionToken|authorization|cookie|fileSig";
const SECRET_FIELD = new RegExp(`^(?:${SECRET_NAMES})$`, "i");
const REDACTED = "[redacted]";
// Handle both intact and truncated JSON in historical validation diagnostics,
// and the unquoted keys of pretty-printed console metadata.
const SERIALIZED_SECRET = new RegExp(
  `((?:"(?:${SECRET_NAMES})"|(?<![\\w$])(?:${SECRET_NAMES}))\\s*:\\s*")(?:\\\\.|[^"\\\\\\r\\n])*`,
  "gi",
);
// Credentials echoed in free text (provider errors, request dumps): bearer
// tokens and sk-style API keys. Never store them in a log row.
const BEARER_IN_TEXT = /\b(Bearer\s+)[A-Za-z0-9._~+/=-]{8,}/g;
const API_KEY_IN_TEXT = /\bsk-(?:or-|ant-|proj-)?[A-Za-z0-9_-]{16,}/g;
/**
 * Query parameters whose value signs its holder in, opens a file, or repeats
 * what a person typed. Matched by the end of the name, so `fileSig`,
 * `X-Amz-Signature`, `cbtoken` and `confirmPassword` count too. The public
 * edges use the same list (ha/edge-lb/routing/log-redaction.caddy).
 */
const SECRET_PARAM_IN_TEXT =
  // eslint-disable-next-line no-control-regex -- request lines carry ANSI colour codes
  /((?:[?&]|\\u0026)(?:[^=&?#\s"'<>\u001b]*(?:sig|signature|token|secret|password|ticket|credential|code|key|hash|email)|state|session_?id|callbackurl|message|prompt|settings|q)=)[^&#\s"'<>\\\u001b]+/gi;
const REQUEST_LINE_PATH =
  // eslint-disable-next-line no-control-regex -- request lines carry ANSI colour codes
  /\b((?:GET|HEAD|POST|PUT|PATCH|DELETE|OPTIONS) )(\/[^\s?#\u001b]*)/g;
// ws:// and wss:// are URLs too: without them the `//host` part of
// "ws://127.0.0.1:3000/ws" matched as a protocol-relative URL and was stored
// as "ws:https://127.0.0.1:3000/ws" (2026-11-27). A `//` right after a colon
// is never protocol-relative.
const URL_IN_TEXT =
  /(?:https?|wss?):\/\/[^\s"'<>()]+|(?<![\w/%:])\/{1,2}[^/\s"'<>()][^\s"'<>()]*/gi;

/** Keep the host for diagnostics, with user info, credentials and queries removed. */
function describeLogUrl(raw: string): string | null {
  const ws = /^(wss?):\/\//i.exec(raw);
  if (ws) {
    // Same scrubbing as http(s); the stored URL keeps its own scheme.
    const scheme = ws[1]?.toLowerCase() === "wss" ? "https" : "http";
    const described = describeLogUrl(
      `${scheme}${raw.slice(ws[1]?.length ?? 0)}`,
    );
    return described === null
      ? null
      : described.replace(/^https?/, ws[1]?.toLowerCase() ?? "ws");
  }
  const path = sanitizeTelemetryUrl(raw);
  if (path === null) {
    return null;
  }
  if (!/^(?:https?:)?\/\//i.test(raw)) {
    return path;
  }
  const { origin } = new URL(raw.startsWith("//") ? `https:${raw}` : raw);
  return `${origin}${path}`;
}

const FAILED_QUERY = "Failed query: ";
const QUERY_VALUES = "\nparams: ";
const ESCAPED_QUERY_VALUES = "\\nparams: ";
const QUERY_CAUSE = " | cause: ";

/** Where a JSON string that holds `text[from]` comes to one of the `ends`, its closing quote or the end. */
function endInJsonString(
  text: string,
  from: number,
  ends: string,
): { at: number; found: boolean } {
  const stops = /\\|"| \| cause: /g;
  stops.lastIndex = from;
  for (let stop = stops.exec(text); stop; stop = stops.exec(text)) {
    if (text.startsWith(ends, stop.index)) {
      return { at: stop.index, found: true };
    }
    if (stop[0] === '"') {
      return { at: stop.index, found: false };
    }
    if (stop[0] === "\\") {
      stops.lastIndex = stop.index + 2;
    }
  }
  return { at: text.length, found: false };
}

/** The same failed query inside JSON, where its line break is written as `\n`. */
function withoutEscapedQueryValues(text: string): string {
  let clean = "";
  let copied = 0;
  let start = text.indexOf(FAILED_QUERY);
  while (start !== -1) {
    const values = endInJsonString(
      text,
      start + FAILED_QUERY.length,
      ESCAPED_QUERY_VALUES,
    );
    let next = values.at;
    if (values.found) {
      const from = values.at + ESCAPED_QUERY_VALUES.length;
      // The first character belongs to the values, also when they begin with
      // the words that end them.
      const first = text[from] === "\\" ? 2 : 1;
      next =
        from === text.length || text[from] === '"'
          ? from
          : endInJsonString(text, from + first, QUERY_CAUSE).at;
      if (next > from) {
        clean += text.slice(copied, from) + REDACTED;
        copied = next;
      }
    }
    start = text.indexOf(FAILED_QUERY, next);
  }
  return clean + text.slice(copied);
}

/**
 * A failed query names every value it was called with: the text of a message,
 * an address, a whole file. The statement and the cause say what failed.
 *
 * Read once from start to end: a pattern that steps back over a message of
 * 2.5 MB held the page server for 0.9 s (a01CbUb-HGqxP98A, 2027-01-01).
 */
function withoutQueryValues(text: string): string {
  const start = text.indexOf(FAILED_QUERY);
  if (start === -1) {
    return text;
  }
  const clean = withoutEscapedQueryValues(text);
  const values = clean.indexOf(QUERY_VALUES, start);
  if (values === -1) {
    return clean;
  }
  const from = values + QUERY_VALUES.length;
  // The values can hold any text, so what follows them is looked for from the
  // end: the cause, else the stack.
  const cause = clean.lastIndexOf(QUERY_CAUSE);
  const stack = clean.slice(from).search(/\n[ \t]+at \S/);
  const end =
    cause >= from ? cause : stack === -1 ? clean.length : from + stack;
  return end === from
    ? clean
    : `${clean.slice(0, from)}${REDACTED}${clean.slice(end)}`;
}

/**
 * Other errors that quote the value they refused, which can be anything a
 * person or a model wrote. Greedy on purpose: the value may hold the words
 * that end it, and losing the rest of a line is better than keeping half.
 */
const REFUSED_VALUES: readonly RegExp[] = [
  // AI SDK: answers and tool arguments that did not parse or fit the schema.
  /(Type validation failed: Value: |JSON parsing failed: Text: )(?:[\s\S]*(?=\.(?:\n|\\n)Error message: )|[\s\S]+)/g,
  // Postgres: unique and foreign keys, constraints, casts.
  /(Key \([^=]{1,200}\)=\()[\s\S]*(?=\) (?:already exists|is not present|is still referenced|conflicts with))/g,
  /(Failing row contains \()[\s\S]*(?=\))/g,
  /(invalid input (?:syntax for type|value for enum) [\w ]{1,80}: \\?")[\s\S]*?(?=\\?"(?: \| cause: |\n\s+at |[,}]|$))/g,
  // JSON.parse quotes the text around the place it stopped at.
  /(Unexpected [^,\n]{1,40}, )[\s\S]*(?= is not valid JSON)/g,
];

/** What failed stays readable; the values it failed on do not. */
export function withoutTypedValues(text: string): string {
  let clean = withoutQueryValues(text);
  for (const pattern of REFUSED_VALUES) {
    clean = clean.replace(pattern, `$1${REDACTED}`);
  }
  return clean;
}

/**
 * Own fields in which an error keeps the value it refused: the arguments of a
 * tool call, the text of an answer, the values of a query.
 */
export function holdsTypedValue(errorName: string, field: string): boolean {
  return (
    field === "toolInput" ||
    (errorName.startsWith("AI_") && (field === "value" || field === "text"))
  );
}

/**
 * For output a developer reads as it was written (console, framework request
 * lines): only credentials go, every other parameter and path stays.
 */
export function redactLogLine(text: string): string {
  return withoutTypedValues(text)
    .replace(SERIALIZED_SECRET, `$1${REDACTED}`)
    .replace(BEARER_IN_TEXT, `$1${REDACTED}`)
    .replace(API_KEY_IN_TEXT, REDACTED)
    .replace(SECRET_PARAM_IN_TEXT, `$1${REDACTED}`)
    .replace(
      REQUEST_LINE_PATH,
      (...[, method, path]: [string, string, string]) =>
        `${method}${sanitizeTelemetryUrl(path) ?? REDACTED}`,
    );
}

/** Errors also embed request URLs in free text, including in stack traces. */
export function sanitizeLogText(text: string): string {
  return withoutTypedValues(text)
    .replace(SERIALIZED_SECRET, `$1${REDACTED}`)
    .replace(BEARER_IN_TEXT, `$1${REDACTED}`)
    .replace(API_KEY_IN_TEXT, REDACTED)
    .replace(SECRET_PARAM_IN_TEXT, `$1${REDACTED}`)
    .replace(URL_IN_TEXT, (match) => {
      // Preserve file/line information in stack frames.
      const position = /:\d+:\d+$/.exec(match)?.[0] ?? "";
      const url = position ? match.slice(0, -position.length) : match;
      return `${describeLogUrl(url) ?? REDACTED}${position}`;
    });
}

export function sanitizeLogString(key: string, value: string): string {
  if (SECRET_FIELD.test(key)) {
    return REDACTED;
  }
  if (isTelemetryUrlField(key) && /^(?:\/|https?:\/\/)/i.test(value.trim())) {
    return describeLogUrl(value.trim()) ?? REDACTED;
  }
  return sanitizeLogText(value);
}

/**
 * A field name as a log row may hold it. A model that breaks its JSON can put
 * a whole text where a name belongs (prod 2026-12-27 7EKdNcoh: a chapter of a
 * user's story was stored as the "name" of a run_code argument).
 */
export function loggedFieldName(name: string): string {
  return /^[\w$.-]{1,40}$/.test(name)
    ? name
    : `[text as field name, ${name.length} chars]`;
}

/** The logger's own bound: names in code stay, a text used as one does not. */
export function boundedFieldName(name: string): string {
  return name.length <= 100 ? name : loggedFieldName(name);
}

/** Scrub previously serialized metadata without reformatting unrelated fields. */
export function scrubStoredLogValue(
  value: LoggerMetadata,
  key = "",
): LoggerMetadata {
  if (typeof value === "string") {
    return sanitizeLogString(key, value);
  }
  if (
    value === null ||
    typeof value !== "object" ||
    value instanceof Date ||
    value instanceof Error
  ) {
    return value;
  }
  if (isLogArray(value)) {
    const entries = value.map((item) => scrubStoredLogValue(item, key));
    return entries.some((entry, index) => entry !== value[index])
      ? entries
      : value;
  }
  const entries = Object.entries(value);
  const name = entries.find(([field]) => field === "name")?.[1];
  const errorName = typeof name === "string" ? name : "";
  const scrubbed = entries.map(([field, entry]): [string, LoggerMetadata] => [
    field,
    holdsTypedValue(errorName, field) && entry !== null && entry !== REDACTED
      ? REDACTED
      : scrubStoredLogValue(entry, field),
  ]);
  return scrubbed.some(([, entry], index) => entry !== entries[index]?.[1])
    ? Object.fromEntries(scrubbed)
    : value;
}

function isLogArray(value: LoggerMetadata): value is readonly LoggerMetadata[] {
  return Array.isArray(value);
}
