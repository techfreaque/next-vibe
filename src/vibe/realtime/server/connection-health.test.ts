import { expect, it } from "bun:test";

import { UserPermissionRole } from "../../identity/roles/enum";
import { OperationalOutcome } from "../../logger/operational-outcomes";
import type { EndpointLogger, LoggerMetadata } from "../../logger/types";
import { createConnectionHealth } from "./connection-health";
import type { WsConnectionDataWithProxy } from "./realtime-peer";

const NOW = 1_000_000;

function page(
  visitor: string,
  more: Partial<WsConnectionDataWithProxy> = {},
): WsConnectionDataWithProxy {
  return {
    user: {
      isPublic: true,
      leadId: "00000000-0000-0000-0000-000000000000",
      roles: [UserPermissionRole.PUBLIC],
    },
    channels: new Set(["a"]),
    connectedAt: NOW,
    lastInboundAt: NOW,
    pongCount: 1,
    browserHandshake: true,
    securityIp: visitor,
    ...more,
  };
}

it("counts opened pages, and cuts only when they hit many visitors at once", () => {
  const counts: { outcome: string; sample: LoggerMetadata | undefined }[] = [];
  const logger: EndpointLogger = {
    isDebugEnabled: false,
    debug: () => undefined,
    info: (outcome, sample) => {
      counts.push({ outcome, sample });
    },
    warn: () => undefined,
    vibe: () => undefined,
    error: () => undefined,
  };
  const health = createConnectionHealth(logger);
  health.opened(page("a"));
  health.opened(page("b"));
  health.opened(page("c", { selfHub: true }));
  health.opened(page("d", { connectorInstanceId: "peer" }));
  // One visitor on a bad line, and five lines that broke at different times.
  for (let i = 0; i < 20; i++) {
    health.cut(page("a"), NOW + i * 10);
  }
  for (let i = 0; i < 5; i++) {
    health.cut(page(`late-${i}`), NOW + 10_000 + i * 2_000);
  }
  health.flush();
  expect(counts).toEqual([
    { outcome: OperationalOutcome.WS_OPENED, sample: { outcomeCount: 2 } },
  ]);

  // Our edge went away under seven visitors.
  for (let i = 0; i < 7; i++) {
    health.cut(page(`edge-${i}`), NOW + 60_000 + i * 50);
  }
  health.flush();
  health.flush();
  expect(counts.slice(1)).toEqual([
    {
      outcome: OperationalOutcome.WS_CUT_TOGETHER,
      sample: { outcomeCount: 7 },
    },
  ]);
});
