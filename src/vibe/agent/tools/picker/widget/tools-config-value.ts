/**
 * The tool editor's view of a stored tool config (availableTools = allow
 * list, pinnedTools = pins; null = inherit). It follows resolveAgentContext:
 * slot over skill over "everything", field by field, so the editor shows what
 * the next message can call.
 */

import type { EnabledTool } from "../../../chat/hooks/store";
import { platformTools } from "../../../skills/resolve/platform-tools";

export interface ToolEntry {
  toolId: string;
  requiresConfirmation: boolean;
}

export interface ToolsConfigValue {
  availableTools: ToolEntry[] | null;
  pinnedTools: ToolEntry[] | null;
}

/** A tool the AI may be given for this user. */
export interface CatalogTool {
  id: string;
  aliases?: readonly string[];
  requiresConfirmation: boolean;
}

export interface EffectiveTools {
  /** Catalog tools this config switches on, under their present names. */
  configured: EnabledTool[];
  /** What the next message can call: never more than the catalog holds. */
  callable: EnabledTool[];
  /** Callable whatever the list says (help, chat title, support). */
  alwaysOn: ReadonlySet<string>;
  /** Never callable, listed or not. */
  blocked: ReadonlySet<string>;
  /** Entries for tools outside the catalog. Not counted, but kept on save. */
  kept: ToolsConfigValue;
}

function catalogNames(catalog: readonly CatalogTool[]): Map<string, string> {
  const names = new Map<string, string>();
  for (const { id, aliases } of catalog) {
    for (const alias of aliases ?? []) {
      names.set(alias, id);
    }
  }
  for (const { id } of catalog) {
    names.set(id, id);
  }
  return names;
}

export function effectiveTools(params: {
  value: ToolsConfigValue;
  /** The skill's own lists, used where the value inherits. */
  skill: ToolsConfigValue;
  catalog: readonly CatalogTool[];
  defaultPinnedIds: readonly string[];
  /** Blocked for the slot or switched off in the user's tool library. */
  blockedIds: readonly string[];
}): EffectiveTools {
  const { value, skill, catalog, defaultPinnedIds, blockedIds } = params;
  const names = catalogNames(catalog);
  const byName = (list: readonly ToolEntry[]): Map<string, boolean> => {
    const entries = new Map<string, boolean>();
    for (const { toolId, requiresConfirmation } of list) {
      const id = names.get(toolId);
      if (id !== undefined) {
        entries.set(id, requiresConfirmation || (entries.get(id) ?? false));
      }
    }
    return entries;
  };

  const allowList = value.availableTools ?? skill.availableTools;
  const pinList = value.pinnedTools ?? skill.pinnedTools;
  const allowed = allowList && byName(allowList);
  const pinned = byName(
    pinList ??
      defaultPinnedIds.map((toolId) => ({
        toolId,
        requiresConfirmation: false,
      })),
  );

  const configured = catalog
    // Without an allow list every tool is allowed: pins never narrow it
    // (saving the pins as the allow list cut the AI off from every unpinned
    // tool, prod RmQEpIvCykGcXWwQ 12-18). With one, an explicit pin allows
    // its tool too; a default pin does not.
    .filter(
      ({ id }) =>
        allowed === null ||
        allowed.has(id) ||
        (pinList !== null && pinned.has(id)),
    )
    .map(({ id, requiresConfirmation }) => {
      const flags = [
        allowed?.get(id),
        pinList === null ? undefined : pinned.get(id),
      ].filter((flag) => flag !== undefined);
      return {
        id,
        requiresConfirmation:
          flags.length > 0 ? flags.some(Boolean) : requiresConfirmation,
        pinned: pinned.has(id),
      };
    });

  const blocked = new Set(
    blockedIds.map((toolId) => names.get(toolId) ?? toolId),
  );
  const listed = new Set(configured.map(({ id }) => id));
  const extra =
    allowList === null || allowList.length + (pinList?.length ?? 0) === 0
      ? []
      : platformTools({
          listed,
          withConfirmed: true,
          nameOf: (alias) => names.get(alias) ?? alias,
        }).filter(({ toolId }) => names.has(toolId) && !blocked.has(toolId));

  const outside = (list: ToolEntry[] | null): ToolEntry[] | null =>
    list && list.filter(({ toolId }) => !names.has(toolId));

  return {
    configured,
    callable: [
      ...configured.filter(({ id }) => !blocked.has(id)),
      ...extra.map(({ toolId, requiresConfirmation }) => ({
        id: toolId,
        requiresConfirmation,
        pinned: false,
      })),
    ],
    alwaysOn: new Set(extra.map(({ toolId }) => toolId)),
    blocked,
    kept: {
      availableTools: outside(value.availableTools),
      pinnedTools: outside(value.pinnedTools),
    },
  };
}

function entry({ id, requiresConfirmation }: EnabledTool): ToolEntry {
  return { toolId: id, requiresConfirmation };
}

/** The editor's list as it is stored; null puts the slot back to inherit. */
export function fromEnabledTools(
  tools: readonly EnabledTool[] | null,
  kept: ToolsConfigValue,
): ToolsConfigValue {
  if (tools === null) {
    return { availableTools: null, pinnedTools: null };
  }
  return {
    availableTools: [...tools.map(entry), ...(kept.availableTools ?? [])],
    pinnedTools: [
      ...tools.filter(({ pinned }) => pinned).map(entry),
      ...(kept.pinnedTools ?? []),
    ],
  };
}
