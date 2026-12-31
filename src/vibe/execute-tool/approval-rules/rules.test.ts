import { describe, expect, it, test } from "bun:test";

import { getFullPath, getPreferredName } from "../../core/core-utils/path";
import { UserPermissionRole } from "../../identity/roles/enum";
import { APPROVAL_RULES_SAVE_ALIAS, SUGGESTED_TOOLS } from "./constants";
import { type ApprovalRules, toolThatAsks } from "./rules";

const { ADMIN, CUSTOMER } = UserPermissionRole;
const rules: ApprovalRules = new Map([
  ["cortex-write", []],
  ["web-search", [CUSTOMER]],
]);

function asks(
  toolName: string,
  input = {},
  roles: (typeof ADMIN | typeof CUSTOMER)[] = [CUSTOMER],
  readsOnly = false,
): string | null {
  return toolThatAsks(rules, { toolName, input, roles, readsOnly });
}

describe("tools that always ask first", () => {
  it("asks everybody, or only the chosen roles", () => {
    expect(asks("cortex-write")).toBe("cortex-write");
    expect(asks("cortex-write", {}, [ADMIN])).toBe("cortex-write");
    expect(asks("web-search")).toBe("web-search");
    expect(asks("web-search", {}, [ADMIN])).toBeNull();
    expect(asks("cortex-read")).toBeNull();
  });

  it("knows a tool under its other names", () => {
    expect(asks("vibe_agent_cortex_write_POST")).toBe("cortex-write");
  });

  it("asks before a call that starts the tool later or inside it", () => {
    expect(asks("cron-create", { routeId: "cortex-write" })).toBe(
      "cortex-write",
    );
    expect(
      asks("cron-create", {
        routeId: "execute-tool",
        taskInput: { toolName: "cortex-write" },
      }),
    ).toBe("cortex-write");
    expect(asks("ai-run", { preCalls: [{ routeId: "cortex-write" }] })).toBe(
      "cortex-write",
    );
    expect(asks("ai-run", { prompt: "cortex-write" })).toBeNull();
  });

  it("lets a call that only reads name the tool", () => {
    expect(
      asks("tool-help", { toolName: "cortex-write" }, [CUSTOMER], true),
    ).toBeNull();
  });

  it("asks before the AI changes the list, once there is one", () => {
    expect(asks(APPROVAL_RULES_SAVE_ALIAS, {}, [ADMIN])).toBe(
      APPROVAL_RULES_SAVE_ALIAS,
    );
    expect(
      toolThatAsks(new Map(), {
        toolName: APPROVAL_RULES_SAVE_ALIAS,
        input: {},
        roles: [ADMIN],
        readsOnly: false,
      }),
    ).toBeNull();
  });
});

test("every suggested tool exists under the name the rules use", () => {
  for (const tool of SUGGESTED_TOOLS) {
    expect(getFullPath(tool), tool).not.toBeNull();
    expect(getPreferredName(tool)).toBe(tool);
  }
});
