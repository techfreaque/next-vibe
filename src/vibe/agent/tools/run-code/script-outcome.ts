/**
 * Why a script that ran came back with an exception.
 *
 * A script that raises its own exception (a failing test, a typo) is a valid
 * result: it is counted by cause and model. When the sandbox lacks what the
 * script needed, the call failed because of us and gets an error row.
 */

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

/** The exception line that ends a traceback: `ValueError: ...`. */
function exceptionLine(error: string): string {
  return error.trimEnd().split("\n").at(-1) ?? "";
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
  const missingImport =
    /^ModuleNotFoundError: No module named '([A-Za-z_]\w*)((?:\.\w+)*)'/.exec(
      line,
    );
  const root = missingImport?.[1];
  // Another package would not help: the script wanted the web. The network
  // answer names fetch-url (prod 2026-12-31 DiF28MS6).
  if (root && WEB_CLIENT_MODULES.has(root)) {
    return { kind: "network" };
  }
  return {
    kind: "module",
    knownMissingModule: root && isKnownPythonModule(root) ? root : null,
    missingImportScope: missingImport
      ? missingImport[2]
        ? "submodule"
        : "root"
      : null,
  };
}

/** The note that tells the model what to do instead. */
export function sandboxGapNote(
  gap: SandboxGap,
): SandboxGap["kind"] | "pdfModule" {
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
