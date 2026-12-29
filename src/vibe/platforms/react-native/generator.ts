import "server-only";

import {
  existsSync,
  mkdirSync,
  readFileSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, relative } from "node:path";

import { getSrcDir, getUiDir, VIBE_IMPORT_ALIAS } from "@/env/paths";

import { findFilesByName } from "../../core/generators/shared/scanner";
import type { GeneratorDefinition } from "../../core/generators/shared/shared-inputs";
import { parseError } from "../../core/utils/parse-error";

const SOURCE_DIR = getUiDir();
const TARGET_DIR = join(getSrcDir(), "generated/app-native/[locale]");
const ROUTE_FILES: ReadonlyArray<{
  source: "page" | "layout";
  target: "index.tsx" | "_layout.tsx";
}> = [
  { source: "page", target: "index.tsx" },
  { source: "layout", target: "_layout.tsx" },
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

function pageContent(relativePath: string, kind: "page" | "layout"): string {
  const importPath = `@/_pages${relativePath ? `/${relativePath}` : ""}/${kind}`;
  const wrapperPath = `${VIBE_IMPORT_ALIAS}/platforms/react-native/nextjs-compat-wrapper`;
  if (kind === "page") {
    return `import { createPageWrapperWithImport } from "${wrapperPath}";\n${formatCall("createPageWrapperWithImport", importPath)}\n`;
  }
  return `import { createLayoutWrapperWithImport } from "${wrapperPath}";\n${formatCall("createLayoutWrapperWithImport", importPath)}\n`;
}

export const generator: GeneratorDefinition = {
  key: "native-indexes",
  phase: "default",
  needs: {},
  cacheKey: "native-indexes",
  findInputs(live) {
    const pagesDir = getUiDir();
    return [
      import.meta.path,
      ...(live?.routeFiles ?? []),
      ...ROUTE_FILES.flatMap(({ source }) =>
        findFilesByName(pagesDir, `${source}.tsx`).map(
          ({ fullPath }) => fullPath,
        ),
      ),
    ].toSorted();
  },
  async generate() {
    const created: string[] = [];
    const skipped: string[] = [];
    const removed: string[] = [];
    const errors: { file: string; error: string }[] = [];

    if (!existsSync(SOURCE_DIR)) {
      return {
        summary: "native indexes (source dir missing)",
        counts: { created: 0, skipped: 0, removed: 0 },
      };
    }

    mkdirSync(TARGET_DIR, { recursive: true });

    for (const { source, target } of ROUTE_FILES) {
      const sourceDirs = new Set(
        findFiles(SOURCE_DIR, `${source}.tsx`).map((file) =>
          toPosix(dirname(file)),
        ),
      );
      for (const rel of sourceDirs) {
        const targetPath = join(TARGET_DIR, rel, target);
        try {
          if (hasCustomDirective(targetPath)) {
            skipped.push(rel);
            continue;
          }
          mkdirSync(dirname(targetPath), { recursive: true });
          writeFileSync(
            targetPath,
            pageContent(rel === "." ? "" : rel, source),
            "utf-8",
          );
          created.push(rel);
        } catch (error) {
          errors.push({ file: rel, error: parseError(error).message });
        }
      }

      for (const file of findFiles(TARGET_DIR, target)) {
        const rel = toPosix(dirname(file));
        if (sourceDirs.has(rel)) {
          continue;
        }
        const targetPath = join(TARGET_DIR, file);
        try {
          if (
            readFileSync(targetPath, "utf-8") ===
            pageContent(rel === "." ? "" : rel, source)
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
