import "server-only";

import { getFullPath, getPreferredName } from "next-vibe/core/core-utils/path";

/** `tool-name`, `tool-name(...)` or an example call with its toolName. */
const NAMED_TOOL = /(?:`|"toolName":\s*")([a-z][\w-]{2,60})(?=[`("])/g;

/**
 * The tools a system prompt tells the model about, by preferred name, each
 * with the name the prompt used for it. Prompt sections name far more tools
 * than the catalog shows (media, support, favorites, pages), and a model that
 * reads a name without its fields guesses them or sends an empty call to find
 * out: 45 of 129 refused calls on prod 2026-12-25..27 were generate_image
 * alone, almost all others such tools too (lx3yVHS6J9sOwvhq, efLshwn8_khjQ1G8).
 */
export function toolsNamedInPrompt(prompt: string): Map<string, string> {
  const named = new Map<string, string>();
  for (const [, name] of prompt.matchAll(NAMED_TOOL)) {
    if (!name || getFullPath(name) === null) {
      continue;
    }
    const preferred = getPreferredName(name);
    if (!named.has(preferred)) {
      named.set(preferred, name);
    }
  }
  return named;
}

/**
 * Longest field list the prompt carries for such a tool. The few longer ones
 * (skill and favorite settings) hold nested choices a line cannot explain:
 * those stay with tool-help.
 */
export const NAMED_TOOL_FIELDS_MAX_CHARS = 700;
