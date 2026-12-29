/** Structural diagnostics for sandbox runs without logging code or file names. */

import { fileExtension, mimeTypeForPath } from "./file-types";

/** Common top-level modules and standard libraries relevant to sandbox limits. */
const KNOWN_MODULES: ReadonlySet<string> = new Set([
  "_thread",
  "base64",
  "bs4",
  "chardet",
  "collections",
  "concurrent",
  "csv",
  "dataclasses",
  "datetime",
  "dateutil",
  "decimal",
  "docx",
  "fitz",
  "fractions",
  "functools",
  "glob",
  "gzip",
  "hashlib",
  "html",
  "http",
  "io",
  "itertools",
  "json",
  "lxml",
  "markdown",
  "math",
  "matplotlib",
  "multiprocessing",
  "networkx",
  "numpy",
  "openpyxl",
  "operator",
  "os",
  "pandas",
  "pathlib",
  "PIL",
  "plotly",
  "polars",
  "pptx",
  "pyarrow",
  "pypdf",
  "PyPDF2",
  "pytz",
  "random",
  "re",
  "requests",
  "scipy",
  "seaborn",
  "shutil",
  "sklearn",
  "socket",
  "sqlite3",
  "statistics",
  "statsmodels",
  "string",
  "struct",
  "subprocess",
  "sympy",
  "sys",
  "tabulate",
  "tarfile",
  "textwrap",
  "threading",
  "time",
  "typing",
  "urllib",
  "unicodedata",
  "xlrd",
  "xml",
  "yaml",
  "zipfile",
]);

export function isKnownPythonModule(name: string): boolean {
  return KNOWN_MODULES.has(name);
}

const IMPORT_LINE =
  /^[ \t]*(?:from[ \t]+([A-Za-z_][\w.]*)[ \t]+import\b|import[ \t]+([A-Za-z_][\w.]*(?:[ \t]*,[ \t]*[A-Za-z_][\w.]*)*))/gm;

// A type alias (not an interface) so it fits the logger's metadata type.
export type ImportEvidence = {
  /** Known top-level modules the code imports, sorted. */
  knownModules: string[];
  /** How many other distinct top-level modules it imports. */
  otherModuleCount: number;
};

/** Top-level imported modules, without any other text from the code. */
export function importEvidence(code: string): ImportEvidence {
  const known = new Set<string>();
  const other = new Set<string>();
  for (const match of code.matchAll(IMPORT_LINE)) {
    const names = match[1] ? [match[1]] : (match[2]?.split(",") ?? []);
    for (const name of names) {
      const top = name.trim().split(".")[0];
      if (!top) {
        continue;
      }
      (isKnownPythonModule(top) ? known : other).add(top);
    }
  }
  return { knownModules: [...known].toSorted(), otherModuleCount: other.size };
}

// A type alias (not an interface) so it fits the logger's metadata type.
export type IdleCallEvidence = {
  /** The code reads standard input (input(), sys.stdin). */
  readsStdin: boolean;
  /** How many sleep( calls appear in the code. */
  sleepCalls: number;
};

/**
 * Calls that wait without using CPU, so a wall-limit stop with near-zero CPU
 * says which kind of wait it was (prod nqkr6-keFEX14kHj 2026-12-19: 300 s
 * wall, 0.04 s CPU, only `time` imported). Counts only, never code text.
 */
export function idleCallEvidence(code: string): IdleCallEvidence {
  return {
    readsStdin: /\binput\s*\(|\bsys\.stdin\b/.test(code),
    sleepCalls: code.match(/\bsleep\s*\(/g)?.length ?? 0,
  };
}

/** Input files per extension; unknown extensions count as "other". */
export function inputExtensionCounts(
  paths: readonly string[],
): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const path of paths) {
    const extension = fileExtension(path);
    const key =
      extension && mimeTypeForPath(path) !== "application/octet-stream"
        ? extension
        : "other";
    counts[key] = (counts[key] ?? 0) + 1;
  }
  return counts;
}
