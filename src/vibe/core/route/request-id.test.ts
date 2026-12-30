/**
 * The server half of request-id propagation: the Next handler adopts a
 * well-formed client id (else mints one) and the server logger stamps it on
 * every persisted row without splitting the error_logs fingerprint.
 */

import { hostname } from "node:os";

import { describe, expect, it, mock } from "bun:test";

import { REQUEST_ID_HEADER_NAME } from "@/env/constants";

import * as dbPersistence from "../../logger/db-persist";
import type { LoggerMetadata } from "../../logger/types";

interface PersistCall {
  extraMeta: LoggerMetadata[];
  ignoreKeys: ReadonlySet<string> | undefined;
}
const persisted: PersistCall[] = [];

type PersistArgs = [
  level: string,
  message: string,
  error: LoggerMetadata,
  extraMeta: LoggerMetadata[],
  locale: string,
  options?: { fingerprintIgnoreKeys?: ReadonlySet<string> },
];

const persistence = { ...dbPersistence };
void mock.module("../../logger/db-persist", () => ({
  ...persistence,
  startErrorLogReplay: (): void => undefined,
  persistErrorLog: (...args: PersistArgs): void => {
    persisted.push({
      extraMeta: args[3],
      ignoreKeys: args[5]?.fingerprintIgnoreKeys,
    });
  },
}));

describe("request id on the server", () => {
  it("adopts a well-formed client id and mints one otherwise", async () => {
    const { resolveRequestId } = await import("./next-handler");
    const { NextRequest } = await import("next-vibe/ui/lib/request");
    const id = "4b0c1d7e-8f1a-4c2b-9d3e-5f6a7b8c9d0e";
    const withId = new NextRequest("http://localhost/api/en-GLOBAL/x", {
      headers: { [REQUEST_ID_HEADER_NAME]: id },
    });
    expect(resolveRequestId(withId)).toBe(id);

    const hostile = new NextRequest("http://localhost/api/en-GLOBAL/x", {
      headers: { [REQUEST_ID_HEADER_NAME]: "<script>alert(1)</script>" },
    });
    const minted = resolveRequestId(hostile);
    expect(minted).not.toContain("<");
    expect(minted.length).toBeGreaterThanOrEqual(8);
  });

  it("logger stamps requestId on persisted rows, outside the fingerprint", async () => {
    const previous = process.env["VIBE_LOG_TARGET"];
    process.env["VIBE_LOG_TARGET"] = "db";
    try {
      const { createEndpointLogger } = await import("../../logger/server");
      const logger = createEndpointLogger(false, "en-GLOBAL", {
        requestId: "req-abc12345",
      });
      logger.error("server failure", { endpoint: "x/GET" });
      logger.warn("server warning");
    } finally {
      process.env["VIBE_LOG_TARGET"] = previous;
    }
    const last = persisted.slice(-2);
    expect(last).toHaveLength(2);
    for (const call of last) {
      expect(call.extraMeta).toContainEqual({
        requestId: "req-abc12345",
        node: hostname(),
      });
      expect(call.ignoreKeys?.has("requestId")).toBe(true);
      expect(call.ignoreKeys?.has("node")).toBe(true);
    }
  });
});
