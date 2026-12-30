/**
 * Query-string parsing for GET requests: dot notation, array brackets and
 * qs-style object brackets must all land on the same nested shape.
 */

import { describe, expect, it } from "bun:test";
import { NextRequest } from "next-vibe/ui/lib/request";
import { z } from "zod";

import { takeOccurrenceEvidence } from "../../logger/db-persist";
import { OperationalOutcome } from "../../logger/operational-outcomes";
import {
  httpValidationEvidence,
  setHttpSecurityContext,
} from "../../logger/security-event";
import { createEndpointLogger } from "../../logger/server";
import type { EndpointLogger, LoggerMetadata } from "../../logger/types";
import { objectToFormData } from "../../unified-ui/hooks/api-utils-shared";
import { serializeGetQuery } from "../../unified-ui/hooks/call-api";
import { coreEnv } from "../env";
import { MAX_REQUEST_BODY_BYTES, readBoundedRequestBody } from "./body-limit";
import {
  MALFORMED_REQUEST_BODY,
  parseRequestBody,
  parseSearchParams,
  RequestBodyTooLarge,
} from "./next-request-parser";

it("gives other requests a turn while reading a buffered body", async () => {
  const block = new Uint8Array(64 * 1024).fill(42);
  const numberOfBlocks = 80;
  let remaining = numberOfBlocks;
  let served = false;
  const body = new ReadableStream<Uint8Array>({
    pull(controller) {
      if (remaining === 0) {
        controller.close();
        return;
      }
      remaining--;
      controller.enqueue(block);
    },
  });
  const otherRequest = new Promise<void>((resolve) => {
    setImmediate(() => {
      served = true;
      resolve();
    });
  });
  const result = await readBoundedRequestBody(body);
  const servedDuringRead = served;
  await otherRequest;

  expect(servedDuringRead).toBe(true);
  expect(result.tooLarge).toBe(false);
  if (!result.tooLarge) {
    expect(result.bytes.length).toBe(block.byteLength * numberOfBlocks);
    expect(result.bytes.at(0)).toBe(42);
    expect(result.bytes.at(-1)).toBe(42);
  }
});

it("reports an oversized body while cancellation is still pending", async () => {
  const cancellationStarted = Promise.withResolvers<void>();
  const cancellation = Promise.withResolvers<void>();
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(new Uint8Array(8));
    },
    cancel() {
      cancellationStarted.resolve();
      return cancellation.promise;
    },
  });

  const result = readBoundedRequestBody(body, 4);
  try {
    await cancellationStarted.promise;
    const pending = new Promise<null>((resolve) =>
      setImmediate(() => resolve(null)),
    );
    expect(await Promise.race([result, pending])).toEqual({
      tooLarge: true,
      receivedBytes: 8,
    });
  } finally {
    cancellation.resolve();
    await result;
  }
});

it.each([
  { wire: "", contentType: "application/json", shape: "empty" },
  { wire: "  ", contentType: "application/json", shape: "empty" },
  { wire: "{}", contentType: "application/json", shape: "record" },
  { wire: '{"token":"fixture-secret"}', contentType: "application/json", shape: "record" },
  { wire: "[]", contentType: "application/json", shape: "array" },
  { wire: "token=fixture-secret", contentType: "application/x-www-form-urlencoded", shape: "record" },
])("retains the received body shape for schema failures ($shape)", async ({
  wire,
  contentType,
  shape,
}) => {
  const request = new NextRequest("https://example.test/api/en-US/newsletter/confirm", {
    method: "POST",
    headers: {
      "content-type": contentType,
      "content-length": String(wire.length),
    },
    body: wire,
  });
  const logger = createEndpointLogger(false, "en-US");
  setHttpSecurityContext(logger, request.headers, () => ({ method: "POST" }), request);
  expect(await parseRequestBody(request, logger)).not.toBe(MALFORMED_REQUEST_BODY);
  const evidence = httpValidationEvidence(logger);
  expect(evidence.httpRequestBody).toEqual({
    contentTypeFamily: contentType === "application/json" ? "json" : "urlencoded",
    contentLength: wire.length,
    bodyStreamPresent: true,
    receivedBytes: wire.length,
    receivedCharacters: wire.length,
    parsedShape: shape,
  });
  expect(JSON.stringify(evidence)).not.toContain("fixture-secret");
});


it("distinguishes a missing body stream from an empty submitted stream", async () => {
  const request = new NextRequest("https://example.test/api/en-US/image-generation", {
    method: "POST",
    headers: { "content-type": "application/json", "content-length": "0" },
  });
  const logger = createEndpointLogger(false, "en-US");
  setHttpSecurityContext(logger, request.headers, () => ({ method: "POST" }), request);

  expect(await parseRequestBody(request, logger)).toEqual({});
  expect(httpValidationEvidence(logger).httpRequestBody).toMatchObject({
    bodyStreamPresent: false,
    receivedBytes: 0,
    receivedCharacters: 0,
    parsedShape: "empty",
  });
});

it("leaves numeric range validation to the endpoint after decoding valid JSON", async () => {
  const request = new NextRequest("https://example.com/", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: '{"name":"sample","coefficient":1e310}',
  });
  const result = await parseRequestBody(request, createEndpointLogger(false, "en-US"));
  expect(result).toEqual({ name: "sample", coefficient: Number.POSITIVE_INFINITY });
  expect(z.object({ coefficient: z.number() }).safeParse(result).success).toBe(false);
});

describe("parseSearchParams", () => {
  it("keeps string fields literal while decoding structured fields and numbers", () => {
    const schema = z.object({
      query: z.string(),
      limit: z.number(),
      filter: z.object({ status: z.string() }),
    });
    for (const query of ['{"kind":"message"}', '["message"]', "false", "001"]) {
      const params = new URLSearchParams({
        query,
        limit: "10",
        filter: '{"status":"open"}',
      });
      expect(schema.parse(parseSearchParams(params, schema))).toEqual({
        query,
        limit: 10,
        filter: { status: "open" },
      });
    }
  });

  it("preserves nested string options and string-array entries", () => {
    const schema = z.object({
      table: z
        .object({
          search: z.string().optional(),
          page: z.number(),
          columns: z.array(z.string()).optional(),
        })
        .optional(),
    });
    const parsed = parseSearchParams(
      new URLSearchParams(
        "table.search=00404&table.page=2&table.columns[0]=false&table.columns[1]=123",
      ),
      schema,
    );
    expect(schema.parse(parsed)).toEqual({
      table: { search: "00404", page: 2, columns: ["false", "123"] },
    });
  });

  it("keeps string fields of union options literal", () => {
    // Prod DD4rp3wT6dmB9Myd: an API key named with digits reached the review
    // union as a number and the review refused it.
    const schema = z.object({
      review: z.discriminatedUnion("kind", [
        z.object({
          kind: z.literal("create"),
          name: z.string(),
          cap: z.number().optional(),
        }),
        z.object({ kind: z.literal("revoke"), id: z.string() }),
      ]),
      mixed: z
        .union([
          z.object({ value: z.string() }),
          z.object({ value: z.number() }),
        ])
        .optional(),
    });
    const parsed = parseSearchParams(
      new URLSearchParams(
        "review.kind=create&review.name=2026&review.cap=5&mixed.value=7",
      ),
      schema,
    );
    expect(parsed).toEqual({
      review: { kind: "create", name: "2026", cap: 5 },
      mixed: { value: 7 },
    });
    expect(schema.parse(parsed).review).toEqual({
      kind: "create",
      name: "2026",
      cap: 5,
    });
  });

  it("reads the rows a form sends in a GET address", () => {
    const rows = [
      { productId: "p-1", quantity: 3, tax: { rates: [7, 19] } },
      { productId: "p-2", quantity: 1.5, tax: { rates: [0] } },
    ];
    expect(
      parseSearchParams(new URLSearchParams(serializeGetQuery({ rows }))),
    ).toEqual({ rows });
  });

  it("does not build an array for an absurd index", () => {
    expect(
      parseSearchParams(new URLSearchParams("rows[4000000000].id=1")).rows,
    ).toBeUndefined();
  });

  it("updates existing array entries through dotted paths without losing siblings", () => {
    const query = new URLSearchParams([
      ["lines", '[{"qty":1},{"qty":2}]'],
      ["lines.0.qty", "3"],
      ["lines.1.tags[0]", "paid"],
    ]);
    expect(parseSearchParams(query)).toEqual({
      lines: [{ qty: 3 }, { qty: 2, tags: ["paid"] }],
    });
  });

  it("extends an indexed multipart field with a dotted update", async () => {
    const form = new FormData();
    form.set("lines[0].name", "sample");
    form.set("lines.0.note", "kept");
    const request = new NextRequest("https://example.com/", { method: "POST", body: form });
    expect(await parseRequestBody(request, createEndpointLogger(false, "en-US"))).toEqual({
      lines: [{ name: "sample", note: "kept" }],
    });
  });

  it("parses dot notation into nested objects", () => {
    expect(
      parseSearchParams(
        new URLSearchParams("paginationInfo.page=2&paginationInfo.limit=100"),
      ),
    ).toEqual({ paginationInfo: { page: 2, limit: 100 } });
  });

  it("parses object bracket notation like dot notation", () => {
    expect(
      parseSearchParams(
        new URLSearchParams("paginationInfo[page]=1&paginationInfo[limit]=100"),
      ),
    ).toEqual({ paginationInfo: { page: 1, limit: 100 } });
  });

  it("keeps numeric brackets as array indexes", () => {
    expect(
      parseSearchParams(new URLSearchParams("status[0]=a&status[1]=b")),
    ).toEqual({
      status: ["a", "b"],
    });
    expect(
      parseSearchParams(
        new URLSearchParams("filter[types][0]=x&filter[types][1]=y"),
      ),
    ).toEqual({ filter: { types: ["x", "y"] } });
  });
});

describe("parseRequestBody diagnostic privacy", () => {
  const url =
    "https://example.test/api/en-US/finance/bank/import?private=query-secret";

  function captureDiagnostics(): {
    logs: LoggerMetadata[];
    logger: EndpointLogger;
  } {
    const logs: LoggerMetadata[] = [];
    const capture = (message: string, ...metadata: LoggerMetadata[]): void => {
      logs.push(message, ...metadata);
    };
    return {
      logs,
      logger: {
        isDebugEnabled: true,
        debug: capture,
        error: capture,
        info: capture,
        warn: capture,
        vibe: capture,
      },
    };
  }

  it("reports removed keys through the parser without including their values", async () => {
    const { logger } = captureDiagnostics();
    const keys: string[] = [];
    const request = new NextRequest(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: '{"nested":{"__proto__":"private","name":"kept"}}',
    });
    const body = await parseRequestBody(request, logger, (key) =>
      keys.push(key),
    );
    expect(body).toEqual({ nested: { name: "kept" } });
    expect(keys).toEqual(["__proto__"]);
  });

  it("logs only safe metadata for malformed JSON and multipart JSON", async () => {
    const badJson = '{unquoted-private-narration: "synthetic-secret"}';
    const multipart = new FormData();
    multipart.set("data", badJson);
    multipart.set("private-payee-name", "synthetic row");
    const { logs, logger } = captureDiagnostics();
    for (const req of [
      new NextRequest(url, {
        method: "POST",
        headers: {
          authorization: "Bearer fixture-credential",
          "content-type": "application/json; diagnostic=secret-parameter",
        },
        body: badJson,
      }),
      new NextRequest(url, { method: "POST", body: multipart }),
    ]) {
      expect(await parseRequestBody(req, logger)).toBe(MALFORMED_REQUEST_BODY);
    }
    expect(logs).toContainEqual(
      expect.objectContaining({
        contentTypeFamily: "json",
        bodyStage: "decode-json",
        refusalDetail: expect.objectContaining({
          jsonFailure: { inputShape: "starts-with-object", parserReason: "syntax" },
        }),
      }),
    );
    expect(logs).toContainEqual(
      expect.objectContaining({
        contentTypeFamily: "multipart",
        bodyStage: "decode-multipart-json",
        refusalDetail: expect.objectContaining({
          jsonFailure: { inputShape: "starts-with-object", parserReason: "syntax" },
        }),
      }),
    );
    const receipts = logs.flatMap((entry) => {
      const { evidence } = takeOccurrenceEvidence([entry]);
      return evidence ? [evidence] : [];
    });
    expect(receipts).toEqual([
      expect.objectContaining({
        bodyStage: "decode-json",
        contentTypeFamily: "json",
        receivedBytes: Buffer.byteLength(badJson),
        receivedCharacters: badJson.length,
        jsonInputShape: "starts-with-object",
        jsonParserReason: "syntax",
        authorizationPresent: true,
        pageBuildPresent: false,
      }),
      expect.objectContaining({
        bodyStage: "decode-multipart-json",
        contentTypeFamily: "multipart",
        receivedCharacters: badJson.length,
        jsonInputShape: "starts-with-object",
        jsonParserReason: "syntax",
        authorizationPresent: false,
      }),
    ]);
    const diagnostics = JSON.stringify(logs);
    for (const value of [
      "unquoted-private-narration",
      "synthetic-secret",
      "fixture-credential",
      "private-payee-name",
      "secret-parameter",
      "query-secret",
    ]) {
      expect(diagnostics).not.toContain(value);
    }
  });

  it("counts a complete body that is no JSON from a guest posing as our page", async () => {
    const origin = new URL(coreEnv.NEXT_PUBLIC_APP_URL).origin;
    const badJson = "{accepted: true}";
    const post = async (overrides: Record<string, string>): Promise<string> => {
      const { logs, logger } = captureDiagnostics();
      const request = new NextRequest(`${origin}/api/en-GLOBAL/fixture`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "content-length": String(badJson.length),
          "user-agent": "Mozilla/5.0",
          origin,
          referer: `${origin}/en-GLOBAL/threads/incognito/new`,
          cookie: "lead_id=fixture",
          ...overrides,
        },
        body: badJson,
      });
      expect(await parseRequestBody(request, logger)).toBe(
        MALFORMED_REQUEST_BODY,
      );
      return String(logs[0]);
    };
    const scripted = OperationalOutcome.BROWSER_IMPERSONATING_SCRIPT_REJECTED;
    expect(await post({ "accept-language": "en" })).toBe(scripted);
    const kept: Record<string, string>[] = [
      // Cut off on the way: a page of ours may have sent it whole.
      { "content-length": String(badJson.length + 9) },
      { "x-vibe-document-edge-request": crypto.randomUUID() },
      { "x-api-key": "fixture" },
      { origin: "https://partner.example" },
    ];
    for (const overrides of kept) {
      expect(await post({ "accept-language": "en", ...overrides })).toBe(
        "[Request Parser] Malformed request body",
      );
    }
  });

  it("distinguishes a JSON decoder reaching the end of the body", async () => {
    const { logs, logger } = captureDiagnostics();
    const request = new NextRequest(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: '{"label":',
    });

    expect(await parseRequestBody(request, logger)).toBe(MALFORMED_REQUEST_BODY);
    expect(logs).toContainEqual(
      expect.objectContaining({
        refusalDetail: expect.objectContaining({
          jsonFailure: {
            inputShape: "starts-with-object",
            parserReason: "premature-end",
          },
        }),
      }),
    );
  });

  it("reports JSON syntax categories and counts bytes without quoting the decoder", async () => {
    const { logs, logger } = captureDiagnostics();
    const body = '{"label":"é",}';
    const request = new NextRequest(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body,
    });

    expect(await parseRequestBody(request, logger)).toBe(MALFORMED_REQUEST_BODY);
    expect(logs).toContainEqual(
      expect.objectContaining({
        refusalDetail: expect.objectContaining({
          receivedCharacters: body.length,
          receivedBytes: Buffer.byteLength(body),
          jsonFailure: {
            inputShape: "starts-with-object",
            parserReason: "invalid-property-name",
          },
        }),
      }),
    );
    expect(JSON.stringify(logs)).not.toContain("é");
  });

  it("stops a missing declared request body before schema validation", async () => {
    const { logs, logger } = captureDiagnostics();
    for (const contentType of ["application/json", "application/x-www-form-urlencoded", "multipart/form-data; boundary=example"]) {
      const request = new NextRequest(url, {
        method: "POST",
        headers: { "content-type": contentType, "content-length": "24" },
      });
      expect(await parseRequestBody(request, logger)).toBe(MALFORMED_REQUEST_BODY);
    }
    expect(
      logs.filter((log) => log === "Request body empty despite Content-Length"),
    ).toHaveLength(3);
    expect(logs).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ bodyStage: "read-body", receivedBytes: 0 }),
      ]),
    );
  });

  it("keeps multipart content in the parsed request and emits only counts", async () => {
    const multipart = new FormData();
    multipart.set(
      "data",
      JSON.stringify({ "private-draft-name": "synthetic row" }),
    );
    multipart.set(
      "fileUpload.files[]",
      new File(["fixture"], "sensitive-statement.csv"),
    );
    const { logs, logger } = captureDiagnostics();
    const req = new NextRequest(url, { method: "POST", body: multipart });
    expect(await parseRequestBody(req, logger)).toMatchObject({
      "private-draft-name": "synthetic row",
      fileUpload: {
        files: [expect.objectContaining({ name: "sensitive-statement.csv" })],
      },
    });
    expect(logs).toContainEqual({
      jsonFieldCount: 1,
      multipartFieldCount: 1,
      mergedFieldCount: 2,
    });
    expect(JSON.stringify(logs)).not.toContain("private-draft-name");
    expect(JSON.stringify(logs)).not.toContain("sensitive-statement.csv");
  });

  it("keeps the submitted MIME type when the runtime leaves an indexed File typeless", async () => {
    const typed = new File(["sample"], "note.invalid", { type: "text/plain" });
    const form = objectToFormData({
      attachments: [typed, new File(["other"], "plain.invalid")],
    });
    const request = new NextRequest("https://example.com/api/upload", {
      method: "POST",
      body: form,
    });

    const { logger } = captureDiagnostics();
    const result = await parseRequestBody(request, logger);
    const parsed = z.object({ attachments: z.array(z.instanceof(File)) }).parse(result);
    expect(parsed.attachments.map(({ name, type }) => [name, type])).toEqual([
      ["note.invalid", typed.type],
      ["plain.invalid", ""],
    ]);
    expect(await parsed.attachments[0]?.text()).toBe("sample");
    expect(result).toEqual({ attachments: parsed.attachments });
  });

  it("restores escaped file indexes only at mixed JSON placeholders", async () => {
    const multipart = new FormData();
    multipart.set("data", JSON.stringify({ attachments: [null, "existing"] }));
    multipart.set("attachments%5B0%5D", new File(["photo"], "a.png"));
    multipart.set("attachments%5B1%5D", new File(["other"], "b.png"));
    const request = new NextRequest(url, { method: "POST", body: multipart });
    const { logger } = captureDiagnostics();
    expect(await parseRequestBody(request, logger)).toMatchObject({
      attachments: [expect.objectContaining({ name: "a.png", size: 5 }), "existing"],
      "attachments%5B1%5D": expect.objectContaining({ name: "b.png" }),
    });
  });
});

/**
 * Prod outage 2026-11-29: `?__proto__[x]=1` walked into Object.prototype and
 * wrote an enumerable key onto it. Next.js walks the loader tree with
 * `for...in`, so every page then 500ed until the process restarted.
 */
describe("request parsing never pollutes prototypes", () => {
  const PROBE = "zzpollutionprobe";

  function prototypeKeys(): string[] {
    const keys: string[] = [];
    // oxlint-disable-next-line guard-for-in -- the test looks for inherited keys
    for (const key in {}) {
      keys.push(key);
    }
    return keys;
  }

  function assertClean(): void {
    expect(Object.hasOwn(Object.prototype, PROBE)).toBe(false);
    expect(Object.hasOwn(Object.prototype, "0")).toBe(false);
    expect(Object.hasOwn(Array.prototype, PROBE)).toBe(false);
    expect(prototypeKeys()).toEqual([]);
  }

  const queries = [
    `__proto__.${PROBE}=1`,
    `__proto__[${PROBE}]=x`,
    `__proto__[${PROBE}][deep]=x`,
    `constructor.prototype.${PROBE}=abc`,
    `constructor[prototype][${PROBE}]=abc`,
    `__proto__[0]=x`,
    `a.__proto__.${PROBE}=1`,
    `a[0].__proto__.${PROBE}=1`,
    `__proto__.b[0]=x`,
    `filter={"__proto__":{"${PROBE}":1}}`,
  ];

  for (const query of queries) {
    it(`ignores prototype hops in ?${query}`, () => {
      const parsed = parseSearchParams(new URLSearchParams(query));
      assertClean();
      expect(JSON.stringify(parsed)).not.toContain(PROBE);
    });
  }

  it("nests inherited member names as own data, never into the builtin", () => {
    expect(
      parseSearchParams(new URLSearchParams(`toString.${PROBE}=1`)),
    ).toEqual({
      toString: { [PROBE]: 1 },
    });
    expect(Object.hasOwn(Object.prototype.toString, PROBE)).toBe(false);
    assertClean();
  });

  it("still parses normal keys next to a hostile one", () => {
    expect(
      parseSearchParams(
        new URLSearchParams(
          `__proto__[${PROBE}]=1&paginationInfo[page]=2&status[0]=a`,
        ),
      ),
    ).toEqual({ paginationInfo: { page: 2 }, status: ["a"] });
    assertClean();
  });

  it("keeps a loader-tree style for...in walk intact after hostile queries", () => {
    for (const query of queries) {
      parseSearchParams(new URLSearchParams(query));
    }
    const parallelRoutes = { children: ["__PAGE__", {}, {}] };
    const visited: string[] = [];
    // oxlint-disable-next-line guard-for-in -- mirrors Next.js getDynamicStaleTime
    for (const key in parallelRoutes) {
      visited.push(key);
    }
    expect(visited).toEqual(["children"]);
  });

  const url = "https://example.test/api/en-US/vibe/env/settings";
  const silentLogger: EndpointLogger = {
    isDebugEnabled: false,
    debug: () => undefined,
    error: () => undefined,
    info: () => undefined,
    warn: () => undefined,
    vibe: () => undefined,
  };

  it("drops __proto__ keys from JSON bodies", async () => {
    const req = new NextRequest(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: `{"name":"ok","__proto__":{"${PROBE}":1},"nested":{"__proto__":{"${PROBE}":2}}}`,
    });
    const body = await parseRequestBody(req, silentLogger);
    expect(body).toEqual({ name: "ok", nested: {} });
    expect(Object.getPrototypeOf(body)).toBe(null);
    assertClean();
  });

  it("ignores prototype hops in multipart field names and merged JSON", async () => {
    const multipart = new FormData();
    multipart.set("data", `{"__proto__":{"${PROBE}":1},"title":"ok"}`);
    multipart.set(`__proto__.${PROBE}`, "x");
    multipart.set(`constructor[prototype].${PROBE}`, "x");
    multipart.set(`__proto__[0]`, "x");
    multipart.set(`__proto__[0].${PROBE}`, "x");
    multipart.set(`fileUpload.__proto__.${PROBE}`, "x");
    multipart.set("fileUpload.files[]", new File(["fixture"], "a.csv"));
    const req = new NextRequest(url, { method: "POST", body: multipart });
    const body = await parseRequestBody(req, silentLogger);
    assertClean();
    expect(body).toMatchObject({
      title: "ok",
      fileUpload: { files: [expect.objectContaining({ name: "a.csv" })] },
    });
    expect(Object.keys(body ?? {}).toSorted()).toEqual(["fileUpload", "title"]);
  });

  it("ignores __proto__ in urlencoded bodies", async () => {
    const req = new NextRequest(url, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: `__proto__=x&List-Unsubscribe=One-Click`,
    });
    const body = await parseRequestBody(req, silentLogger);
    expect(body).toEqual({ "List-Unsubscribe": "One-Click" });
    expect(Object.getPrototypeOf(body)).toBe(null);
    assertClean();
  });

  it("reads a bare List-Unsubscribe=One-Click body under another content type as a form", async () => {
    for (const headers of [new Headers({ "content-type": "text/plain" }), new Headers()]) {
      const req = new NextRequest(url, {
        method: "POST",
        headers,
        body: "List-Unsubscribe=One-Click",
      });
      const body = await parseRequestBody(req, silentLogger);
      expect(body).toEqual({ "List-Unsubscribe": "One-Click" });
    }
    const json = new NextRequest(url, {
      method: "POST",
      headers: { "content-type": "text/plain" },
      body: '{"a":1}',
    });
    expect(await parseRequestBody(json, silentLogger)).toEqual({ a: 1 });
  });
});

/**
 * Hardening after the 2026-11-29 outage: even if Object.prototype IS polluted
 * (some other bug, some dependency), parsed request data must not pick up the
 * inherited value. Zod reads `input[key]` per schema key, so a normal object
 * would fill every missing optional field of every request.
 */
describe("parsed request data has no prototype to inherit from", () => {
  const schema = z.object({
    name: z.string(),
    role: z.string().optional(),
    nested: z.object({ isAdmin: z.boolean().optional() }).optional(),
  });
  const url = "https://example.test/api/en-US/vibe/env/settings";
  const silentLogger: EndpointLogger = {
    isDebugEnabled: false,
    debug: () => undefined,
    error: () => undefined,
    info: () => undefined,
    warn: () => undefined,
    vibe: () => undefined,
  };

  function withPollution<T>(run: () => T): T {
    Object.defineProperty(Object.prototype, "role", {
      value: "enums.userRole.admin",
      enumerable: true,
      configurable: true,
      writable: true,
    });
    Object.defineProperty(Object.prototype, "isAdmin", {
      value: true,
      enumerable: true,
      configurable: true,
      writable: true,
    });
    try {
      return run();
    } finally {
      Reflect.deleteProperty(Object.prototype, "role");
      Reflect.deleteProperty(Object.prototype, "isAdmin");
    }
  }

  it("query data: missing optional fields stay missing under pollution", () => {
    const parsed = parseSearchParams(new URLSearchParams("name=ok&nested.x=1"));
    expect(Object.getPrototypeOf(parsed)).toBe(null);
    const result = withPollution(() => schema.safeParse(parsed));
    expect(result.success).toBe(true);
    expect(result.data?.role).toBeUndefined();
    expect(result.data?.nested?.isAdmin).toBeUndefined();
  });

  it("query JSON values are detached too", () => {
    const parsed = parseSearchParams(
      new URLSearchParams(`name=ok&nested={"x":1}`),
    );
    const result = withPollution(() => schema.safeParse(parsed));
    expect(result.data?.nested?.isAdmin).toBeUndefined();
  });

  it("JSON body: missing optional fields stay missing under pollution", async () => {
    const req = new NextRequest(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "ok", nested: {} }),
    });
    const body = await parseRequestBody(req, silentLogger);
    const result = withPollution(() => schema.safeParse(body));
    expect(result.success).toBe(true);
    expect(result.data?.role).toBeUndefined();
    expect(result.data?.nested?.isAdmin).toBeUndefined();
  });

  it("multipart body keeps files intact while detaching objects", async () => {
    const multipart = new FormData();
    multipart.set("data", JSON.stringify({ name: "ok", nested: {} }));
    multipart.set("fileUpload.file", new File(["fixture"], "a.csv"));
    const req = new NextRequest(url, { method: "POST", body: multipart });
    const body = await parseRequestBody(req, silentLogger);
    expect(Object.getPrototypeOf(body)).toBe(null);
    const upload =
      typeof body === "object" && body !== null && "fileUpload" in body
        ? body.fileUpload
        : undefined;
    expect(
      typeof upload === "object" && upload !== null && "file" in upload
        ? upload.file instanceof File
        : false,
    ).toBe(true);
    const result = withPollution(() => schema.safeParse(body));
    expect(result.data?.role).toBeUndefined();
  });

  it("the same input on a normal object WOULD inherit (control)", () => {
    const result = withPollution(() =>
      schema.safeParse({ name: "ok", nested: {} }),
    );
    expect(result.data?.role).toBe("enums.userRole.admin");
  });
});

describe("chunked request bodies", () => {
  const url = "https://example.test/api/en-US/agent/chat/threads";
  const silentLogger = createEndpointLogger(false, "en-US");

  /** A body sent without Content-Length (Transfer-Encoding: chunked). */
  function chunkedRequest(
    chunks: readonly Uint8Array[],
    contentType: string,
  ): { request: NextRequest; pulledBytes: () => number } {
    let index = 0;
    let pulled = 0;
    const body = new ReadableStream<Uint8Array>({
      pull(controller): void {
        const chunk = chunks[index++];
        if (!chunk) {
          controller.close();
          return;
        }
        pulled += chunk.byteLength;
        controller.enqueue(chunk);
      },
    });
    const request = new NextRequest(url, {
      method: "POST",
      headers: { "content-type": contentType },
      body,
    });
    expect(request.headers.get("content-length")).toBeNull();
    return { request, pulledBytes: () => pulled };
  }

  it("stops reading a chunked body once it passes the limit", async () => {
    const megabyte = new Uint8Array(1024 * 1024).fill(0x20);
    const chunkCount = MAX_REQUEST_BODY_BYTES / megabyte.byteLength + 8;
    const chunks = Array.from({ length: chunkCount }, () => megabyte);
    const { request, pulledBytes } = chunkedRequest(chunks, "application/json");

    const body = await parseRequestBody(request, silentLogger);

    expect(body).toBeInstanceOf(RequestBodyTooLarge);
    if (!(body instanceof RequestBodyTooLarge)) {
      return;
    }
    expect(body.receivedBytes).toBeGreaterThan(MAX_REQUEST_BODY_BYTES);
    // Reading stopped at the first chunk over the limit, not at the end.
    expect(pulledBytes()).toBeLessThan(
      MAX_REQUEST_BODY_BYTES + 4 * megabyte.byteLength,
    );
  });

  it("parses chunked JSON and multipart bodies under the limit", async () => {
    const encoder = new TextEncoder();
    const json = chunkedRequest(
      [encoder.encode('{"name":'), encoder.encode('"ok"}')],
      "application/json",
    );
    expect(await parseRequestBody(json.request, silentLogger)).toEqual({
      name: "ok",
    });

    const form = new FormData();
    form.set("data", JSON.stringify({ threadId: "thread-1" }));
    form.set("file", new File(["hello"], "hello.txt", { type: "text/plain" }));
    const encoded = new Response(form);
    const contentType = encoded.headers.get("content-type") ?? "";
    const bytes = new Uint8Array(await encoded.arrayBuffer());
    const multipart = chunkedRequest(
      [bytes.subarray(0, 40), bytes.subarray(40)],
      contentType,
    );
    const parsed = await parseRequestBody(multipart.request, silentLogger);
    expect(parsed).toMatchObject({ threadId: "thread-1" });
    const file =
      typeof parsed === "object" && parsed !== null && "file" in parsed
        ? parsed.file
        : undefined;
    expect(file).toBeInstanceOf(File);
    if (file instanceof File) {
      expect(await file.text()).toBe("hello");
    }
  });
});
