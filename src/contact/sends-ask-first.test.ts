/**
 * What an AI sends in a person's name is never sent unseen: a run with nobody
 * to ask refuses these tools unless a person named them for it.
 */
import { describe, expect, it } from "bun:test";

describe("tools that send in a person's name", () => {
  it("ask a person before an AI runs them", async () => {
    const { asksFirst } =
      await import("next-vibe/execute-tool/approval-rules/asks-first");
    const endpoints = await Promise.all([
      import("./definition").then((m) => m.default.POST),
      import("./tickets/[ticketId]/reply/definition").then(
        (m) => m.default.POST,
      ),
      import("./tickets/[ticketId]/resolve/definition").then(
        (m) => m.default.POST,
      ),
      import("next-vibe/agent/chat/threads/[threadId]/report/definition").then(
        (m) => m.default.POST,
      ),
      import("next-vibe/agent/chat/threads/[threadId]/share-links/definition").then(
        (m) => m.default.POST,
      ),
      import("next-vibe/agent/skills/[id]/report/definition").then(
        (m) => m.default.POST,
      ),
      import("next-vibe/agent/skills/[id]/publish/definition").then(
        (m) => m.default.PATCH,
      ),
    ]);
    for (const endpoint of endpoints) {
      expect(asksFirst(endpoint)).toBe(true);
    }
  });
});
