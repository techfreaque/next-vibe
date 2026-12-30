import { beforeAll, beforeEach, describe, expect, it, mock } from "bun:test";

import { UserPermissionRole } from "../../../identity/roles/enum";
import { OperationalOutcome, OUTCOME_REPORT_PREFIX } from "../../operational-outcomes";

import type { ClientLogRepository as Repository } from "./repository";

const counted: [string, number][] = [];
const SKEW = OperationalOutcome.HTTP_RESPONSE_BUILD_SKEW;

let ClientLogRepository: typeof Repository;

async function report(key: string): Promise<boolean> {
  const answer = await ClientLogRepository.log(
    {
      level: "warn",
      message: `${OUTCOME_REPORT_PREFIX}${key}`,
      metadata: [],
    },
    "en-GLOBAL",
    { isPublic: true, leadId: crypto.randomUUID(), roles: [UserPermissionRole.PUBLIC] },
  );
  return answer.success;
}

describe("the endpoint an old page could not read", () => {
  beforeAll(async () => {
    const counter = await import("../operational-outcome-counter");
    await mock.module("../operational-outcome-counter", () => ({
      ...counter,
      recordOperationalOutcome: (key: string, count: number): Promise<void> => {
        counted.push([key, count]);
        return Promise.resolve();
      },
    }));
    ({ ClientLogRepository } = await import("./repository"));
  });

  beforeEach(() => {
    counted.length = 0;
  });

  it("is counted by its name", async () => {
    const key = `${SKEW} [endpoint: vibe/agent/chat/threads/[threadId]/messages/GET]`;
    expect(await report(key)).toBe(true);
    expect(counted).toEqual([[key, 1]]);
  });

  it("is not counted when no such endpoint exists", async () => {
    expect(await report(`${SKEW} [endpoint: made/up/GET]`)).toBe(true);
    expect(counted).toEqual([]);
  });

  it("leaves other breakdowns alone", async () => {
    const key = `${OperationalOutcome.STALE_TAB_RELOADED} [busy: none]`;
    expect(await report(key)).toBe(true);
    expect(counted).toEqual([[key, 1]]);
  });
});
