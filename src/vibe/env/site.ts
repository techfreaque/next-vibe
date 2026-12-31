/**
 * The site this process works on. The home site is the one `.env` names, or
 * `unbottled`. `--site=<id>` can run another one beside it from the same folder:
 * a side site (`side-site.ts`). Its work folder carries its name.
 */

/** Names the site to generate, run and build: `src/env/sites/<id>.ts`. */
export const SITE_ENV_KEY = "VIBE_SITE";
/** Set for a side site only, so child processes find the same folders. */
export const SIDE_SITE_ENV_KEY = "VIBE_SIDE_SITE";
export const DEFAULT_SITE = "unbottled";

/** Pages of all sites, in folders such as `(shop)`. A site lists its folders. */
export const PAGES_DIR = "src/_pages";
/** One file per site: which page folders and modules it is made of. */
export const SITES_DIR = "src/env/sites";

/** Project-root-relative config of a site. The file name is the id. */
export function siteDefinitionFile(site: string): string {
  return `${SITES_DIR}/${site}.ts`;
}

export type SiteEnv = Record<string, string | undefined>;

/** The side site of this process, undefined on the home site. */
export function sideSite(env: SiteEnv = process.env): string | undefined {
  return env[SIDE_SITE_ENV_KEY] || undefined;
}

/**
 * Only what names the site, for a worker that gets no other environment. An
 * undefined value would arrive there as the text "undefined".
 */
export function siteEnv(env: SiteEnv = process.env): Record<string, string> {
  return Object.fromEntries(
    [SITE_ENV_KEY, SIDE_SITE_ENV_KEY].flatMap((key) => {
      const value = env[key];
      return value ? [[key, value]] : [];
    }),
  );
}

/** `base` for the home site, `base/sites/<id>` for a side site. */
export function siteFolder(base: string, env: SiteEnv = process.env): string {
  const side = sideSite(env);
  return side === undefined ? base : `${base}/sites/${side}`;
}
