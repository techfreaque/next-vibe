import { afterEach, describe, expect, it } from "bun:test";
import { CORTEX_EXISTS_MAX_PATHS } from "next-vibe/agent/cortex/exists/definition";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { createEndpointLogger } from "next-vibe/logger/server";

import {
  requestCortexExists,
  resetCortexExistsBatcherForTest,
} from "./markdown-cortex-links";

const user: JwtPrivatePayloadType = {
  id: "00000000-0000-4000-8000-000000000001",
  leadId: "00000000-0000-4000-8000-000000000002",
  isPublic: false,
  roles: [],
};

const logger = createEndpointLogger(false, "en-GLOBAL");

describe("requestCortexExists batcher", () => {
  afterEach(() => {
    resetCortexExistsBatcherForTest();
  });

  it("coalesces concurrent per-message checks into one deduplicated POST and caches results", async () => {
    const calls: Array<readonly string[]> = [];
    const fetchBatch = async (
      paths: readonly string[],
    ): Promise<
      readonly { path: string; exists: boolean; resolvedPath: string }[]
    > => {
      calls.push(paths);
      return Promise.resolve(
        paths.map((path) => ({ path, exists: true, resolvedPath: path })),
      );
    };

    const unique = [
      "/documents/a.md",
      "/documents/b.md",
      "/documents/c.md",
      "/documents/d.md",
      "/documents/e.md",
    ];
    const requests = Array.from({ length: 40 }, (_, index) =>
      requestCortexExists(
        user,
        "en-GLOBAL",
        logger,
        [unique[index % unique.length] ?? "/documents/a.md"],
        fetchBatch,
      ),
    );
    const settled = await Promise.all(requests);
    expect(calls).toHaveLength(1);
    expect(calls[0]).toEqual(unique);
    expect(settled[0]?.get("/documents/a.md")?.exists).toBe(true);
    expect(settled[39]?.get("/documents/e.md")?.exists).toBe(true);

    // Follow-up check for the same paths hits cache with zero extra POSTs.
    const cached = await requestCortexExists(
      user,
      "en-GLOBAL",
      logger,
      ["/documents/a.md", "/documents/c.md"],
      fetchBatch,
    );
    expect(calls).toHaveLength(1);
    expect(cached.get("/documents/c.md")?.exists).toBe(true);
  });

  it("chunks coalesced batches at CORTEX_EXISTS_MAX_PATHS", async () => {
    const calls: Array<readonly string[]> = [];
    const fetchBatch = async (
      paths: readonly string[],
    ): Promise<
      readonly { path: string; exists: boolean; resolvedPath: string }[]
    > => {
      calls.push(paths);
      return Promise.resolve(
        paths.map((path) => ({ path, exists: true, resolvedPath: path })),
      );
    };

    const paths = Array.from(
      { length: CORTEX_EXISTS_MAX_PATHS + 5 },
      (_, i) => `/documents/file-${String(i)}.md`,
    );
    const results = await Promise.all(
      paths.map((path) =>
        requestCortexExists(user, "en-GLOBAL", logger, [path], fetchBatch),
      ),
    );
    expect(calls).toHaveLength(2);
    expect(calls[0]).toHaveLength(CORTEX_EXISTS_MAX_PATHS);
    expect(calls[1]).toHaveLength(5);
    expect(results.at(-1)?.get(paths.at(-1) ?? "")?.exists).toBe(true);
  });
});
