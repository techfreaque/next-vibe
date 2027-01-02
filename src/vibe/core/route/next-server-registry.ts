import "server-only";

import { resolve } from "node:path";

import type * as DefinitionRegistry from "@/generated/endpoints/endpoint";
import type * as DevDefinitionRegistry from "@/generated/endpoints/endpoint-dev";
import type * as HandlerRegistry from "@/generated/routes/handlers";

import { NEXT_DEV_DIR, NEXT_PROD_DIST_DIR } from "../../working-paths";
import type { CreateApiEndpointAny } from "../definition/endpoint-base";
import type { GenericHandlerBase } from "./handler";

/** The server entries next.config.ts adds, by the name of their file. */
interface ServerRegistries {
  "vibe-route-handlers": typeof HandlerRegistry;
  "vibe-definitions": typeof DefinitionRegistry;
  "vibe-definitions-dev": typeof DevDefinitionRegistry;
}

const requireServerEntry = process
  .getBuiltinModule("node:module")
  .createRequire(resolve("package.json"));

/**
 * Resolves a sibling Next.js server entry at runtime. A Webpack import would
 * attach every handler or definition to each entry that looks one up.
 */
function getRegistry<TName extends keyof ServerRegistries>(
  name: TName,
): ServerRegistries[TName] {
  return requireServerEntry(
    resolve(
      process.env["NEXT_DIST_DIR"] ||
        (process.env.NODE_ENV === "development"
          ? NEXT_DEV_DIR
          : NEXT_PROD_DIST_DIR),
      "server",
      `${name}.js`,
    ),
  );
}

export function isRouteExcludedFromBuild(path: string): boolean {
  return getRegistry("vibe-route-handlers").isRouteExcludedFromBuild(path);
}

export async function getRouteHandler(
  path: string,
): Promise<GenericHandlerBase | null> {
  return getRegistry("vibe-route-handlers").getRouteHandler(path);
}

export async function getEndpoint(
  path: string,
): Promise<CreateApiEndpointAny | null> {
  return getRegistry("vibe-definitions").getEndpoint(path);
}

export async function getDevEndpoint(
  path: string,
): Promise<CreateApiEndpointAny | null> {
  return getRegistry("vibe-definitions-dev").getEndpoint(path);
}
