import type { EndpointLogger } from "next-vibe/logger/types";
import type { z } from "zod";

import type { SearchProviderValue } from "./enum";

export type RawSearchResultAge = z.output<ReturnType<typeof z.json>>;

/**
 * Normalize a provider's result age/date to the optional string the web
 * search response schema expects. Providers send `false` or `null` for "no
 * date" (prod 2026-11-29: `results.N.age` arrived as a boolean and failed
 * response validation, dropping the whole search); those mean absent. Any
 * other non-string shape is unexpected and logged with the provider + field.
 */
export function readSearchResultAge(
  value: RawSearchResultAge | undefined,
  logger: EndpointLogger,
  provider: SearchProviderValue,
  field: "age" | "page_age" | "date" | "publish_time",
): string | undefined {
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : undefined;
  }
  if (value === null || value === undefined || value === false) {
    return undefined;
  }
  logger.warn("Web search provider returned an invalid result age", {
    provider,
    field,
    receivedType: Array.isArray(value) ? "array" : typeof value,
    received: typeof value === "object" ? null : String(value),
  });
  return undefined;
}
