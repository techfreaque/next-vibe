/**
 * Pure conversions between the stored tool config (availableTools =
 * allow list, pinnedTools = pins; null = inherit) and the editor's
 * EnabledTool[] list.
 */

import type { EnabledTool } from "../../chat/hooks/store";

export interface ToolEntry {
  toolId: string;
  requiresConfirmation: boolean;
}

export interface ToolsConfigValue {
  availableTools: ToolEntry[] | null;
  pinnedTools: ToolEntry[] | null;
}

export function toEnabledTools(
  availableTools: ToolEntry[] | null,
  pinnedTools: ToolEntry[] | null,
): EnabledTool[] | null {
  if (availableTools === null && pinnedTools === null) {
    return null; // null = inherit default
  }
  const allIds = new Set([
    ...(availableTools ?? []).map((t) => t.toolId),
    ...(pinnedTools ?? []).map((t) => t.toolId),
  ]);
  return [...allIds].map((id) => {
    const allowed = availableTools?.find((t) => t.toolId === id);
    const pinned = pinnedTools?.find((t) => t.toolId === id);
    return {
      id,
      requiresConfirmation:
        allowed?.requiresConfirmation ?? pinned?.requiresConfirmation ?? false,
      pinned:
        pinnedTools !== null ? pinnedTools.some((t) => t.toolId === id) : true,
    };
  });
}

export function fromEnabledTools(
  tools: EnabledTool[] | null,
): ToolsConfigValue {
  if (tools === null) {
    return { availableTools: null, pinnedTools: null };
  }
  return {
    availableTools: tools.map(({ id, requiresConfirmation }) => ({
      toolId: id,
      requiresConfirmation,
    })),
    pinnedTools: tools
      .filter((t) => t.pinned)
      .map(({ id, requiresConfirmation }) => ({
        toolId: id,
        requiresConfirmation,
      })),
  };
}

/**
 * The tool list an inherited config resolves to, which is also what turning
 * on an override saves. Without a skill allow list every tool is allowed:
 * pins only mark which ones are pinned and never narrow the allowed set
 * (saving the pins as the allow list cut the AI off from every unpinned
 * tool, prod RmQEpIvCykGcXWwQ 12-18).
 */
export function inheritedEnabledTools({
  skillAvailableTools,
  skillPinnedTools,
  tools,
  defaultPinnedIds,
}: {
  skillAvailableTools: ToolEntry[] | null;
  skillPinnedTools: ToolEntry[] | null;
  /** Every tool the caller may allow. */
  tools: ReadonlyArray<{ id: string; requiresConfirmation: boolean }>;
  defaultPinnedIds: readonly string[];
}): EnabledTool[] {
  if (skillAvailableTools !== null) {
    return toEnabledTools(skillAvailableTools, skillPinnedTools) ?? [];
  }
  const pinnedSet = new Set<string>(
    skillPinnedTools !== null
      ? skillPinnedTools.map((entry) => entry.toolId)
      : defaultPinnedIds,
  );
  const confirmation = new Map(
    (skillPinnedTools ?? []).map((entry) => [
      entry.toolId,
      entry.requiresConfirmation,
    ]),
  );
  return tools.map(({ id, requiresConfirmation }) => ({
    id,
    requiresConfirmation: confirmation.get(id) ?? requiresConfirmation,
    pinned: pinnedSet.has(id),
  }));
}
