import type { InstallationModuleId } from "../installation-modules/catalog";

export interface SiteConfig {
  name: string;
  domain: string;
  /**
   * Folders in `src/_pages` whose pages get an address. The folder named after
   * the site wins where a module folder has the same address.
   */
  pages: readonly `(${string})`[];
  /**
   * Modules of `core/installation-modules/catalog.ts` whose endpoints, tools,
   * tasks and menu entries are built. The core is always in.
   */
  api: readonly InstallationModuleId[];
}

/** What a site is made of. Safe for the browser: no secrets in here. */
export function defineSite<const Config extends SiteConfig>(
  config: Config,
): Config {
  return config;
}
