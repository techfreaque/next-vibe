/**
 * Why a script that ran came back with an exception.
 *
 * A script that raises its own exception (a failing test, a typo) is a valid
 * result: it is counted by cause and model. When the sandbox lacks what the
 * script needed, the call failed because of us and gets an error row.
 */

import { createHash } from "node:crypto";

import type { WidgetData } from "next-vibe/core/utils/json";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import {
  OUTCOME_DIMENSION_KEY,
  type ScriptCause,
  scriptDimension,
} from "next-vibe/logger/outcome-dimension";
import type { EndpointLogger } from "next-vibe/logger/types";

import { RUN_CODE_ALIAS, RUN_CODE_KEBAB_ALIAS } from "./constants";
import { isKnownPythonModule } from "./stop-evidence";

/** What the sandbox does not have. Fixed names, never text of the script. */
type SandboxGap =
  | { kind: "process" | "network" | "thread" | "font" }
  | {
      kind: "module";
      knownMissingModule: string | null;
      missingImportScope: "root" | "submodule" | null;
    };

/** Packages that only load something from the web. */
const WEB_CLIENT_MODULES: ReadonlySet<string> = new Set([
  "aiohttp",
  "httpx",
  "playwright",
  "requests",
  "selenium",
  "urllib3",
  "yfinance",
]);

/** Packages for PDF files, a job pypdf and reportlab do in the sandbox. */
const PDF_MODULES: ReadonlySet<string> = new Set([
  "PyPDF2",
  "camelot",
  "fitz",
  "fpdf",
  "pdf2image",
  "pdfkit",
  "pdfminer",
  "pdfplumber",
  "pikepdf",
  "pymupdf",
  "weasyprint",
]);

/**
 * What Pyodide writes below a missing module it knows: `The module 'tkinter' is
 * removed from the Python standard library ...`, then a link.
 */
const PYODIDE_MODULE_HINT = /\nThe module '([A-Za-z_]\w*)[\w.]*' is ([\s\S]*)$/;

/** The exception line that ends a traceback: `ValueError: ...`. */
function exceptionLine(error: string): string {
  return (
    error.replace(PYODIDE_MODULE_HINT, "").trimEnd().split("\n").at(-1) ?? ""
  );
}

/** The module a script could not import, with its submodule path. */
function missingModule(
  error: string,
): { root: string; submodule: boolean } | null {
  const match =
    /^ModuleNotFoundError: No module named '([A-Za-z_]\w*)((?:\.\w+)*)'/.exec(
      exceptionLine(error),
    );
  return match?.[1] ? { root: match[1], submodule: Boolean(match[2]) } : null;
}

/**
 * One-way tag of a missing module that evidence may not name. Hashing public
 * package names (pypi.org/simple) the same way finds the package to add, and a
 * person's own module stays unreadable.
 */
export function missingModuleTag(error: string): string | null {
  const root = missingModule(error)?.root;
  return root === undefined
    ? null
    : createHash("sha256").update(root).digest("base64url").slice(0, 12);
}

/** The missing module is a Python file the sandbox did load for this run. */
export function missesLoadedFile(
  error: string,
  loadedPaths: readonly string[],
): boolean {
  const root = missingModule(error)?.root;
  return (
    root !== undefined &&
    loadedPaths.some((path) => path.endsWith(`/${root}.py`))
  );
}

/** Classify the first call from submitted code in the final Python traceback. */
export function sandboxGapCaller(error: string): string | null {
  const traceback = error.lastIndexOf("Traceback (most recent call last):");
  if (traceback === -1) {
    return null;
  }
  const frames = Array.from(
    error.slice(traceback).matchAll(/^  File "([^"\r\n]+)", line \d+\b/gm),
    (match) => match[1],
  );
  const script = frames.lastIndexOf("<exec>");
  if (script === -1) {
    return null;
  }
  const caller = frames[script + 1];
  if (caller === undefined) {
    return "script";
  }
  if (/^\/lib\/python\d+\.\d+\/site-packages\//.test(caller)) {
    return "installed-package";
  }
  return /^\/lib\/python\d+(?:\.\d+)?(?:\.zip)?\//.test(caller)
    ? "standard-library"
    : "other-python-file";
}

export function sandboxGap(error: string | null): SandboxGap | null {
  if (error === null) {
    return null;
  }
  const line = exceptionLine(error);
  if (line.includes("does not support processes")) {
    return { kind: "process" };
  }
  if (line.includes("Host is unreachable")) {
    return { kind: "network" };
  }
  if (line.includes("can't start new thread")) {
    return { kind: "thread" };
  }
  if (/^OSError: cannot open resource$/.test(line)) {
    return { kind: "font" };
  }
  if (!line.startsWith("ModuleNotFoundError: ")) {
    return null;
  }
  const missing = missingModule(error);
  const root = missing?.root;
  // Another package would not help: the script wanted the web. The network
  // answer names fetch-url (prod 2026-12-31 DiF28MS6).
  if (root && WEB_CLIENT_MODULES.has(root)) {
    return { kind: "network" };
  }
  const hint = PYODIDE_MODULE_HINT.exec(error);
  const inStandardLibrary =
    hint?.[1] === root && hint?.[2]?.includes("Python standard library");
  return {
    kind: "module",
    knownMissingModule:
      root && (inStandardLibrary || isKnownPythonModule(root)) ? root : null,
    missingImportScope: missing
      ? missing.submodule
        ? "submodule"
        : "root"
      : null,
  };
}

/**
 * The web addresses a script writes out as whole quoted strings, so the answer
 * can name what to fetch. For the model that wrote them only, never for a log.
 */
export function scriptWebAddresses(code: string): string[] {
  const literals = code.matchAll(/(["'])(https?:\/\/[^\s"'{}]+)\1/g);
  return [...new Set(Array.from(literals, (match) => match[2] ?? ""))].slice(
    0,
    3,
  );
}

/** The note that tells the model what to do instead. */
export function sandboxGapNote(
  gap: SandboxGap,
  withoutCortex: boolean,
  programs: string,
): SandboxGap["kind"] | "pdfModule" | "networkWithoutCortex" | "mediaProcess" {
  // Python cannot do this step at all, the media tools can (prod gYwTReZF).
  if (gap.kind === "process" && /\bff(mpeg|probe)\b/.test(programs)) {
    return "mediaProcess";
  }
  if (gap.kind === "network" && withoutCortex) {
    // No Cortex there: a downloaded file reaches the script only through files.
    return "networkWithoutCortex";
  }
  return gap.kind === "module" &&
    gap.knownMissingModule !== null &&
    PDF_MODULES.has(gap.knownMissingModule)
    ? "pdfModule"
    : gap.kind;
}

/** The script asked for this existing file and did not find it. */
export function missesFile(error: string | null, path: string): boolean {
  if (error === null) {
    return false;
  }
  const line = exceptionLine(error);
  return (
    line.startsWith("FileNotFoundError") &&
    (line.includes(`'${path}'`) || line.includes(`"${path}"`))
  );
}

export function scriptCause(error: string): ScriptCause {
  if (sandboxGap(error) !== null) {
    return "sandbox";
  }
  const name = /^([\w.]+)/.exec(exceptionLine(error))?.[1];
  switch (name) {
    case "AssertionError":
      return "assertion";
    case "SyntaxError":
    case "IndentationError":
    case "TabError":
      return "syntax";
    case "FileNotFoundError":
      return "file-not-found";
    default:
      return "raised";
  }
}

/** Counts the exception of a finished run by cause and model. */
export function countScriptException(params: {
  target: string | undefined;
  result: WidgetData | undefined;
  model: string;
  logger: EndpointLogger;
}): void {
  const { target, model, logger } = params;
  if (target !== RUN_CODE_ALIAS && target !== RUN_CODE_KEBAB_ALIAS) {
    return;
  }
  // execute-tool wraps the tool's own answer in `result`.
  let run = params.result;
  if (isRecord(run) && isRecord(run["result"])) {
    run = run["result"];
  }
  if (
    isRecord(run) &&
    run["ok"] === false &&
    typeof run["error"] === "string"
  ) {
    logger.info(OperationalOutcome.RUN_CODE_SCRIPT_EXCEPTION, {
      [OUTCOME_DIMENSION_KEY]: scriptDimension(
        scriptCause(run["error"]),
        model,
      ),
    });
  }
}

function isRecord(
  value: WidgetData | undefined,
): value is { [key: string]: WidgetData } {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    !(value instanceof Date)
  );
}
