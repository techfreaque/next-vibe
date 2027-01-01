import { beforeAll, beforeEach, describe, expect, it, mock } from "bun:test";

import { NextRequest } from "next-vibe/ui/lib/request";

import { UserPermissionRole } from "../../../identity/roles/enum";
import { OperationalOutcome } from "../../operational-outcomes";
import { createEndpointLogger } from "../../server";

import type { ClientLogRepository as Repository } from "./repository";

const counted: [string, number][] = [];
const persisted: string[] = [];
let hostingAsn: number | null = null;
let ClientLogRepository: typeof Repository;

async function report(gatewayOutsideOurEdges: boolean): Promise<void> {
  const answer = await ClientLogRepository.log(
    {
      level: "warn",
      message: "Resource failed to load: <script> gateway outside our edges",
      metadata: [{ responseStatus: 503, gatewayOutsideOurEdges }],
    },
    "en-GLOBAL",
    {
      isPublic: true,
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.PUBLIC],
    },
    new NextRequest("https://example.com/api/en-GLOBAL/client-log", {
      method: "POST",
      headers: {
        "user-agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/133.0.6943.141 Safari/537.36",
        "accept-language": "en",
      },
    }),
    createEndpointLogger(false, "en-GLOBAL"),
  );
  expect(answer.success).toBe(true);
}

describe("an app file refused by a gateway that is not our edge", () => {
  beforeAll(async () => {
    const counter = await import("../operational-outcome-counter");
    const persist = await import("../../db-persist");
    const lookup = await import("@/leads/geo/asn/lookup");
    await mock.module("../operational-outcome-counter", () => ({
      ...counter,
      recordOperationalOutcome: (key: string, count: number): Promise<void> => {
        counted.push([key, count]);
        return Promise.resolve();
      },
    }));
    await mock.module("../../db-persist", () => ({
      ...persist,
      persistErrorLog: (level: string, message: string): void => {
        persisted.push(`${level} ${message}`);
      },
    }));
    await mock.module("@/leads/geo/asn/lookup", () => ({
      ...lookup,
      hostingAsnFromCache: (): number | null => hostingAsn,
    }));
    ({ ClientLogRepository } = await import("./repository"));
  });

  beforeEach(() => {
    counted.length = 0;
    persisted.length = 0;
  });

  it("is counted for an automated client", async () => {
    hostingAsn = 64500;
    await report(true);
    expect(counted).toEqual([
      [OperationalOutcome.AUTOMATED_CLIENT_GATEWAY_FAILURE, 1],
    ]);
    expect(persisted).toEqual([]);
  });

  it("stays a warning for a visitor", async () => {
    hostingAsn = null;
    await report(true);
    expect(counted).toEqual([]);
    expect(persisted).toHaveLength(1);
    expect(persisted[0]).toStartWith("warn [client] Resource failed");
  });

  it("stays a warning when our edge answered the automated client", async () => {
    hostingAsn = 64500;
    await report(false);
    expect(counted).toEqual([]);
    expect(persisted).toHaveLength(1);
  });
});
