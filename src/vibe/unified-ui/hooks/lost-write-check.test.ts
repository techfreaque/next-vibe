/**
 * The question "did my write arrive?" takes the line that just lost the write.
 * Lost as well, it is no second failure: the write reports how it ended.
 */
import { afterEach, describe, expect, it } from "bun:test";

import historyDefinitions from "../../agent/media/media-studio/history/definition";
import type { CreateApiEndpointAny } from "../../core/definition/endpoint-base";
import type { EndpointLogger } from "../../logger/types";
import { OperationalOutcome } from "../../logger/operational-outcomes";

const realFetch = globalThis.fetch;
const rows: { level: string; message: string }[] = [];
const log =
  (level: string) =>
  (message: string): void => {
    rows.push({ level, message });
  };
const logger: EndpointLogger = {
  isDebugEnabled: false,
  debug: () => undefined,
  info: log("info"),
  warn: log("warn"),
  vibe: () => undefined,
  error: log("error"),
};

async function ask(asksAboutLostWrite: boolean): Promise<boolean> {
  const { callApi } = await import("./call-api");
  const result = await callApi<CreateApiEndpointAny>(
    historyDefinitions.GET,
    logger,
    {
      isPublic: true,
      leadId: "00000000-0000-4000-8000-000000000002",
      roles: [],
    },
    "en-GLOBAL",
    { paginationInfo: { page: 1, limit: 1 } },
    undefined,
    undefined,
    { asksAboutLostWrite },
  );
  return result.success;
}

afterEach(() => {
  globalThis.fetch = realFetch;
  rows.length = 0;
});

describe("a check for a lost write", () => {
  it("leaves the report to the write when the line loses it too", async () => {
    let calls = 0;
    globalThis.fetch = Object.assign(
      () => {
        calls += 1;
        return Promise.reject(new TypeError("Failed to fetch"));
      },
      { preconnect: () => undefined },
    );
    expect(await ask(true)).toBe(false);
    expect(calls).toBeGreaterThan(0);
    expect(rows.filter(({ level }) => level === "error")).toEqual([]);
    expect(
      rows.filter(
        ({ message }) =>
          message === OperationalOutcome.HTTP_LOST_WRITE_CHECK_UNANSWERED,
      ),
    ).toHaveLength(calls);

    rows.length = 0;
    expect(await ask(false)).toBe(false);
    expect(rows.some(({ level }) => level === "error")).toBe(true);
  });

  it("still reports a check our server answered with an error", async () => {
    globalThis.fetch = Object.assign(
      () =>
        Promise.resolve(
          Response.json(
            { success: false, message: "fixture failure" },
            { status: 500 },
          ),
        ),
      { preconnect: () => undefined },
    );
    expect(await ask(true)).toBe(false);
    expect(rows.some(({ level }) => level === "error")).toBe(true);
  });
});
