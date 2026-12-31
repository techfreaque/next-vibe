/**
 * Generated files of Vibe Sense, the same for every site:
 * - graph-seeds-index.ts: all graph-seeds.ts files, for seeds.ts.
 * - figure-sources.ts: all endpoints whose figures fit on any dashboard, also
 *   those of modules a site leaves out, so a dashboard can tell a missing
 *   source from a switched-off app.
 */

import "server-only";

import { readFile } from "node:fs/promises";

import { z } from "zod";

import { GENERATED_DIR, getApiDir, VIBE_DIR } from "@/env/paths";

import type { ApiSection } from "../core/definition/endpoint-base";
import type { GeneratorDefinition } from "../core/generators/shared/shared-inputs";
import {
  findFilesRecursively,
  generateFileHeader,
  getRelativeImportPath,
  jsonToTs,
  toImportUrl,
  writeGeneratedFile,
} from "../core/generators/shared/utils";
import { type FigureSource, figureSourceOf } from "./dashboard/sources";

const FIGURE_SOURCES_FILE = `${GENERATED_DIR}/dataflow/figure-sources.ts`;
const FIGURE_SOURCE_MODULE = `${VIBE_DIR}/dataflow/dashboard/sources.ts`;
/** Only these definitions are imported: the others cannot hold a figure. */
const FIGURE_FIELDS = /\b(?:senseFigureField|collectionSummaryFields)\(/;

const definitionModuleSchema = z.custom<{ default: ApiSection }>(
  (value) => typeof value === "object" && value !== null && "default" in value,
);

async function findFigureSources(): Promise<FigureSource[]> {
  const files = findFilesRecursively(getApiDir(), "definition.ts");
  const found = await Promise.all(
    files.map(async (file): Promise<FigureSource[]> => {
      if (!FIGURE_FIELDS.test(await readFile(file, "utf-8"))) {
        return [];
      }
      const { default: section } = definitionModuleSchema.parse(
        await import(
          /* webpackIgnore: true */ /* turbopackIgnore: true */ /* @vite-ignore */ toImportUrl(
            file,
          )
        ),
      );
      return [
        section.GET,
        section.POST,
        section.PUT,
        section.PATCH,
        section.DELETE,
      ].flatMap((endpoint) => (endpoint && figureSourceOf(endpoint)) ?? []);
    }),
  );
  return found.flat().toSorted((a, b) => (a.tool < b.tool ? -1 : 1));
}

function renderFigureSources(sources: readonly FigureSource[]): string {
  const header = generateFileHeader(
    "AUTO-GENERATED FIGURE SOURCES",
    "generators/dataflow",
    { Sources: sources.length },
  );
  return `${header}

/* eslint-disable prettier/prettier */

import type { FigureSource } from "${getRelativeImportPath(FIGURE_SOURCE_MODULE, FIGURE_SOURCES_FILE)}";

/** Endpoints whose figures fit on any dashboard. */
export const figureSources: readonly FigureSource[] = ${jsonToTs(sources.map((source) => ({ ...source, path: [...source.path] })))};
`;
}

const OUTPUT_FILE = `${GENERATED_DIR}/dataflow/graph-seeds-index.ts`;

/**
 * Where GraphSeedEntry actually lives. The emitted import resolves from the
 * generated file's directory, not this one — a hand-written "./graph/types"
 * pointed at <generated>/dataflow/graph/types, which does not exist.
 */
const GRAPH_TYPES_MODULE = `${VIBE_DIR}/dataflow/graph/types.ts`;

async function validateFiles(files: string[]): Promise<string | null> {
  for (const file of files) {
    const content = await readFile(file, "utf-8");
    if (
      !content.includes("export const graphSeeds") &&
      !content.includes("export { graphSeeds }")
    ) {
      return `Graph seeds file ${file} must export 'graphSeeds' array`;
    }
  }
  return null;
}

function generateContent(seedFiles: string[], outputFile: string): string {
  const imports: string[] = [];
  const spreadEntries: string[] = [];

  let moduleIndex = 0;
  for (const file of seedFiles) {
    const relativePath = getRelativeImportPath(file, outputFile);
    imports.push(
      `import { graphSeeds as seedModule${moduleIndex} } from "${relativePath}";`,
    );
    spreadEntries.push(`  ...seedModule${moduleIndex},`);
    moduleIndex++;
  }

  const header = generateFileHeader(
    "AUTO-GENERATED GRAPH SEEDS INDEX",
    "Graph Seeds Index Generator",
    {
      Implements:
        "Auto-discovery of graph-seeds.ts files for Vibe Sense pipeline graphs",
      "Graph seed modules": seedFiles.length,
    },
  );

  return `${header}

/* eslint-disable prettier/prettier */
/* eslint-disable simple-import-sort/imports */

import type { GraphSeedEntry } from "${getRelativeImportPath(GRAPH_TYPES_MODULE, outputFile)}";

${imports.join("\n")}

/**
 * All graph seed entries discovered from the codebase.
 */
export const allGraphSeeds: GraphSeedEntry[] = [
${spreadEntries.join("\n")}
];
`;
}

export const generator: GeneratorDefinition = {
  key: "dataflow",
  phase: "default",
  needs: {},
  cacheKey: "dataflow",
  findInputs(live) {
    return [
      ...(live?.graphSeedFiles ??
        findFilesRecursively(getApiDir(), "graph-seeds.ts")),
      ...findFilesRecursively(getApiDir(), "definition.ts"),
    ].toSorted();
  },
  output: [OUTPUT_FILE, FIGURE_SOURCES_FILE],
  async generate(ctx) {
    const seedFiles = ctx.files.graphSeed;

    const validationError = await validateFiles(seedFiles);
    if (validationError) {
      return {
        summary: "graph seeds index (failed validation)",
        failed: `Graph seeds index generation failed: ${validationError}`,
      };
    }

    const content = generateContent(seedFiles, OUTPUT_FILE);
    await writeGeneratedFile(OUTPUT_FILE, content);

    const sources = await findFigureSources();
    await writeGeneratedFile(FIGURE_SOURCES_FILE, renderFigureSources(sources));

    return {
      summary: `Vibe Sense (${seedFiles.length} graph seed modules, ${sources.length} figure sources)`,
      counts: { modules: seedFiles.length, figureSources: sources.length },
    };
  },
};
