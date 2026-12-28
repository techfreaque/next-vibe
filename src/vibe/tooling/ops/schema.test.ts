import { expect, it } from "bun:test";

import { operationsSnapshotSchema } from "./schema";

it("keeps unavailable sections distinguishable from healthy zero counts", () => {
  const snapshot = operationsSnapshotSchema.parse({
    capturedAt: "2026-12-01T10:00:00Z",
    instance: "primary",
    localInstance: "development",
    errorSource: "endpoint",
    tasks: { error: "network_error" },
    agents: { error: "network_error" },
    quota: { data: { providers: [], recommend: null } },
    errors: { data: { open: 0, recent: 0 } },
    deploy: { error: "deploy_state_unavailable" },
  });

  expect(snapshot.tasks).toEqual({ error: "network_error" });
  expect(snapshot.agents).not.toHaveProperty("data");
  expect(snapshot.errors).toEqual({ data: { open: 0, recent: 0 } });
  expect(
    operationsSnapshotSchema.safeParse({
      ...snapshot,
      errors: { data: { open: -1, recent: 0 } },
    }).success,
  ).toBe(false);
});

it("reports running agents and turns finished since the previous heartbeat", async () => {
  const { recentAgents } = await import("./repository");
  const { AgentStatus, CodingAgentProvider } =
    await import("next-vibe/agent/ai-stream/agents/enum");
  const provider = CodingAgentProvider.CODEX;
  const now = Date.parse("2026-12-17T00:00:00Z");
  const { agents } = recentAgents(
    {
      agents: [
        { name: "idle", status: AgentStatus.IDLE, provider },
        {
          name: "old",
          status: AgentStatus.COMPLETED,
          provider,
          finishedAt: "2026-12-16T20:59:59Z",
        },
        {
          name: "recent",
          status: AgentStatus.COMPLETED,
          provider,
          finishedAt: "2026-12-16T23:59:59Z",
        },
        { name: "live", status: AgentStatus.RUNNING, provider },
      ],
    },
    now,
  );
  expect(agents.map(({ name }) => name)).toEqual(["live", "recent"]);
});
