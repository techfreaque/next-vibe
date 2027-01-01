import { describe, expect, it, spyOn } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { createLogger } from "./create-logger";
import { createNextjsFormatter } from "./formatters";
import { serializeLogValue } from "./serialize";
import {
  redactLogLine,
  sanitizeLogString,
  sanitizeLogText,
  scrubStoredLogValue,
} from "./telemetry-privacy";

describe("sanitizeLogText", () => {
  it("keeps a ws:// URL intact instead of reading //host as protocol-relative", () => {
    expect(sanitizeLogText("hub WS error ws://127.0.0.1:3000/ws")).toBe(
      "hub WS error ws://127.0.0.1:3000/ws",
    );
  });

  it("drops the query of a wss:// URL like an https:// one", () => {
    expect(sanitizeLogText("open wss://unbottled.ai/ws?token=abc")).toBe(
      "open wss://unbottled.ai/ws",
    );
  });

  it("still scrubs protocol-relative and http URLs", () => {
    expect(sanitizeLogText("see https://unbottled.ai/x?y=1")).toBe(
      "see https://unbottled.ai/x",
    );
  });

  it("redacts bearer tokens and sk-style API keys echoed in error text", () => {
    expect(
      sanitizeLogText(
        "upstream 401: Authorization: Bearer eyJhbGciOi.abc.def rejected",
      ),
    ).toBe("upstream 401: Authorization: Bearer [redacted] rejected");
    expect(
      sanitizeLogText(
        "Incorrect API key provided: sk-or-v1-0123456789abcdef0123",
      ),
    ).toBe("Incorrect API key provided: [redacted]");
  });

  it("redacts api keys and secrets inside serialized JSON", () => {
    expect(sanitizeLogText('{"apiKey":"abc123","model":"x"}')).toBe(
      '{"apiKey":"[redacted]","model":"x"}',
    );
  });
});

describe("sanitizeLogString", () => {
  it("redacts credential-named fields", () => {
    for (const key of ["apiKey", "clientSecret", "authorization", "cookie"]) {
      expect(sanitizeLogString(key, "value-123")).toBe("[redacted]");
    }
    expect(sanitizeLogString("model", "gpt-x")).toBe("gpt-x");
  });
});

describe("redactLogLine", () => {
  it("redacts credentials by parameter name and keeps the rest of a request line", () => {
    expect(
      redactLogLine(
        " GET /api/en-US/files/a.png?fileExpires=17&fileSig=abc123&via=md \u001b[32m200\u001b[39m in 5ms",
      ),
    ).toBe(
      " GET /api/en-US/files/a.png?fileExpires=17&fileSig=[redacted]&via=md \u001b[32m200\u001b[39m in 5ms",
    );
  });

  it("leaves the values of a failed query out, in the log and on the console", () => {
    const query = 'Failed query: insert into "chat_messages" values ($1, $2)';
    const typed = 'my secret text\nsecond "line", 42';
    const thrown = `${query}\nparams: ${typed}`;
    for (const clean of [sanitizeLogText, redactLogLine]) {
      const row = clean(`${thrown} | cause: value too long`);
      expect(row).toContain(query);
      expect(row).toEndWith(" | cause: value too long");
      expect(row).not.toContain("secret");
      expect(row).not.toContain("second");
      const stack = clean(`Error: ${thrown}\n    at insert (db.ts:1:2)`);
      expect(stack).toEndWith("\n    at insert (db.ts:1:2)");
      expect(stack).not.toContain("second");
      const printed = clean(
        `{ error: ${JSON.stringify(`${thrown} | cause: gone`)}, attempt: 2 }`,
      );
      expect(printed).toEndWith(' | cause: gone", attempt: 2 }');
      expect(printed).not.toContain("second");
      expect(clean(`${query}\nparams: `)).toBe(`${query}\nparams: `);
      expect(clean("filter params: a, b")).toBe("filter params: a, b");
    }
  });

  it("leaves out the values of a failed query however long they are", () => {
    const query = 'Failed query: insert into "chat_messages" values ($1)';
    const typed = 'my secret "text"\n\n'.repeat(120_000);
    const printed = JSON.stringify({
      error: `${query}\nparams: ${typed} | cause: too long`,
      attempt: 2,
    });
    for (const clean of [sanitizeLogText, redactLogLine]) {
      expect(clean(printed)).toBe(
        JSON.stringify({
          error: `${query}\nparams: [redacted] | cause: too long`,
          attempt: 2,
        }),
      );
      // Blank lines made the search for the stack start over at every one.
      const blank = clean(`${query}\nparams: ${"\n".repeat(1_000_000)}`);
      expect(blank).toBe(`${query}\nparams: [redacted]`);
    }
  });

  it("does not end the values where they begin with the word for the cause", () => {
    const text = "Failed query: select 1\\nparams:  | cause: my secret";
    expect(sanitizeLogText(text)).not.toContain("secret");
  });

  it.each([
    [
      "an answer that missed its schema",
      'Type validation failed: Value: {"note":"my secret.\\nError message: text"}.\nError message: Invalid input',
      "Type validation failed: Value: [redacted].\nError message: Invalid input",
    ],
    [
      "tool arguments that did not parse",
      "JSON parsing failed: Text: my secret text.\nError message: Unexpected end",
      "JSON parsing failed: Text: [redacted].\nError message: Unexpected end",
    ],
    [
      "the snippet JSON.parse quotes",
      `Unexpected token 'm', "my secret "... is not valid JSON`,
      "Unexpected token 'm', [redacted] is not valid JSON",
    ],
    [
      "a unique key",
      "Key (lower(email), kind)=(my secret, b) already exists.",
      "Key (lower(email), kind)=([redacted]) already exists.",
    ],
    [
      "a row a constraint refused",
      "Failing row contains (1, my (secret) text, null).",
      "Failing row contains ([redacted]).",
    ],
    [
      "a value of the wrong type",
      'invalid input syntax for type uuid: "my secret"',
      'invalid input syntax for type uuid: "[redacted]"',
    ],
  ])("leaves out %s and keeps what failed", (_name, text, expected) => {
    for (const clean of [sanitizeLogText, redactLogLine]) {
      expect(clean(text)).toBe(expected);
      expect(clean(expected)).toBe(expected);
    }
  });

  it("leaves out the fields in which an error keeps the refused value", () => {
    const refused = Object.assign(new Error("Invalid input for tool note"), {
      name: "AI_InvalidToolInputError",
      toolName: "note",
      toolInput: '{"text":"my secret"}',
      text: "my secret",
      params: ["my secret"],
    });
    const row = JSON.stringify(serializeLogValue({ error: refused }));
    expect(row).toContain('"toolName":"note"');
    expect(row).not.toContain("my secret");

    const stored = {
      error: { name: "AI_TypeValidationError", value: { a: "my secret" } },
      value: "kept",
    };
    const cleaned = scrubStoredLogValue(stored);
    expect(cleaned).toEqual({
      error: { name: "AI_TypeValidationError", value: "[redacted]" },
      value: "kept",
    });
    expect(scrubStoredLogValue(cleaned)).toBe(cleaned);
  });

  it("covers sign-in, reset, unsubscribe, OAuth and storage parameters", () => {
    for (const name of [
      "token",
      "cbtoken",
      "sig",
      "X-Amz-Signature",
      "X-Amz-Credential",
      "code",
      "state",
      "ticket",
      "key",
      "password",
      "confirmPassword",
      "email",
      "callbackUrl",
      "session_id",
      "prompt",
    ]) {
      expect(redactLogLine(`open /p?a=1&${name}=s3cret#x`)).toBe(
        `open /p?a=1&${name}=[redacted]#x`,
      );
    }
    for (const kept of ["requestId", "page", "dpl", "fileExpires", "tab"]) {
      expect(redactLogLine(`/p?${kept}=1`)).toBe(`/p?${kept}=1`);
    }
  });

  it("matches the parameter list of the public edges", () => {
    const snippet = readFileSync(
      join(process.cwd(), "ha/edge-lb/routing/log-redaction.caddy"),
      "utf8",
    );
    const patterns = [...snippet.matchAll(/ regexp `\(\?i\)([^`]+)`/g)].map(
      ([, pattern]) => pattern ?? "",
    );
    expect(patterns).toHaveLength(3);
    for (const pattern of patterns) {
      for (const name of [
        ...["fileSig", "X-Amz-Signature", "cbtoken", "clientSecret"],
        ...["confirmPassword", "ticket", "X-Amz-Credential", "emailCode"],
        ...["api_key", "hash", "email", "state", "session_id", "sessionId"],
        ...["callbackUrl", "message", "prompt", "settings", "q"],
        ...["requestId", "retry", "dpl", "fileExpires", "tab", "pageBuild"],
      ]) {
        const uri = `/p?a=1&${name}=value&z=2`;
        expect(uri.replace(new RegExp(pattern, "gi"), "$1[redacted]")).toBe(
          redactLogLine(uri),
        );
      }
    }
  });

  it("redacts a token in the path of a request line, not in file paths", () => {
    expect(
      redactLogLine("GET /en-US/user/reset-password/confirm/tok123 200"),
    ).toBe("GET /en-US/user/reset-password/confirm/:token 200");
    const frame = "at x (/repo/node_modules/@tanstack/a/index.js:1:2)";
    expect(redactLogLine(frame)).toBe(frame);
  });

  it("reaches framework output and the console, including errors", () => {
    expect(
      createNextjsFormatter(1, 1)("GET /a?token=s3cret 200\n"),
    ).not.toContain("s3cret");
    const printed: string[] = [];
    const record = (...args: (string | Error)[]): void => {
      printed.push(args.map((arg) => Bun.inspect(arg)).join(" "));
    };
    const log = spyOn(console, "log").mockImplementation(record);
    const error = spyOn(console, "error").mockImplementation(record);
    try {
      const logger = createLogger(false, "en-US");
      logger.info(
        "open /a?sig=s3cret",
        { url: "/b?token=s3cret", token: "s3cret", model: "kept" },
        "c?key=s3cret",
      );
      expect(printed[0]).toContain("kept");
      logger.error(
        "failed",
        new Error("outer", { cause: new Error("GET /d?fileSig=s3cret") }),
      );
      const plain = new Error("plain failure");
      logger.error("failed", plain);
      expect(printed).toHaveLength(3);
      expect(printed.join("\n")).not.toContain("s3cret");
      expect(printed[2]).toContain("telemetry-privacy.test.ts");
    } finally {
      log.mockRestore();
      error.mockRestore();
    }
  });

  it("scrubs signed media at the shared output boundaries and keeps its path", () => {
    const signature = "a".repeat(64);
    const path = "/api/en-US/files/sample.png";
    const url = `${path}?fileExpires=17&fileSig=${signature}`;
    const printed: string[] = [];
    const file: string[] = [];
    const persisted: string[] = [];
    const log = spyOn(console, "log").mockImplementation((...args) => {
      printed.push(args.join(" "));
    });
    const error = spyOn(console, "error").mockImplementation((...args) => {
      printed.push(args.join(" "));
    });
    try {
      const logger = createLogger(
        true,
        "en-US",
        (_level, message) => {
          persisted.push(message);
        },
        (message, data) => {
          file.push(`${message} ${JSON.stringify(data)}`);
        },
      );
      logger.info(`GET ${url}`);
      logger.debug(`GET ${url}`, { fileSig: signature });
      logger.error(
        `GET ${url}`,
        new AggregateError([new Error(`GET ${url}`)], "Media request failed"),
      );
      for (const lines of [printed, file, persisted]) {
        expect(lines.length).toBeGreaterThan(0);
        for (const line of lines) {
          expect(line).toContain(path);
          expect(line).not.toContain(signature);
        }
      }
      expect(file[2]).toContain("Media request failed");
      expect(printed[2]).toContain("Media request failed");
    } finally {
      log.mockRestore();
      error.mockRestore();
    }
  });
});
