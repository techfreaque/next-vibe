/**
 * Tools an AI may call only after a person said yes (AI_ASKS_FIRST), and the
 * one way around the question: a person names the tool for a run beforehand.
 */
import { getPreferredName } from "../../core/core-utils/path";
import type { CreateApiEndpointAny } from "../../core/definition/endpoint-base";
import type { WidgetData } from "../../core/utils/json";
import { PlatformMarker } from "../../identity/roles/enum";

export const asksFirst = ({
  allowedRoles,
}: Pick<CreateApiEndpointAny, "allowedRoles">): boolean =>
  allowedRoles.includes(PlatformMarker.AI_ASKS_FIRST);

/** Where the input of ai-run names a tool, and the field that holds the name. */
const RUN_TOOL_LISTS = [
  ["availableTools", "toolId"],
  ["pinnedTools", "toolId"],
  ["preCalls", "routeId"],
] as const;

/**
 * The tools the input of ai-run names one by one. Started by a person, these
 * run without a question. An entry that wants a confirmation allows nothing.
 */
export function toolsNamedForRun(
  input: Readonly<Record<string, WidgetData>>,
): string[] {
  return RUN_TOOL_LISTS.flatMap(([list, field]) => {
    const entries = input[list];
    return Array.isArray(entries)
      ? entries.flatMap((entry) =>
          entry &&
          typeof entry === "object" &&
          !Array.isArray(entry) &&
          !(entry instanceof Date) &&
          typeof entry[field] === "string" &&
          entry["requiresConfirmation"] !== true
            ? [getPreferredName(entry[field])]
            : [],
        )
      : [];
  });
}
