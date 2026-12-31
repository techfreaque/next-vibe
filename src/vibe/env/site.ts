/**
 * The site this process works on. The home site is the one `.env` names, or
 * `unbottled`. `--site=<id>` can run another one beside it from the same folder:
 * a side site (`side-site.ts`). Its work folder carries its name.
 */

/** Names the site to generate, run and build: the group `(<id>)` below `src/_pages`. */
export const SITE_ENV_KEY = "VIBE_SITE";
/** Set for a side site only, so child processes find the same folders. */
export const SIDE_SITE_ENV_KEY = "VIBE_SIDE_SITE";
export const DEFAULT_SITE = "unbottled";

/** Pages of all sites. A group in it that has a `site.ts` is a site. */
export const PAGES_DIR = "src/_pages";
const SITE_FILE = "site.ts";

/** Project-root-relative folder of a site. Addresses never show the group. */
export function siteSourceDir(site: string): string {
  return `${PAGES_DIR}/(${site})`;
}

/** Project-root-relative file that makes a group a site. */
export function siteDefinitionFile(site: string): string {
  return `${siteSourceDir(site)}/${SITE_FILE}`;
}

export type SiteEnv = Record<string, string | undefined>;

/** The side site of this process, undefined on the home site. */
export function sideSite(env: SiteEnv = process.env): string | undefined {
  return env[SIDE_SITE_ENV_KEY] || undefined;
}

/** `base` for the home site, `base/sites/<id>` for a side site. */
export function siteFolder(base: string, env: SiteEnv = process.env): string {
  const side = sideSite(env);
  return side === undefined ? base : `${base}/sites/${side}`;
}

