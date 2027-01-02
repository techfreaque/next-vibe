/**
 * Reads the config of the active site, `src/env/sites/<VIBE_SITE>.ts`, for the
 * generators. Site code imports its own config file directly.
 */

import "server-only";

import { existsSync, readdirSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";

import { z } from "zod";

import { SITE_ENV_KEY, siteDefinitionFile, SITES_DIR } from "../../env/site";
import {
  type InstallationModuleId,
  isInstallationModuleId,
  moduleRequirements,
  pageFolderRequirements,
} from "../installation-modules/catalog";
import { getProjectRoot, getSiteId, getUiDir } from "../project-paths";
import type { SiteConfig } from "./define-site";

const load: {
  (file: string): { site: SiteConfig };
  cache: NodeJS.Require["cache"];
} = createRequire(import.meta.url);
const loaded = new Map<string, { version: number; site: SiteConfig }>();

/** Every site of this checkout. */
export function siteIds(): string[] {
  const dir = join(getProjectRoot(), SITES_DIR);
  return existsSync(dir)
    ? readdirSync(dir)
        .flatMap((name) => /^([a-z0-9][a-z0-9-]*)\.ts$/.exec(name)?.[1] ?? [])
        .toSorted()
    : [];
}

/** Undefined when `VIBE_SITE` names no file. A changed file is read again. */
export function activeSiteConfig(): SiteConfig | undefined {
  return siteConfig(getSiteId());
}

/** The config of any site of this checkout. */
export function siteConfig(id: string): SiteConfig | undefined {
  const file = join(getProjectRoot(), siteDefinitionFile(id));
  if (!existsSync(file)) {
    return undefined;
  }
  const version = statSync(file).mtimeMs;
  const known = loaded.get(file);
  if (known?.version === version) {
    return known.site;
  }
  delete load.cache[file];
  const { site } = load(file);
  loaded.set(file, { version, site });
  return site;
}

/** Where visitors of the other sites of this checkout write to. */
export function otherSiteMails(): string[] {
  const own = activeSiteConfig()?.mail.toLowerCase();
  const mails = siteIds().flatMap(
    (id) => siteConfig(id)?.mail.toLowerCase() ?? [],
  );
  return [...new Set(mails)].filter((mail) => mail !== own).toSorted();
}

/** Project-relative page folders of the site, its own one first. */
export function sitePageFolders(): string[] {
  const own = `(${getSiteId()})`;
  const listed = activeSiteConfig()?.pages ?? [];
  return listed.toSorted(
    (a, b) =>
      Number(b === own) - Number(a === own) ||
      listed.indexOf(a) - listed.indexOf(b),
  );
}

/** The site's own words for shared texts, undefined when it has none. */
export function siteTextsFile(): string | undefined {
  const file = join(
    getUiDir(),
    `(${getSiteId()})`,
    "shared-texts/i18n/index.ts",
  );
  return existsSync(file) ? file : undefined;
}

/** Project-relative files of the logo and of every other picture of the site. */
export function siteImageFiles(): string[] {
  const config = activeSiteConfig();
  return [config?.logo, config?.images]
    .flatMap((images) => Object.values(images ?? {}))
    .map((src) => join("public", src));
}

/** The site's own list of pages for search engines, undefined without one. */
export function siteSitemapFile(): string | undefined {
  const file = join(getUiDir(), `(${getSiteId()})`, "sitemap-pages.ts");
  return existsSync(file) ? file : undefined;
}

export function siteLlmsFile(): string | undefined {
  const file = join(getUiDir(), `(${getSiteId()})`, "llms.ts");
  return existsSync(file) ? file : undefined;
}

/** Whether the build has this module. */
export function siteHasModule(id: InstallationModuleId): boolean {
  return activeSiteConfig()?.api.includes(id) ?? false;
}

/**
 * Whether the site's `only` names `path`: a page with its leading slash, or the
 * address of an endpoint. Everything is built when a site has no such list.
 */
export function isAllowedOnSite(path: string): boolean {
  const only = activeSiteConfig()?.only;
  return (
    only === undefined || only.some((entry) => allowListMatches(entry, path))
  );
}

export function allowListMatches(entry: string, path: string): boolean {
  const folder = entry.replace(/\/\*$/, "");
  return path === folder || (folder !== entry && path.startsWith(`${folder}/`));
}

/** Names nobody can send a mail to (RFC 2606 and 6761). */
const RESERVED_DOMAIN =
  /(?:^|\.)(?:example(?:\.(?:com|net|org))?|test|invalid|localhost|local)$/iu;

function isPublicMail(mail: string | undefined): boolean {
  const address = z.email().safeParse(mail);
  return (
    address.success &&
    !RESERVED_DOMAIN.test(address.data.slice(address.data.indexOf("@") + 1))
  );
}

/** Why nothing may be generated, undefined when the config is complete. */
export function siteConfigProblem(): string | undefined {
  const id = getSiteId();
  const file = siteDefinitionFile(id);
  const config = activeSiteConfig();
  if (config === undefined) {
    return `There is no ${file}. Set ${SITE_ENV_KEY} to one of: ${siteIds().join(", ")}`;
  }
  if (!isPublicMail(config.mail)) {
    return `${file} needs \`mail\`, an address visitors can write to. Found: ${config.mail ?? "nothing"}`;
  }
  if (config.images === undefined || config.color === undefined) {
    return `${file} needs \`images\` and \`color\`, or its links and tabs look like another website`;
  }
  const noImage = siteImageFiles().filter(
    (image) => !existsSync(join(getProjectRoot(), image)),
  );
  if (noImage.length > 0) {
    return `${file} names a picture that does not exist: ${noImage.join(", ")}`;
  }
  const unknown = [...config.api, ...(config.shows ?? [])].filter(
    (module) => !isInstallationModuleId(module),
  );
  if (unknown.length > 0) {
    return `${file} lists unknown modules: ${unknown.join(", ")}`;
  }
  if (!config.pages.includes(`(${id})`)) {
    return `${file} does not list its own page folder (${id})`;
  }
  const missing = [
    ...config.pages.map((name) => ({
      name,
      needs: pageFolderRequirements(name),
    })),
    ...config.api.map((name) => ({ name, needs: moduleRequirements(name) })),
  ].flatMap(({ name, needs }) =>
    needs
      .filter((need) => !config.api.includes(need))
      .map((need) => `${name} needs the module ${need}`),
  );
  if (missing.length > 0) {
    return `${file}: ${missing.join(", ")}. Add it to \`api\`.`;
  }
  if (!existsSync(join(getUiDir(), `(${id})`, "page.tsx"))) {
    return `The site ${id} has no start page: src/_pages/(${id})/page.tsx`;
  }
  const gone = config.pages.filter(
    (folder) => !existsSync(join(getUiDir(), folder)),
  );
  return gone.length > 0
    ? `${file} lists page folders that do not exist: ${gone.join(", ")}`
    : undefined;
}
