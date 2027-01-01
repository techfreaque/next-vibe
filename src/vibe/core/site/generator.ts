/**
 * Site generator: writes what shared code may know about the active site to
 * `<generated>/site/`. Shared code never imports the site's folder itself.
 */

import "server-only";

import { readFileSync } from "node:fs";
import { basename, join } from "node:path";

import type {
  GeneratorDefinition,
  GeneratorResult,
} from "../generators/shared/shared-inputs";
import {
  generateFileHeader,
  writeGeneratedFile,
} from "../generators/shared/utils";
import {
  getProjectRoot,
  getSiteGeneratedDir,
  getSiteId,
} from "../project-paths";
import type { SiteIdentity } from "./define-site";
import { activeConfigFile, routeAddress, siteRouteFiles } from "./route-files";
import {
  activeSiteConfig,
  siteConfigProblem,
  siteLogoFiles,
  siteTextsFile,
} from "./site-config";

const OUTPUT_DIR = `${getSiteGeneratedDir()}/site`;
const OUTPUT_FILE = `${OUTPUT_DIR}/pages.ts`;
const TEXTS_FILE = `${OUTPUT_DIR}/texts.ts`;
const EMAIL_LOGO_FILE = `${OUTPUT_DIR}/email-logo.ts`;

/** Address patterns of the site's pages. Route groups are no part of them. */
export function sitePagePatterns(): string[] {
  return siteRouteFiles("page.tsx")
    .files.map(({ dir }) => routeAddress(dir))
    .filter((pattern) => pattern !== "/[...notFound]")
    .toSorted((a, b) => (a < b ? -1 : 1));
}

function logoImage(src: string): { src: string; inline: string } {
  const file = join(getProjectRoot(), "public", src);
  return {
    src,
    inline: `data:${Bun.file(file).type};base64,${readFileSync(file).toString("base64")}`,
  };
}

/** Undefined when the site has no config. */
export function siteIdentity(): SiteIdentity | undefined {
  const config = activeSiteConfig();
  return (
    config && {
      id: getSiteId(),
      name: config.name,
      domain: config.domain,
      ...(config.logo && {
        logo: {
          light: logoImage(config.logo.light),
          dark: logoImage(config.logo.dark),
        },
      }),
    }
  );
}

/** Apart from the pages: every translation reads this file. */
function textsSource(): string[] {
  const own = siteTextsFile();
  return own === undefined
    ? [
        'import type { SiteTexts } from "next-vibe/core/site/site-texts";',
        "",
        "export const SITE_TEXTS: SiteTexts = {};",
      ]
    : [
        `export { siteTexts as SITE_TEXTS } from "@/_pages/(${getSiteId()})/shared-texts/i18n";`,
      ];
}

/** In the code, so a mail can never miss its logo. Only the server reads it. */
function emailLogoSource(): string[] {
  const config = activeSiteConfig();
  const src = config?.logo?.email;
  const logo =
    config === undefined || src === undefined
      ? null
      : {
          filename: basename(src),
          cid: `logo@${config.domain}`,
          base64: readFileSync(join(getProjectRoot(), "public", src)).toString(
            "base64",
          ),
        };
  return [
    "export const EMAIL_LOGO: {",
    "  filename: string;",
    "  cid: string;",
    "  base64: string;",
    `} | null = ${JSON.stringify(logo)};`,
  ];
}

export const generator: GeneratorDefinition = {
  key: "site",
  phase: "default",
  needs: {},
  cacheKey: "site",
  perSite: true,
  output: [OUTPUT_FILE, TEXTS_FILE, EMAIL_LOGO_FILE],
  findInputs() {
    return [
      import.meta.path,
      activeConfigFile(),
      ...siteLogoFiles(),
      ...[siteTextsFile()].filter((file) => file !== undefined),
      ...siteRouteFiles("page.tsx").files.map(({ file }) => file),
    ];
  },
  async generate(): Promise<GeneratorResult> {
    const problem = siteConfigProblem();
    if (problem !== undefined) {
      return { summary: "site (cannot be read)", failed: problem };
    }
    const patterns = sitePagePatterns();
    const config = activeSiteConfig();
    const modules = config?.api ?? [];
    await writeGeneratedFile(
      join(getProjectRoot(), OUTPUT_FILE),
      [
        generateFileHeader("Site Pages", "site generator", {
          command: "vibe gen",
          pages: patterns.length,
          modules: modules.length,
        }),
        "",
        'import type { InstallationModuleId } from "next-vibe/core/installation-modules/catalog";',
        'import type { SiteIdentity } from "next-vibe/core/site/define-site";',
        "",
        `export const SITE: SiteIdentity = ${JSON.stringify(siteIdentity())};`,
        "",
        "/** Every page of the active site, without its locale. */",
        "export const SITE_PAGES: readonly string[] = [",
        ...patterns.map((pattern) => `  ${JSON.stringify(pattern)},`),
        "];",
        "",
        "/** Every module in the build of the active site. The core is always in. */",
        "export const SITE_MODULES: readonly InstallationModuleId[] = [",
        ...modules.map((id) => `  ${JSON.stringify(id)},`),
        "];",
        "",
      ].join("\n"),
    );
    for (const [file, title, source] of [
      [TEXTS_FILE, "Site Texts", textsSource()],
      [EMAIL_LOGO_FILE, "Site Email Logo", emailLogoSource()],
    ] as const) {
      await writeGeneratedFile(
        join(getProjectRoot(), file),
        [
          generateFileHeader(title, "site generator", { command: "vibe gen" }),
          "",
          ...source,
          "",
        ].join("\n"),
      );
    }
    return {
      summary: `site (${String(patterns.length)} pages, ${String(modules.length)} modules)`,
      counts: { pages: patterns.length, modules: modules.length },
    };
  },
};
