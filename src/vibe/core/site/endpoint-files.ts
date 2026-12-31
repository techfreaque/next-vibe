/**
 * Which endpoint files the active site builds. The folder of a file names its
 * module (`installation-modules/catalog.ts`), the site's config lists modules.
 */

import "server-only";

import { dirname, relative } from "node:path";

import { getPublicApiRoutePath } from "../generators/shared/api-route-path";
import { findFilesRecursively, toPosixPath } from "../generators/shared/utils";
import {
  type EndpointModuleId,
  getEndpointModule,
} from "../installation-modules/catalog";
import { getApiDir, getProjectRoot } from "../project-paths";
import { activeSiteConfig, siteHasModule } from "./site-config";

/** File names that put something of a module into the build. */
const ENDPOINT_FILES = [
  "definition.ts",
  "route.ts",
  "route-client.ts",
  "task.ts",
  "task-runner.ts",
] as const;
export type EndpointFileName = (typeof ENDPOINT_FILES)[number];

export function isEndpointFile(name: string): boolean {
  return ENDPOINT_FILES.some((file) => file === name);
}

function moduleOfFile(file: string): EndpointModuleId | undefined {
  const folder = toPosixPath(relative(getApiDir(), dirname(file)));
  return getEndpointModule(getPublicApiRoutePath(folder).split("/"));
}

/** Files without a module stay in: `filesWithoutModule` stops on them. */
export function isOnSite(file: string): boolean {
  const id = moduleOfFile(file);
  return (
    id === undefined ||
    id === "core" ||
    activeSiteConfig() === undefined ||
    siteHasModule(id)
  );
}

export function findSiteFiles(name: EndpointFileName): string[] {
  return findFilesRecursively(getApiDir(), name).filter(isOnSite);
}

/** Why the endpoints may not be generated: nothing slips in unassigned. */
export function endpointModuleProblem(
  definitionFiles: readonly string[],
): string | undefined {
  const files = definitionFiles
    .filter((file) => moduleOfFile(file) === undefined)
    .map((file) => toPosixPath(relative(getProjectRoot(), file)));
  return files.length === 0
    ? undefined
    : `These endpoints belong to no module. Add their folder to a module or to the core in core/installation-modules/catalog.ts: ${files.join(", ")}`;
}
