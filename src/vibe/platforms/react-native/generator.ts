import "server-only";

import {
  existsSync,
  mkdirSync,
  readFileSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, relative } from "node:path";

import { findFilesByName } from "../../core/generators/shared/scanner";
import type { GeneratorDefinition } from "../../core/generators/shared/shared-inputs";
import {
  getProjectRoot,
  getSiteGeneratedDir,
  VIBE_IMPORT_ALIAS,
} from "../../core/project-paths";
import {
  appImportPath,
  siteRouteFiles,
  siteRouteInputs,
} from "../../core/site/route-files";
import { siteConfigProblem } from "../../core/site/site-config";
import { parseError } from "../../core/utils/parse-error";

const TARGET_DIR = join(
  getProjectRoot(),
  getSiteGeneratedDir(),
  "app-native/[locale]",
);
const ROUTE_FILES: ReadonlyArray<{
  source: "page.tsx" | "layout.tsx";
  target: "index.tsx" | "_layout.tsx";
  wrapper: string;
}> = [
  {
    source: "page.tsx",
    target: "index.tsx",
    wrapper: "createPageWrapperWithImport",
  },
  {
    source: "layout.tsx",
    target: "_layout.tsx",
    wrapper: "createLayoutWrapperWithImport",
  },
];

function hasCustomDirective(filePath: string): boolean {
  if (!existsSync(filePath)) {
    return false;
  }
  try {
    const lines = readFileSync(filePath, "utf-8").split("\n").slice(0, 10);
    return lines.some((l) => {
      const t = l.trim();
      return t === '"use custom"' || t === "'use custom'";
    });
  } catch {
    return false;
  }
}

/**
 * Relative paths are used both as import specifiers and matched against "/"
 * separators, so normalize away Windows backslashes at the boundary. A raw
 * backslash would otherwise land inside an import string as an escape sequence.
 */
function toPosix(p: string): string {
  return p.replaceAll("\\", "/");
}

function findFiles(dir: string, pattern: string): string[] {
  return findFilesByName(dir, pattern)
    .map((r: { fullPath: string }) => toPosix(relative(dir, r.fullPath)))
    .filter((p: string) => !p.includes("/i18n/"));
}

function formatCall(fnName: string, importPath: string): string {
  const singleLine = `export default ${fnName}(() => import("${importPath}"));`;
  if (singleLine.length <= 80) {
    return singleLine;
  }
  const innerLine = `  () => import("${importPath}"),`;
  if (innerLine.length <= 80) {
    return `export default ${fnName}(\n  () => import("${importPath}"),\n);`;
  }
  return `export default ${fnName}(\n  () =>\n    import("${importPath}"),\n);`;
}

/** Everything before the import path. Also tells a generated file from others. */
function wrapperImport(wrapper: string): string {
  return `import { ${wrapper} } from "${VIBE_IMPORT_ALIAS}/platforms/react-native/nextjs-compat-wrapper";\nexport default ${wrapper}(`;
}

function fileContent(wrapper: string, importPath: string): string {
  const head = wrapperImport(wrapper);
  return `${head.slice(0, head.lastIndexOf("export default"))}${formatCall(wrapper, importPath)}\n`;
}

export const generator: GeneratorDefinition = {
  key: "native-indexes",
  phase: "default",
  needs: {},
  cacheKey: "native-indexes",
  perSite: true,
  findInputs(live) {
    return [
      import.meta.path,
      ...(live?.routeFiles ?? []),
      ...siteRouteInputs(),
    ].toSorted();
  },
  async generate() {
    const created: string[] = [];
    const skipped: string[] = [];
    const removed: string[] = [];
    const errors: { file: string; error: string }[] = [];

    const sources = ROUTE_FILES.map((routeFile) => ({
      ...routeFile,
      ...siteRouteFiles(routeFile.source),
    }));
    const siteErrors = [
      siteConfigProblem() ?? [],
      sources.flatMap((found) => found.errors),
    ].flat();
    if (siteErrors.length > 0) {
      return {
        summary: "native indexes (the site cannot be read)",
        failed: siteErrors.join("; "),
      };
    }

    mkdirSync(TARGET_DIR, { recursive: true });

    for (const { target, wrapper, files } of sources) {
      for (const { dir, file } of files) {
        const targetPath = join(TARGET_DIR, dir, target);
        try {
          if (hasCustomDirective(targetPath)) {
            skipped.push(dir);
            continue;
          }
          mkdirSync(dirname(targetPath), { recursive: true });
          writeFileSync(
            targetPath,
            fileContent(wrapper, appImportPath(file)),
            "utf-8",
          );
          created.push(dir);
        } catch (error) {
          errors.push({ file: dir, error: parseError(error).message });
        }
      }

      const siteDirs = new Set(files.map(({ dir }) => dir));
      for (const file of findFiles(TARGET_DIR, target)) {
        if (siteDirs.has(toPosix(dirname(file)))) {
          continue;
        }
        const targetPath = join(TARGET_DIR, file);
        try {
          if (
            readFileSync(targetPath, "utf-8").startsWith(wrapperImport(wrapper))
          ) {
            unlinkSync(targetPath);
            removed.push(file);
          }
        } catch (error) {
          errors.push({ file, error: parseError(error).message });
        }
      }
    }

    if (errors.length > 0) {
      return {
        summary: `native indexes (${String(created.length)} created, ${String(errors.length)} errors)`,
        failed: errors.map((e) => `${e.file}: ${e.error}`).join("; "),
      };
    }
    return {
      summary: `native indexes (${String(created.length)} created, ${String(skipped.length)} skipped, ${String(removed.length)} removed)`,
      counts: {
        created: created.length,
        skipped: skipped.length,
        removed: removed.length,
      },
    };
  },
};
