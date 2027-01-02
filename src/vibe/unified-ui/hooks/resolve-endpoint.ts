"use client";

import {
  PATH_SEPARATOR,
  pathSegmentsToToolName,
} from "../../core/core-utils/path";
import type { NavigationStackEntry } from "../../core/definition/endpoint";
import type { CreateApiEndpointAny } from "../../core/definition/endpoint-base";
import { Methods } from "../../core/definition/enums";
import type { JwtPayloadType } from "../../identity/auth/types";
import { browserRoutesOf } from "./browser-routes";

/**
 * Resolve an endpoint definition by alias or slash-path.
 * Slash-paths must be either:
 *   - An alias (no slashes): e.g. "leads-list"
 *   - A full path with method: e.g. "leads/lead/[id]/GET"
 *   - A full path without method (legacy fallback, tries all methods)
 * Uses the generated endpoint registry (lazy import to avoid circular deps).
 * For a user whose calls the browser answers, only an endpoint with an answer
 * exists, also one this site does not ship.
 */
export async function resolveEndpoint(
  toolName: string,
  user?: JwtPayloadType,
): Promise<CreateApiEndpointAny | null> {
  const browserRoutes = browserRoutesOf(user);
  if (browserRoutes) {
    const route = await browserRoutes(
      toolName.replaceAll(/\[|\]/g, "").replaceAll("/", PATH_SEPARATOR),
    );
    return route?.endpoint ?? null;
  }
  const { getEndpoint } = await import("@/generated/endpoints/endpoint");

  // Try exact alias first (single segment, no slashes)
  const direct = await getEndpoint(toolName);
  if (direct) {
    return direct;
  }

  // Slash-style path: convert "/" → PATH_SEPARATOR and strip dynamic route brackets
  // ("[id]" → "id") to match canonical alias-map keys.
  if (toolName.includes("/")) {
    const sanitized = toolName.replaceAll(/\[|\]/g, "");
    const underscored = sanitized.replaceAll("/", PATH_SEPARATOR);

    // If the last segment is an HTTP method, use it directly — no guessing.
    const lastSegment = sanitized.split("/").at(-1)?.toUpperCase();
    const methodNames: ReadonlySet<string> = new Set(Object.values(Methods));
    if (lastSegment && methodNames.has(lastSegment)) {
      return (await getEndpoint(underscored)) ?? null;
    }

    // Fallback: path without method — try all methods (legacy / alias-only URLs)
    for (const method of Object.values(Methods)) {
      const candidate = await getEndpoint(
        `${underscored}${PATH_SEPARATOR}${method}`,
      );
      if (candidate) {
        return candidate;
      }
    }
  }

  return null;
}

/**
 * An edit form (PATCH on a record path such as `favorites/[id]`) shows the
 * record only when its stack entry carries the GET of the same path
 * (`prefillFromGet`): in-app "Edit" actions push it that way. An entry rebuilt
 * from a URL (deep link, reload, back/forward) only knows endpoint + params,
 * so it rendered the form's defaults instead of the saved record. Every
 * URL-restored entry goes through here to get the same GET prefill back.
 */
export async function withRecordPrefill(
  entry: NavigationStackEntry,
): Promise<NavigationStackEntry> {
  const { endpoint } = entry;
  if (
    endpoint.method !== Methods.PATCH ||
    entry.getEndpoint ||
    !entry.params.urlPathParams ||
    !endpoint.path.some((segment) => segment.startsWith("["))
  ) {
    return entry;
  }
  const { getEndpoint } = await import("@/generated/endpoints/endpoint");
  const recordGet = await getEndpoint(
    pathSegmentsToToolName(endpoint.path, Methods.GET),
  ).catch((): null => null);
  if (recordGet?.method !== Methods.GET) {
    return entry;
  }
  return { ...entry, prefillFromGet: true, getEndpoint: recordGet };
}
