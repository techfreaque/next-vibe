import type { Languages } from "../i18n/core/config";
import type { InstallationModuleId } from "../installation-modules/catalog";

type LogoTheme = "light" | "dark";

/** Addresses of files in `public/`, each starting with a slash. */
export interface SiteImages {
  /** What a shared link shows, 1200 x 630 pixels. */
  share: string;
  /** The square mark for search engines, 512 x 512 pixels. */
  mark: string;
  /** In the browser tab: an SVG, and an ICO for browsers that cannot show it. */
  icon: string;
  iconFallback: string;
  /** On the home screen of a phone: 180 pixels, then 192 and 512. */
  touchIcon: string;
  app192: string;
  app512: string;
  /** The same with room around the mark: Android cuts them into a shape. */
  maskable192: string;
  maskable512: string;
}

export interface SiteConfig {
  name: string;
  domain: string;
  /**
   * Where visitors write to. It stands on public pages, so it is set here and
   * not in the environment, where a test address would reach them unnoticed.
   */
  mail: string;
  /**
   * Word in front of the ticket number in mail subjects. Sites that answer from
   * one mailbox need it: each counts its tickets from 1 and must not file a
   * mail on the ticket another site gave the same number.
   */
  ticketTag?: string;
  /**
   * The mark beside the name: addresses of two files in `public/`, one
   * per theme. Small ones, every page carries them. Without it only the
   * name shows. `email` is a PNG of 56 x 56 pixels for the head of mails.
   */
  logo?: Readonly<Record<LogoTheme, string> & { email?: string }>;
  /** Without them a shared link or a tab would show another website. */
  images: SiteImages;
  /** Colour of the browser bar on phones. */
  color: `#${string}`;
  /**
   * `device`: light or dark as the device says, and nothing on the site changes
   * it. Without it: dark until the visitor picks one.
   */
  theme?: "device";
  /**
   * Languages the public pages are written in. Search engines hear of no other.
   * Without it: every language of the framework.
   */
  languages?: readonly Languages[];
  /**
   * How dates read in English outside the countries with an English of their
   * own: `en-GB` is 31 Dec 2026. Without it: Dec 31, 2026.
   */
  internationalEnglish?: "en-GB";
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
  /**
   * For a public site that needs only a few doors: the pages (with a leading
   * slash), endpoints, tasks and seeds that are built, out of the folders and
   * modules above. `user/private` is this one, `user/private/*` also everything
   * below it. Without it: all of them.
   */
  only?: readonly string[];
  /**
   * Modules whose apps the public pages present although this site does not run
   * them. Without it: the modules in `api`.
   */
  shows?: readonly InstallationModuleId[];
}

/** What shared code may know about the active site. */
export interface SiteIdentity extends Pick<
  SiteConfig,
  | "name"
  | "domain"
  | "mail"
  | "ticketTag"
  | "images"
  | "color"
  | "theme"
  | "languages"
  | "internationalEnglish"
> {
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
