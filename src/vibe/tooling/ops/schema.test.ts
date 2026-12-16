import { expect, it } from "bun:test";

import { operationsSnapshotSchema } from "./schema";

it("keeps unavailable sections distinguishable from healthy zero counts", () => {
  const snapshot = operationsSnapshotSchema.parse({
    capturedAt: "2026-12-01T10:00:00Z",
    instance: "primary",
    tasks: { error: "network_error" },
    agents: { error: "network_error" },
    quota: { data: { providers: [], recommend: null } },
    errors: { data: { open: 0, recent: 0 } },
    deploy: { error: "deploy_state_unavailable" },
  });

  expect(snapshot.tasks).toEqual({ error: "network_error" });
  expect(snapshot.agents).not.toHaveProperty("data");
  expect(snapshot.errors).toEqual({ data: { open: 0, recent: 0 } });
  expect(operationsSnapshotSchema.safeParse({
    ...snapshot,
    errors: { data: { open: -1, recent: 0 } },
  }).success).toBe(false);
});
