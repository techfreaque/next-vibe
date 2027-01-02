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
import { routeAddress, siteRouteFiles } from "./route-files";
import {
  activeSiteConfig,
  allowListMatches,
  isAllowedOnSite,
  siteHasModule,
} from "./site-config";

/** File names that put something of a module into the build. */
const ENDPOINT_FILES = [
  "definition.ts",
  "route.ts",
  "route-client.ts",
  "task.ts",
  "task-runner.ts",
  "seeds.ts",
] as const;
export type EndpointFileName = (typeof ENDPOINT_FILES)[number];

export function isEndpointFile(name: string): boolean {
  return ENDPOINT_FILES.some((file) => file === name);
}

function addressOf(file: string): string {
  return getPublicApiRoutePath(
    toPosixPath(relative(getApiDir(), dirname(file))),
  );
}

function moduleOfFile(file: string): EndpointModuleId | undefined {
  return getEndpointModule(addressOf(file).split("/"));
}

/** Run and ship the site itself. Development only: no image has their doors. */
const SITE_COMMANDS: readonly string[] = [
  "vibe/platforms/web/dev",
  "vibe/tooling/image-push",
];

/** Files without a module stay in: `filesWithoutModule` stops on them. */
export function isOnSite(file: string): boolean {
  const id = moduleOfFile(file);
  const address = addressOf(file);
  return (
    id === undefined ||
    activeSiteConfig() === undefined ||
    SITE_COMMANDS.includes(address) ||
    ((id === "core" || siteHasModule(id)) && isAllowedOnSite(address))
  );
}

export function findSiteFiles(name: EndpointFileName): string[] {
  return findFilesRecursively(getApiDir(), name).filter(isOnSite);
}

/** Endpoints of the apps a site presents without running them. */
export function findShownFiles(
  name: "definition.ts" | "route.ts",
): string[] | undefined {
  const shows = activeSiteConfig()?.shows;
  return (
    shows &&
    findFilesRecursively(getApiDir(), name).filter((file) => {
      const id = moduleOfFile(file);
      return id === "core" || (id !== undefined && shows.includes(id));
    })
  );
}

/** An entry of `only` that names nothing is a typo or a leftover. */
export function allowListProblem(): string | undefined {
  const only = activeSiteConfig()?.only;
  if (only === undefined) {
    return undefined;
  }
  const built = [
    ...siteRouteFiles("page.tsx").files.map(({ dir }) => routeAddress(dir)),
    ...ENDPOINT_FILES.flatMap(findSiteFiles).map(addressOf),
  ];
  const unused = only.filter(
    (entry) => !built.some((path) => allowListMatches(entry, path)),
  );
  return unused.length === 0
    ? undefined
    : `\`only\` of this site names nothing that its pages and modules have: ${unused.join(", ")}`;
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
