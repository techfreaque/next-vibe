import { describe, expect, it } from "bun:test";
import {
  makeHeadlessContext,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";

import { ExecuteToolGuards, listedNames } from "./guards";

const run = (allowedUnwatched: string[]): ToolExecutionContext => ({
  ...makeHeadlessContext(new AbortController().signal, undefined, "UTC"),
  allowedUnwatched,
});

const permissions = (toolIds: string[]) => ({
  availableTools: toolIds.map((toolId) => ({
    toolId,
    requiresConfirmation: false,
  })),
  deniedToolIds: new Set<string>(),
});

describe("a run's tools on a connected instance", () => {
  it("lists a remote call under the tool and under instance__tool", () => {
    expect(listedNames("mail-reply", "thea")).toContain("thea__mail-reply");
    expect(
      ExecuteToolGuards.checkToolPermission(
        "mail-reply",
        permissions(["thea__mail-reply"]),
        "thea",
      ),
    ).toBeNull();
    // The same entry opens neither another instance nor the local tool.
    for (const instanceId of ["other", undefined]) {
      expect(
        ExecuteToolGuards.checkToolPermission(
          "mail-reply",
          permissions(["thea__mail-reply"]),
          instanceId,
        ),
      ).toBe("not_in_whitelist");
    }
  });

  it("tells the peer of an approval only for a tool named for the run", async () => {
    expect(
      await ExecuteToolGuards.confirmedForPeer(
        "mail-reply",
        "thea",
        run(["thea__mail-reply"]),
      ),
    ).toBe(true);
    expect(
      await ExecuteToolGuards.confirmedForPeer("mail-reply", "thea", run([])),
    ).toBe(false);
  });
});
