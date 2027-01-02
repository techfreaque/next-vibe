/**
 * Path utilities
 * Common path manipulation functions
 */

import { z } from "zod";

import type { CreateApiEndpointAny } from "../definition/endpoint-base";
import type { Methods } from "../definition/enums";

const aliasMapModuleSchema = z.object({
  pathToAliasMap: z.record(z.string(), z.string()),
});

/**
 * Lazy-loaded alias map. The generated file may not exist during bootstrap
 * (e.g. first run of generators). We load it on first use so that path
 * utilities that don't need the map (pathSegmentsToToolName, etc.) remain
 * importable even before generation.
 */
let _aliasMap: Record<string, string> | null = null;

function getAliasMap(): Record<string, string> {
  if (_aliasMap === null) {
    let map: Record<string, string> = {};
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports -- Lazy bootstrap: alias-map is a generated file that may not exist yet during first generator run. Using require() so we can catch the missing-module error gracefully.
      const parsed = aliasMapModuleSchema.safeParse(
        // eslint-disable-next-line @typescript-eslint/no-require-imports -- Lazy bootstrap
        require("@/generated/endpoints/alias-map"),
      );
      map = parsed.success ? parsed.data.pathToAliasMap : {};
    } catch {
      map = {};
    }
    // Dev serves PRODUCTION_OFF endpoints too (handlers.ts falls back to
    // handlers-dev.ts), but their aliases exist only in alias-map-dev.ts.
    // Without this, dev-only cron tasks (e.g. "update-model-prices") fail in
    // the pulse with "unknown routeId". Statically false in prod bundles.
    if (process.env.NODE_ENV !== "production") {
      try {
        const parsedDev = aliasMapModuleSchema.safeParse(
          // eslint-disable-next-line @typescript-eslint/no-require-imports -- Same lazy bootstrap as above for the dev-only alias map.
          require("@/generated/endpoints/alias-map-dev"),
        );
        if (parsedDev.success) {
          map = { ...map, ...parsedDev.data.pathToAliasMap };
        }
      } catch {
        // dev map not generated yet: prod map only
      }
    }
    _aliasMap = map;
  }
  return _aliasMap;
}

/**
 * Path separator - underscore used consistently across entire codebase
 * AI providers require: ^[a-zA-Z0-9_-]{1,128}$
 * We use underscore as the ONLY separator
 */
export const PATH_SEPARATOR = "_";

/**
 * Join path segments with separator
 * Validates that segments don't contain underscores (would conflict with separator)
 */
function joinPath(path: readonly string[]): string {
  // Validate no segments contain underscores
  for (const segment of path) {
    if (segment.includes("_")) {
      // eslint-disable-next-line restricted/no-throw -- Build-time validation: This throw is intentional to catch developer configuration errors early during endpoint definition. Invalid paths would break AI tool calling, so we fail fast at build time rather than runtime.
      throw new Error(
        `Path segment contains underscore which conflicts with separator: "${segment}". ` +
          `Full path: ${[...path].join(" / ")}. ` +
          `Underscores are reserved as separators. Use hyphens in file/folder names instead.`,
      );
    }
  }

  return [...path].join(PATH_SEPARATOR);
}

/**
 * Sanitize a path segment to meet AI provider requirements
 * AI providers require tool names to match: ^[a-zA-Z0-9_-]{1,128}$
 * This removes square brackets from dynamic routes like [id]
 */
function sanitizePathSegment(segment: string): string {
  // Remove square brackets to handle dynamic routes like [id]
  // Example: "[id]" becomes "id", "[threadId]" becomes "threadId"
  return segment.replaceAll(/\[|\]/g, "");
}

/**
 * Build a canonical tool name from raw path segments and method.
 * This is the single place that defines how canonical names are formed.
 */
export function pathSegmentsToToolName(
  path: readonly string[],
  method: string,
): string {
  const sanitizedPath = path.map(sanitizePathSegment);
  return `${joinPath(sanitizedPath)}${PATH_SEPARATOR}${method}`;
}

/**
 * Convert endpoint definition to full toolName path
 * Format: "v1_core_agent_brave-search_GET"
 */
export function endpointToToolName(endpoint: CreateApiEndpointAny): string {
  return pathSegmentsToToolName(endpoint.path, endpoint.method);
}

/**
 * A readable second name for each tool without an alias, by its canonical name:
 * "purchasing_vendor_vendorId_update_PATCH" also answers to
 * "purchasing-vendor-update". Callers guess that form from the tools that have
 * one. A tool gets none when the name is taken or fits two tools, or when its
 * path ends in a record: "ssh-linux-users" would read as a list and delete.
 */
export function readableToolNames(
  endpoints: readonly {
    path: readonly string[];
    method: string;
    aliases?: readonly string[];
  }[],
): Map<string, string> {
  const taken = new Set(endpoints.flatMap(({ aliases }) => aliases ?? []));
  const owners = new Map<string, { tool: string; ofRecord: boolean }[]>();
  for (const { path, method, aliases } of endpoints) {
    if (aliases?.length) {
      continue;
    }
    const name = path.filter((segment) => !segment.startsWith("[")).join("-");
    owners.set(name, [
      ...(owners.get(name) ?? []),
      {
        tool: pathSegmentsToToolName(path, method),
        ofRecord: path.at(-1)?.startsWith("[") === true,
      },
    ]);
  }
  const names = new Map<string, string>();
  for (const [name, [owner, second]] of owners) {
    if (owner && !second && !owner.ofRecord && !taken.has(name)) {
      names.set(owner.tool, name);
    }
  }
  return names;
}

/**
 * Get the preferred tool name for an endpoint object.
 * First alias if any, otherwise the canonical full path.
 */
export function getPreferredToolName(endpoint: CreateApiEndpointAny): string {
  if (endpoint.aliases && endpoint.aliases.length > 0) {
    return endpoint.aliases[0];
  }
  return endpointToToolName(endpoint);
}

/**
 * Get the URL path segment(s) for an endpoint in the /tools/ browser.
 * Uses the first alias (single flat segment) if available.
 * Otherwise uses path segments + METHOD joined with "/" so the URL is
 * unambiguous without guessing (e.g. "leads/lead/[id]/GET").
 * Always use this instead of building the string manually.
 */
export function endpointToUrlSegment(endpoint: {
  aliases?: readonly string[] | null;
  path: readonly string[];
  method: Methods;
}): string {
  if (endpoint.aliases?.[0]) {
    return endpoint.aliases[0];
  }
  return [...endpoint.path, endpoint.method].join("/");
}

/**
 * Resolve an alias or canonical path to the canonical full path.
 * Returns null if not found in the map.
 */
export function getFullPath(aliasOrPath: string): string | null {
  return getAliasMap()[aliasOrPath] ?? null;
}

/**
 * Resolve any tool name (alias or canonical) to the preferred name.
 * Preferred name = the canonical value stored in the alias map for this key.
 * The alias map stores each key → canonical, where canonical IS the preferred
 * name (it is the value that appears in capability snapshots and route matching).
 * Use this when you only have a string, not a full endpoint object.
 */
export function getPreferredName(nameOrAlias: string): string {
  const aliases = getAliasMap();
  return Object.hasOwn(aliases, nameOrAlias)
    ? (aliases[nameOrAlias] ?? nameOrAlias)
    : nameOrAlias;
}

/** The preferred name of every tool that can be called here. */
export function allToolNames(): ReadonlySet<string> {
  return new Set(Object.values(getAliasMap()));
}

/** Routes saved before the framework moved under this prefix. */
const LEGACY_PATH_PREFIX = "vibe_";

/**
 * The present name of a tool id read from a saved list, or null when no such
 * tool exists any more. A tool of a connected instance ("instance__tool") is
 * not in the local map and stays as it is.
 */
export function getStoredToolName(toolId: string): string | null {
  if (toolId.includes("__")) {
    return toolId;
  }
  const aliases = getAliasMap();
  for (const name of [toolId, `${LEGACY_PATH_PREFIX}${toolId}`]) {
    if (Object.hasOwn(aliases, name)) {
      return aliases[name] ?? null;
    }
  }
  // Without the generated map (first generator run) nothing can be judged.
  return Object.keys(aliases).length === 0 ? toolId : null;
}

const methodSuffix = /_(GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)$/u;

/** Whether a name is the full path of a tool and not one of its aliases. */
export function isCanonicalToolName(name: string): boolean {
  return methodSuffix.test(name);
}

/** Diagnostic for a method appended to an alias. Never used for dispatch. */
export function getCanonicalMethodRouteHint(toolName: string): string | null {
  const suffix = methodSuffix.exec(toolName);
  if (!suffix) {
    return null;
  }
  const aliases = getAliasMap();
  const base = toolName.slice(0, suffix.index);
  if (Object.hasOwn(aliases, toolName) || !Object.hasOwn(aliases, base)) {
    return null;
  }
  const canonical = Object.entries(aliases).find(
    ([name, preferred]) =>
      methodSuffix.test(name) && preferred === aliases[base],
  )?.[0];
  const hint = canonical?.replace(methodSuffix, suffix[0]);
  return hint && Object.hasOwn(aliases, hint) ? hint : null;
}

/** Diagnostic for an invented read suffix on a registered read alias. */
export function getReadAliasHint(toolName: string): string | null {
  const suffix = /-(?:get|status|list)$/u.exec(toolName);
  if (!suffix) {
    return null;
  }
  const aliases = getAliasMap();
  const base = toolName.slice(0, suffix.index);
  if (Object.hasOwn(aliases, toolName) || aliases[base] !== base) {
    return null;
  }
  // A list guess is only equivalent when the registered route is itself a
  // list. Otherwise a plural list request can be sent to a detail endpoint.
  const canonicalSuffix = suffix[0] === "-list" ? "_list_GET" : "_GET";
  return Object.entries(aliases).some(
    ([name, preferred]) => name.endsWith(canonicalSuffix) && preferred === base,
  )
    ? base
    : null;
}

/**
 * Diagnostic for a registered alias with text glued to its end, e.g. a name
 * copied out of source with its `as const` (prod 2026-12-18:
 * "support-ticket-admin-updateasconst"). Returns the longest registered alias
 * the name starts with when the rest starts with a letter or digit and has no
 * "-" or "_" segment separator (a "-" or "_" anywhere in the tail, e.g.
 * "projects-tasks-create" after "projects-task" -> "s-create", is a different
 * multi-segment tool name, not glued text). Never used for dispatch.
 */
export function getGluedSuffixAliasHint(toolName: string): string | null {
  const aliases = getAliasMap();
  if (Object.hasOwn(aliases, toolName)) {
    return null;
  }
  let best: string | null = null;
  for (const name of Object.keys(aliases)) {
    if (
      name.length >= 3 &&
      name.length < toolName.length &&
      toolName.startsWith(name) &&
      /^[a-z0-9][^_-]*$/iu.test(toolName.slice(name.length)) &&
      (best === null || name.length > best.length)
    ) {
      best = name;
    }
  }
  return best;
}
