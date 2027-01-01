/** Structural diagnostics for sandbox runs without logging code or file names. */

import { fileExtension, mimeTypeForPath } from "./file-types";

/**
 * Public modules that may be named in evidence: a receipt with one of them says
 * which package the sandbox should gain. Any other name could be the person's own.
 */
const KNOWN_MODULES: ReadonlySet<string> = new Set([
  "_thread",
  "arabic_reshaper",
  "base64",
  "bidi",
  "bs4",
  "cairosvg",
  "camelot",
  "chardet",
  "collections",
  "concurrent",
  "Crypto",
  "cryptography",
  "csv",
  "cv2",
  "dataclasses",
  "datetime",
  "dateutil",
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
  "geopandas",
  "glob",
  "gzip",
  "hashlib",
  "html",
  "http",
  "httpx",
  "imageio",
  "io",
  "itertools",
  "jinja2",
  "json",
  "lxml",
  "mammoth",
  "markdown",
  "math",
  "matplotlib",
  "moviepy",
  "msoffcrypto",
  "multiprocessing",
  "networkx",
  "nltk",
  "numpy",
  "odf",
  "ollama",
  "openai",
  "openpyxl",
  "operator",
  "os",
  "pandas",
  "pathlib",
  "pdf2image",
  "pdfkit",
  "pdfminer",
  "pdfplumber",
  "pikepdf",
  "PIL",
  "playwright",
  "plotly",
  "polars",
  "pptx",
  "psutil",
  "pyarrow",
  "pydub",
  "pymupdf",
  "pypdf",
  "PyPDF2",
  "pytesseract",
  "pytz",
  "qrcode",
  "random",
  "re",
  "regex",
  "reportlab",
  "requests",
  "rich",
  "scipy",
  "seaborn",
  "selenium",
  "shutil",
  "skimage",
  "sklearn",
  "socket",
  "soundfile",
  "spacy",
  "sqlite3",
  "statistics",
  "statsmodels",
  "string",
  "struct",
  "subprocess",
  "svgwrite",
  "sympy",
  "sys",
  "tabulate",
  "tarfile",
  "tensorflow",
  "textwrap",
  "threading",
  "time",
  "tkinter",
  "torch",
  "tqdm",
  "transformers",
  "typing",
  "unicodedata",
  "urllib",
  "weasyprint",
  "wordcloud",
  "xlrd",
  "xlwt",
  "xml",
  "yaml",
  "yfinance",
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
