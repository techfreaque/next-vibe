import { expect, it, spyOn } from "bun:test";

import { announceDrainHandoff } from "../../agent/ai-stream/repository/revival/drain-handoff-signal";
import { RevivalRepository } from "../../execute-tool/revival/repository";
import type { JwtPrivatePayloadType } from "../../identity/auth/types";
import { UserPermissionRole } from "../../identity/roles/enum";
import { createEndpointLogger } from "../../logger/server";
import { startWebSocketServer } from "./server";

const logger = createEndpointLogger(false, "en-US");
const actor: JwtPrivatePayloadType = {
  isPublic: false,
  id: crypto.randomUUID(),
  leadId: crypto.randomUUID(),
  roles: [UserPermissionRole.CUSTOMER],
};

// The serving node of an HA pair runs no cron: its hub has to hand the
// announced checkpoint to the claim itself.
it("hands an announced checkpoint to the claim without a task runner", async () => {
  const claimed = Promise.withResolvers<string>();
  const resume = spyOn(
    RevivalRepository,
    "resumeAnnouncedDrainHandoff",
  ).mockImplementation(async (taskId) => {
    claimed.resolve(taskId);
  });
  const probe = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch: () => new Response(null),
  });
  const port = probe.port ?? 0;
  await probe.stop(true);
  const server = startWebSocketServer({ port, hostname: "127.0.0.1", logger });
  try {
    announceDrainHandoff("resume-stream-drain-fixture", actor, logger);
    expect(await claimed.promise).toBe("resume-stream-drain-fixture");
    expect(resume).toHaveBeenCalledTimes(1);
  } finally {
    server.stop();
    resume.mockRestore();
  }
}, 20_000);
