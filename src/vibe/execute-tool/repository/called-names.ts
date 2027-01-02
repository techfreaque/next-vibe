import {
  getFullPath,
  getPreferredName,
  getReadAliasHint,
} from "../../core/core-utils/path";

/** Registered tool names that stand alone between markup in a tool name. */
export function markupAliases(toolName: string): string[] {
  if (!/[<>]/.test(toolName)) {
    return [];
  }
  return [
    ...new Set(
      toolName
        .split(/[<>]/)
        .filter(
          (segment) =>
            /^[a-z][a-z0-9_-]*$/i.test(segment) &&
            typeof getFullPath(segment) === "string",
        ),
    ),
  ];
}

/**
 * The names a call may mean, in the order they are tried. The executor runs
 * the first one that exists, and the permission check judges the same one: a
 * name only the executor understood would pass every deny list.
 */
export function calledNames(toolName: string): string[] {
  const trimmed = getPreferredName(toolName.trim());
  // "<tool>-get" for a read tool registered as plain "<tool>" whose siblings
  // carry suffixes ("support-ticket-admin" beside "-update" and "-reply").
  // Naming the tool in the refusal (826bfea4b0) did not stop new callers from
  // guessing it (prod z1UjNyRkv3rR9BGD recurred 12-19 11:18). The hint only
  // answers when the base alias is the GET route of that same endpoint.
  const readAlias = getReadAliasHint(trimmed);
  // The name inside leftovers of the model's own call markup
  // ("<tag>rename-thread", prod VCl3oMioZeQV-hOx 2026-12-27), when exactly one
  // registered name stands there with nothing but markup around it.
  const markedUp = /[\s{}]/.test(trimmed) ? [] : markupAliases(trimmed);
  return [
    ...new Set([
      trimmed,
      // Some providers swap hyphens and underscores. Canonical ids
      // (`user_public_signup_POST`) are underscored, so this is a fallback.
      trimmed.replaceAll("_", "-"),
      trimmed.replaceAll("-", "_"),
      // Ids stored before the framework moved under src/vibe/ (graph nodes,
      // skill tool lists) lack the "vibe_" segment.
      ...(trimmed.startsWith("vibe_") ? [] : [`vibe_${trimmed}`]),
      ...(readAlias ? [readAlias] : []),
      ...(markedUp.length === 1 ? markedUp : []),
    ]),
  ];
}

/** The preferred name of the tool a call reaches, or null when there is none. */
export function calledTool(toolName: string): string | null {
  const name = calledNames(toolName).find(
    (candidate) => typeof getFullPath(candidate) === "string",
  );
  return name === undefined ? null : getPreferredName(name);
}
