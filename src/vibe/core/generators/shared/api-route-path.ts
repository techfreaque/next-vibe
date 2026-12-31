import { relative } from "node:path";

import {
  getApiDir,
  getUiDir,
  getVibeDir,
  VIBE_DIR,
} from "../../project-paths";

/** Source input shared by the endpoint and HTTP route generators. */
export const API_ROUTE_PATH_INPUT = `${VIBE_DIR}/core/generators/shared/api-route-path.ts`;

/** Map an API-root-relative source path to its public route path. */
export function getPublicApiRoutePath(sourcePath: string): string {
  const path = sourcePath.replaceAll("\\", "/");
  const vibeDir = relative(getApiDir(), getVibeDir()).replaceAll("\\", "/");
  const agentPrefix = vibeDir ? `${vibeDir}/agent/` : "agent/";
  if (path.startsWith(agentPrefix)) {
    // "media/" and "tools/" only sort the source: published addresses and
    // canonical route IDs do not name them.
    const agentPath = path
      .slice(agentPrefix.length)
      .replace(/^(media|tools)\//, "");
    if (agentPath.startsWith("browser/") || agentPath.startsWith("desktop/")) {
      return agentPath;
    }
    return agentPrefix + agentPath;
  }
  // An endpoint of one site: `_pages/(shop)/orders` is `shop/orders`.
  const pagesDir = relative(getApiDir(), getUiDir()).replaceAll("\\", "/");
  return path.startsWith(`${pagesDir}/(`)
    ? path.slice(pagesDir.length + 1).replace(/^\(([^/]+)\)/, "$1")
    : path;
}
