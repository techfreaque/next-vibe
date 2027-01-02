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
  const health = createConnectionHealth(logger, () => Promise.resolve());
  health.opened(page("a"), "websocket");
  health.opened(page("b"), "long-poll");
  health.opened(page("c", { selfHub: true }), "websocket");
  health.opened(page("d", { connectorInstanceId: "peer" }), "websocket");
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

it("counts a connection by its first subscribe and by its end", async () => {
  const silent = (): undefined => undefined;
  const logger: EndpointLogger = {
    isDebugEnabled: false,
    debug: silent,
    info: silent,
    warn: silent,
    vibe: silent,
    error: silent,
  };
  let written: Record<string, number> = {};
  const health = createConnectionHealth(logger, (hour, counts) => {
    written = counts;
    return Promise.resolve();
  });
  const held = page("a", { lineMoment: "resume" });
  const lostRace = page("a", { lineMoment: "resume" });
  const old = page("b");
  for (const data of [held, lostRace, old]) {
    health.opened(data, "websocket");
  }
  health.used(held);
  health.used(held);
  health.used(old);
  health.closed(lostRace, 1000, NOW + 10);
  health.closed(held, 1001, NOW + 90_000);
  health.closed(old, 1006, NOW + 1_000);
  health.request(
    new Headers({ "x-vibe-line": "write.steady;connect-late.resume=2" }),
  );
  health.request(new Headers());
  health.flush(true);
  await Bun.sleep(1);
  expect(written).toEqual({
    "none/unknown/websocket.resume.opened": 1,
    "none/unknown/websocket.resume.left": 1,
    "none/unknown/websocket.unsaid.opened": 1,
    "none/unknown/websocket.unsaid.cut-early": 1,
    "none/unknown/write.steady.arrived": 1,
    "none/unknown/connect-late.resume": 2,
  });
});
