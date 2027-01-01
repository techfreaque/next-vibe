import type { InstallationModuleId } from "../installation-modules/catalog";

type LogoTheme = "light" | "dark";

export interface SiteConfig {
  name: string;
  domain: string;
  /**
   * Where visitors write to. It stands on public pages, so it is set here and
   * not in the environment, where a test address would reach them unnoticed.
   */
  mail: string;
  /**
   * The mark beside the name: addresses of two files in `public/`, one
   * per theme. Small ones, every page carries them. Without it only the
   * name shows. `email` is a PNG of 56 x 56 pixels for the head of mails.
   */
  logo?: Readonly<Record<LogoTheme, string> & { email?: string }>;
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

/** What shared code may know about the active site. */
export interface SiteIdentity extends Pick<SiteConfig, "name" | "domain"> {
  id: string;
  /** `inline` keeps the mark visible when the browser loses its connection. */
  logo?: Readonly<Record<LogoTheme, { src: string; inline: string }>>;
}

/** What a site is made of. Safe for the browser: no secrets in here. */
export function defineSite<const Config extends SiteConfig>(
  config: Config,
): Config {
  return config;
}
