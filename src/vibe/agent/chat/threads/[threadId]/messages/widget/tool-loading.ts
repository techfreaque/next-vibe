/** Loads the definitions of called tools. No hooks: the server reads here too. */
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import { definitionLoader } from "next-vibe/core/definition/loader";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { Platform } from "next-vibe/platforms/platforms";
import { preloadEndpointWidget } from "next-vibe/unified-ui/hooks/preload-endpoint-widget";

import type { ToolDefinitions } from "./tool-call-view";

export interface ToolLoadContext {
  locale: CountryLanguage;
  user: JwtPayloadType;
  logger: EndpointLogger;
  platform: Platform;
}

/**
 * The definitions of these tools that could be loaded. Reading how a stored
 * call shows runs nothing, so a guest may do it in a shared chat.
 */
export async function loadDefinitions(
  names: readonly string[],
  context: ToolLoadContext,
): Promise<ToolDefinitions> {
  const loaded = await Promise.all(
    names.map(async (name) => {
      const result = await definitionLoader.load({
        ...context,
        identifier: name,
        skipAccessValidation: true,
      });
      return result.success
        ? ([[name, result.data]] satisfies [string, CreateApiEndpointAny][])
        : [];
    }),
  );
  return new Map(loaded.flat());
}

/**
 * The same, ready to draw: a tool that can stand open in the answer brings its
 * widget, so its box comes whole and not as an empty frame.
 */
export async function loadTools(
  names: readonly string[],
  context: ToolLoadContext,
): Promise<ToolDefinitions> {
  const definitions = await loadDefinitions(names, context);
  await Promise.all(
    [...definitions.values()]
      .filter((definition) => definition.compactDisplay)
      .map((definition) =>
        // The widget asks again itself and says what went wrong.
        preloadEndpointWidget(definition).catch(() => undefined),
      ),
  );
  return definitions;
}
