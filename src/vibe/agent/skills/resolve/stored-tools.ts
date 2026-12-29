import { getStoredToolName } from "next-vibe/core/core-utils/path";

import type { ToolConfigItem } from "../../chat/settings/definition";

/**
 * A stored tool list as it counts today: a renamed tool under its present
 * name, a tool that no longer exists left out, each tool once (it asks for
 * confirmation when any of its entries does). Rows keep what was saved; every
 * reader goes through here.
 */
export function storedTools(
  list:
    | ReadonlyArray<{
        toolId: string;
        requiresConfirmation?: boolean;
      }>
    | null
    | undefined,
): ToolConfigItem[] | null {
  if (!list) {
    return null;
  }
  const tools = new Map<string, ToolConfigItem>();
  for (const { toolId, requiresConfirmation } of list) {
    const name = getStoredToolName(toolId);
    if (name !== null) {
      tools.set(name, {
        toolId: name,
        requiresConfirmation:
          (requiresConfirmation ?? false) ||
          (tools.get(name)?.requiresConfirmation ?? false),
      });
    }
  }
  return [...tools.values()];
}
