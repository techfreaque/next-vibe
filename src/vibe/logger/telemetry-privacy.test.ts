import { describe, expect, it } from "bun:test";

import { sanitizeLogString, sanitizeLogText } from "./telemetry-privacy";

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
      sanitizeLogText("Incorrect API key provided: sk-or-v1-0123456789abcdef0123"),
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
