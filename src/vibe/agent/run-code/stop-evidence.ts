/**
 * Structural evidence for a stopped run (prod X7QHrD5LbE_lfTEI 2026-12-19:
 * a program burned 120 CPU-s on 76 input files / 461 KB and nothing said
 * why). We never log the code or file names: only input extension counts,
 * imported top-level modules matched against a fixed list of common
 * libraries (anything else is only counted), so the next rows show whether
 * one package or import pattern always burns the budget (ours to fix:
 * preinstall, cache, warm sandbox) or the programs are just heavy.
 */

import { fileExtension, mimeTypeForPath } from "./file-types";

/** Common top-level modules; names outside this list are only counted. */
const KNOWN_MODULES: ReadonlySet<string> = new Set([
  "base64",
  "bs4",
  "chardet",
  "collections",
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
  "io",
  "itertools",
  "json",
  "lxml",
  "markdown",
  "math",
  "matplotlib",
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
  "sqlite3",
  "statistics",
  "statsmodels",
  "string",
  "struct",
  "sympy",
  "sys",
  "tabulate",
  "tarfile",
  "textwrap",
  "time",
  "typing",
  "unicodedata",
  "xlrd",
  "xml",
  "yaml",
  "zipfile",
]);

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
      (KNOWN_MODULES.has(top) ? known : other).add(top);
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
