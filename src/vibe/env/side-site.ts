/**
 * Chooses the site of a command, and gives a site that runs beside the home site
 * its own port. The database is the same for all sites.
 *
 * No env singletons here: the CLI calls this before any of them is read.
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import {
  DEFAULT_SITE,
  sideSite,
  SITE_ENV_KEY,
  type SiteEnv,
  siteFolder,
} from "./site";

/** 3000 to 3002 belong to the servers of the home site. */
const FIRST_SIDE_PORT = 3003;
const SITE_ID = /^[a-z0-9][a-z0-9-]*$/;

/** The id in `--site=<id>` or `--site <id>`, undefined without the option. */
function argvSite(argv: readonly string[]): string | undefined {
  const args = argv.slice(2);
  const end = args.indexOf("--");
  const own = end === -1 ? args : args.slice(0, end);
  const index = own.findIndex(
    (arg) => arg === "--site" || arg.startsWith("--site="),
  );
  return index === -1
    ? undefined
    : (own[index]?.split("=")[1] ?? own[index + 1] ?? "");
}

/** Whether a command names another site than the side site it was started from. */
export function leavesSideSite(
  argv: readonly string[],
  env: SiteEnv,
): boolean {
  const parent = sideSite(env);
  const wanted = argvSite(argv);
  return parent !== undefined && wanted !== undefined && wanted !== parent;
}

/**
 * The active site, and whether it runs beside the home site. Without an `.env`
 * file (an image, an export of a commit) the environment names the home site.
 */
export function chooseSite({
  argv,
  env,
  home,
}: {
  argv: readonly string[];
  env: SiteEnv;
  /** The site of the `.env` file, undefined without such a file. */
  home: string | undefined;
}): { site: string; side: boolean } | { problem: string } {
  const inherited = env[SITE_ENV_KEY]?.trim() || undefined;
  const homeSite = home || inherited || DEFAULT_SITE;
  const site = argvSite(argv) ?? inherited ?? homeSite;
  if (!SITE_ID.test(site)) {
    return {
      problem: `"${site}" is no site id. Use --site=<id> for the folder src/_pages/(<id>).`,
    };
  }
  return { site, side: site !== homeSite || sideSite(env) === site };
}

/** The port a side site's dev server took last, so it gets the same again. */
export function sideSitePort(portFile: string): number {
  const port = existsSync(portFile)
    ? Number(readFileSync(portFile, "utf8"))
    : Number.NaN;
  return Number.isInteger(port) && port > 0 ? port : FIRST_SIDE_PORT;
}

export function rememberSideSitePort(portFile: string, port: number): void {
  if (sideSite() !== undefined) {
    mkdirSync(dirname(portFile), { recursive: true });
    writeFileSync(portFile, String(port));
  }
}

/** Where a role's dev server of the active site notes its port. */
export function devPortFile(root: string, isPreview: boolean): string {
  return join(
    root,
    siteFolder(".tmp"),
    isPreview ? ".hermes-dev.port" : ".atlas.port",
  );
}
