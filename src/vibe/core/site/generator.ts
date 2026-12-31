/**
 * Site generator: writes what shared code may know about the active site to
 * `<generated>/site/`. Shared code never imports the site's folder itself.
 */

import "server-only";

import { join } from "node:path";

import { getProjectRoot, getSiteGeneratedDir } from "../project-paths";

import type {
  GeneratorDefinition,
  GeneratorResult,
} from "../generators/shared/shared-inputs";
import {
  generateFileHeader,
  writeGeneratedFile,
} from "../generators/shared/utils";
import { siteFolderProblem, siteRouteFiles } from "./route-files";

const OUTPUT_FILE = `${getSiteGeneratedDir()}/site/pages.ts`;

/** Address patterns of the site's pages. Route groups are no part of them. */
export function sitePagePatterns(): string[] {
  return siteRouteFiles("page.tsx")
    .files.map(
      ({ dir }) =>
        `/${dir
          .split("/")
          .filter((segment) => segment !== "." && !/^\(.+\)$/.test(segment))
          .join("/")}`,
    )
    .filter((pattern) => pattern !== "/[...notFound]")
    .toSorted((a, b) => (a < b ? -1 : 1));
}

export const generator: GeneratorDefinition = {
  key: "site",
  phase: "default",
  needs: {},
  cacheKey: "site",
  perSite: true,
  output: OUTPUT_FILE,
  findInputs() {
    return [
      import.meta.path,
      ...siteRouteFiles("page.tsx").files.map(({ siteFile }) => siteFile),
    ];
  },
  async generate(): Promise<GeneratorResult> {
    const problem = siteFolderProblem();
    if (problem !== undefined) {
      return { summary: "site (cannot be read)", failed: problem };
    }
    const patterns = sitePagePatterns();
    await writeGeneratedFile(
      join(getProjectRoot(), OUTPUT_FILE),
      [
        generateFileHeader("Site Pages", "site generator", {
          command: "vibe gen",
          pages: patterns.length,
        }),
        "",
        "/** Every page of the active site, without its locale. */",
        "export const SITE_PAGES: readonly string[] = [",
        ...patterns.map((pattern) => `  ${JSON.stringify(pattern)},`),
        "];",
        "",
      ].join("\n"),
    );
    return {
      summary: `site (${String(patterns.length)} pages)`,
      counts: { pages: patterns.length },
    };
  },
};
