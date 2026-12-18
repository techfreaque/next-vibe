import { describe, expect, it } from "bun:test";

import {
  fromEnabledTools,
  inheritedEnabledTools,
} from "./tools-config-value";

const tools = ["web-search", "fetch-url", "tool-help", "generate_image"].map(
  (id) => ({ id, requiresConfirmation: false }),
);
const pins = ["web-search", "tool-help"];

describe("inheritedEnabledTools", () => {
  it("allows every tool when nothing restricts it and saves pins as pins only", () => {
    const enabled = inheritedEnabledTools({
      skillAvailableTools: null,
      skillPinnedTools: null,
      tools,
      defaultPinnedIds: pins,
    });
    const saved = fromEnabledTools(enabled);
    expect(saved.availableTools?.map(({ toolId }) => toolId)).toEqual([
      "web-search",
      "fetch-url",
      "tool-help",
      "generate_image",
    ]);
    expect(saved.pinnedTools?.map(({ toolId }) => toolId)).toEqual(pins);
  });

  it("never narrows the allow list to a skill's pins", () => {
    const enabled = inheritedEnabledTools({
      skillAvailableTools: null,
      skillPinnedTools: [{ toolId: "fetch-url", requiresConfirmation: true }],
      tools,
      defaultPinnedIds: pins,
    });
    expect(enabled.map(({ id }) => id)).toContain("generate_image");
    expect(enabled.find(({ id }) => id === "fetch-url")).toEqual({
      id: "fetch-url",
      requiresConfirmation: true,
      pinned: true,
    });
    expect(enabled.filter(({ pinned }) => pinned)).toHaveLength(1);
  });

  it("keeps a skill's own allow list", () => {
    const enabled = inheritedEnabledTools({
      skillAvailableTools: [
        { toolId: "web-search", requiresConfirmation: false },
        { toolId: "fetch-url", requiresConfirmation: false },
      ],
      skillPinnedTools: [{ toolId: "web-search", requiresConfirmation: false }],
      tools,
      defaultPinnedIds: pins,
    });
    expect(enabled).toEqual([
      { id: "web-search", requiresConfirmation: false, pinned: true },
      { id: "fetch-url", requiresConfirmation: false, pinned: false },
    ]);
  });
});
