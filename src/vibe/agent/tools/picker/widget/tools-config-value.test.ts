import { describe, expect, it } from "bun:test";

import {
  effectiveTools,
  fromEnabledTools,
  type ToolsConfigValue,
} from "./tools-config-value";

const catalog = [
  { id: "web-search", aliases: ["search"] },
  { id: "fetch-url-content", aliases: ["fetch-url", "fetch"] },
  { id: "tool-help" },
  { id: "rename-thread" },
  { id: "await-task" },
  { id: "contact-form" },
  { id: "generate_image" },
  { id: "models" },
  { id: "ai-run", requiresConfirmation: true },
].map((tool) => ({ requiresConfirmation: false, ...tool }));
const inherit: ToolsConfigValue = { availableTools: null, pinnedTools: null };
const list = (...ids: string[]): ToolsConfigValue["availableTools"] =>
  ids.map((toolId) => ({ toolId, requiresConfirmation: false }));
const resolve = (
  value: Partial<ToolsConfigValue>,
  skill: Partial<ToolsConfigValue> = {},
  blockedIds: string[] = [],
): ReturnType<typeof effectiveTools> =>
  effectiveTools({
    value: { ...inherit, ...value },
    skill: { ...inherit, ...skill },
    catalog,
    defaultPinnedIds: ["search", "tool-help"],
    blockedIds,
  });
const ids = (tools: readonly { id: string }[]): string[] =>
  tools.map(({ id }) => id).toSorted();
const ALWAYS = ["await-task", "contact-form", "rename-thread", "tool-help"];

describe("effectiveTools", () => {
  it("allows every tool when nothing restricts it, default pins as pins only", () => {
    const { configured, callable } = resolve({});
    expect(callable).toHaveLength(catalog.length);
    expect(ids(callable.filter(({ pinned }) => pinned))).toEqual([
      "tool-help",
      "web-search",
    ]);
    const saved = fromEnabledTools(configured, inherit);
    expect(saved.availableTools).toHaveLength(catalog.length);
    expect(saved.pinnedTools).toHaveLength(2);
  });

  it("never narrows the allow list to pins, of the skill or of the slot", () => {
    for (const { callable } of [
      resolve({}, { pinnedTools: list("fetch-url") }),
      resolve({ pinnedTools: list("fetch-url") }),
    ]) {
      expect(callable).toHaveLength(catalog.length);
      expect(ids(callable.filter(({ pinned }) => pinned))).toEqual([
        "fetch-url-content",
      ]);
    }
  });

  it("lets the slot's list win over the skill's, in both directions", () => {
    const skill = { availableTools: list("web-search", "ai-run") };
    const { configured } = resolve({ availableTools: list("fetch") }, skill);
    expect(ids(configured)).toEqual(["fetch-url-content"]);
    expect(ids(resolve({}, skill).configured)).toEqual(["ai-run", "web-search"]);
  });

  it("counts a tool once: 'all on' never exceeds the catalog", () => {
    // T-255: the skill lists `fetch-url`, the catalog `fetch-url-content`.
    const { callable } = resolve({
      availableTools: list("fetch-url", ...catalog.map(({ id }) => id)),
      pinnedTools: list("fetch-url", ...catalog.map(({ id }) => id)),
    });
    expect(callable).toHaveLength(catalog.length);
    expect(callable.filter(({ pinned }) => pinned)).toHaveLength(catalog.length);
  });

  it("does not count tools outside the catalog, but keeps them on save", () => {
    const value = {
      availableTools: list("web-search", "no-such-tool", "hermes__health"),
      pinnedTools: list("no-such-tool"),
    };
    const { configured, kept } = resolve(value);
    expect(ids(configured)).toEqual(["web-search"]);
    const saved = fromEnabledTools(configured, kept);
    expect(saved.availableTools?.map(({ toolId }) => toolId)).toEqual([
      "web-search",
      "no-such-tool",
      "hermes__health",
    ]);
  });

  it("shows the tools the platform always allows next to a list", () => {
    const { callable, alwaysOn } = resolve({
      availableTools: list("generate_image"),
      pinnedTools: [],
    });
    expect(ids(callable)).toEqual(
      [...ALWAYS, "generate_image", "models"].toSorted(),
    );
    expect([...alwaysOn].toSorted()).toEqual([...ALWAYS, "models"].toSorted());
    // The empty list is a chat without tools.
    expect(resolve({ availableTools: [], pinnedTools: [] }).callable).toEqual(
      [],
    );
  });

  it("lets whoever may change files take it back, whatever the list says", () => {
    const { callable } = effectiveTools({
      value: { availableTools: list("cortex-write"), pinnedTools: [] },
      skill: inherit,
      catalog: [
        ...catalog,
        ...[
          "cortex-write",
          "cortex-changes",
          "cortex-undo",
          "cortex-trash",
          "cortex-restore",
          "cortex-exec",
        ].map((id) => ({ id, requiresConfirmation: false })),
      ],
      defaultPinnedIds: [],
      blockedIds: [],
    });
    expect(ids(callable)).toEqual(
      [
        ...ALWAYS,
        "cortex-changes",
        "cortex-restore",
        "cortex-trash",
        "cortex-undo",
        "cortex-write",
      ].toSorted(),
    );
  });

  it("does not count a blocked tool, however it is listed", () => {
    const { callable, configured } = resolve(
      { availableTools: list("web-search", "ai-run") },
      {},
      ["search", "contact-form"],
    );
    expect(ids(callable)).toEqual(
      ["ai-run", "await-task", "rename-thread", "tool-help"].toSorted(),
    );
    expect(ids(configured)).toEqual(["ai-run", "web-search"]);
  });

  it("takes the confirmation from the list, else from the tool", () => {
    const flag = (tools: ReturnType<typeof resolve>): boolean | undefined =>
      tools.callable.find(({ id }) => id === "ai-run")?.requiresConfirmation;
    expect(flag(resolve({}))).toBe(true);
    expect(flag(resolve({ availableTools: list("ai-run") }))).toBe(false);
  });

  it("puts the slot back to inherit", () => {
    expect(fromEnabledTools(null, inherit)).toEqual(inherit);
  });
});
