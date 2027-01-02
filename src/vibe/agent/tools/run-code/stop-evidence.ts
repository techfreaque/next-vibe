/** Structural diagnostics for sandbox runs without logging code or file names. */

import { createHash } from "node:crypto";

import { fileExtension, mimeTypeForPath } from "./file-types";
import { isDistributionImport } from "./sandbox/packages";

/**
 * Public modules that may be named in evidence, besides those in Pyodide's
 * package index: standard library and PyPI names. Any other name could be the
 * person's own.
 */
const KNOWN_MODULES: ReadonlySet<string> = new Set([
  "_thread",
  "arabic_reshaper",
  "base64",
  "bidi",
  "cairosvg",
  "camelot",
  "chardet",
  "collections",
  "concurrent",
  "csv",
  "dataclasses",
  "datetime",
  "decimal",
  "docx",
  "docx2pdf",
  "docxtpl",
  "ebooklib",
  "faker",
  "fitz",
  "fpdf",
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
  "mammoth",
  "markdown",
  "math",
  "moviepy",
  "msoffcrypto",
  "multiprocessing",
  "odf",
  "ollama",
  "openpyxl",
  "operator",
  "os",
  "pathlib",
  "pdf2image",
  "pdfkit",
  "pdfminer",
  "pdfplumber",
  "pikepdf",
  "playwright",
  "plotly",
  "pptx",
  "psutil",
  "pydub",
  "pymupdf",
  "pypdf",
  "PyPDF2",
  "pytesseract",
  "qrcode",
  "random",
  "re",
  "reportlab",
  "seaborn",
  "selenium",
  "shutil",
  "socket",
  "spacy",
  "sqlite3",
  "statistics",
  "string",
  "struct",
  "subprocess",
  "sys",
  "tabulate",
  "tarfile",
  "tensorflow",
  "textwrap",
  "threading",
  "time",
  "tkinter",
  "torch",
  "transformers",
  "typing",
  "unicodedata",
  "urllib",
  "weasyprint",
  "xlwt",
  "xml",
  "yfinance",
  "zipfile",
]);

export function isKnownPythonModule(name: string): boolean {
  return KNOWN_MODULES.has(name) || isDistributionImport(process.cwd(), name);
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

/** Public programs that may be named in evidence, as the module names above. */
const KNOWN_PROGRAM =
  /["'](bash|convert|curl|ffmpeg|ffprobe|git|libreoffice|magick|node|npm|pandoc|pdftoppm|pdftotext|pip3?|python3?|sh|soffice|tesseract|unzip|wget|zip)(?=["'\s])/g;

/** Programs the code names at the start of a text, such as `["ffmpeg", ...]`. */
export function programEvidence(code: string): string {
  return [
    ...new Set(Array.from(code.matchAll(KNOWN_PROGRAM), (match) => match[1])),
  ]
    .toSorted()
    .join(", ");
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

// A type alias (not an interface) so it fits the logger's metadata type.
export type ScriptShapeEvidence = {
  /** Same tag, same script: a resend and new work read differently. */
  codeTag: string;
  codeChars: number;
  /** `for` and `while` statements at the start of a line. */
  loopCount: number;
  /** Characters the run printed (its kept tail): 0 shows no progress. */
  printedChars: number;
};

/** What a stopped script looked like, without any of its text. */
export function scriptShapeEvidence(
  code: string,
  printedTail: string,
): ScriptShapeEvidence {
  return {
    codeTag: createHash("sha256").update(code).digest("base64url").slice(0, 12),
    codeChars: code.length,
    loopCount:
      code.match(/^[ \t]*(?:async[ \t]+)?(?:for|while)\b/gm)?.length ?? 0,
    printedChars: printedTail.length,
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
