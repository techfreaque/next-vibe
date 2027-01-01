/**
 * Scripts that a browser app or an add-on evaluates in the page report the
 * page's own URL as their file. Our HTML tells them apart: a line or column it
 * does not have was never ours (prod DkQu5v9risf8Ief7, Bdz_T0Lzkuq5ynmC and
 * jc9zuhP58HUzmK_o, 2026-12-30: 425:18, 200:68 and 17:3648 in a document of 84
 * lines whose line 17 has 71 characters). So does a missing name our HTML never
 * mentions: an inline script of ours would be in it (prod DUFscwGP4qO3C_Ib:
 * "jQuery is not defined" at 1:445).
 */

interface Position {
  line: number;
  column: number;
}

const FRAME_POSITION = /(https?:\/\/[^\s()]+?):(\d+):(\d+)\)?$/;
/** `at name (<anonymous>:1:2)` with a plain function name, or `at <anonymous>:1:2`. */
const EVALUATED_FRAME =
  /^at (?:([A-Za-z_$][\w$]*) \(<anonymous>:(\d+):(\d+)\)|<anonymous>:(\d+):(\d+))$/;
const SCRIPT_FILE =
  /^\/(?:_next|@fs|@vite|@id|node_modules|src)\/|\.(?:m?js|tsx?|jsx)$/;
/** A line with markup can be written differently in the DOM than in our HTML. */
const MARKUP = /<[/!]?[a-z]/i;
const MISSING_NAME =
  /(?:^|: )(?:Can't find variable: ([\w$]+)|([\w$]+) is not defined)$/;

function isDocumentUrl(raw: string, pageOrigin: string): boolean {
  try {
    const url = new URL(raw);
    return url.origin === pageOrigin && !SCRIPT_FILE.test(url.pathname);
  } catch {
    return false;
  }
}

/** Every position the error names, or null once one of them is another file. */
function documentPositions(input: {
  pageOrigin: string;
  filename: string;
  lineno: number;
  colno: number;
  stack: string;
}): Position[] | null {
  const located = input.stack
    .split("\n")
    .map((line) => FRAME_POSITION.exec(line.trim()))
    .filter((match) => match !== null)
    .map((match) => ({
      file: match[1] ?? "",
      line: Number(match[2]),
      column: Number(match[3]),
    }));
  if (input.filename) {
    located.push({
      file: input.filename,
      line: input.lineno,
      column: input.colno,
    });
  }
  return located.length > 0 &&
    located.every(
      ({ file, line }) => line > 0 && isDocumentUrl(file, input.pageOrigin),
    )
    ? located
    : null;
}

interface EvaluatedFrame {
  name: string | null;
  line: number;
  column: number;
}

/** Chromium's frames of a script without an address, or null if one has any. */
function evaluatedFrames(stack: string): EvaluatedFrame[] | null {
  const frames = stack
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.startsWith("at "))
    .map((line) => EVALUATED_FRAME.exec(line));
  const located: EvaluatedFrame[] = [];
  for (const match of frames) {
    if (!match) {
      return null;
    }
    located.push({
      name: match[1] ?? null,
      line: Number(match[2] ?? match[4]),
      column: Number(match[3] ?? match[5]),
    });
  }
  return located.length > 0 ? located : null;
}

/**
 * A script without an address is one a browser app evaluates, or an inline one
 * our framework adds while the page runs. Ours stands in the document, with the
 * functions and places the stack names (prod -1A1lrpTcYSyBDHl: `ps` at 1:339,
 * called at 1:409, in no script of ours).
 */
function isEvaluatedByHost(
  stack: string,
  readInlineScripts: () => readonly string[] | null,
): boolean {
  const frames = evaluatedFrames(stack);
  // Places alone also fit a long line of ours: a function name has to tell.
  if (!frames?.some(({ name }) => name !== null)) {
    return false;
  }
  const scripts = readInlineScripts();
  return (
    scripts !== null &&
    !scripts.some((script) => {
      const lines = script.split("\n");
      const words = new Set(script.match(/[\w$]+/g));
      return frames.every(
        ({ name, line, column }) =>
          column <= (lines[line - 1]?.length ?? 0) &&
          (name === null || words.has(name)),
      );
    })
  );
}

/** Our HTML lacks all of the error's positions, or the name it looked for. */
export function isInjectedDocumentScript(input: {
  pageOrigin: string;
  message: string;
  filename: string;
  lineno: number;
  colno: number;
  stack: string;
  /** The document as markup, read only once the positions qualify. */
  readDocumentHtml: () => string | null;
  /** The text of every inline script in the document. */
  readInlineScripts: () => readonly string[] | null;
}): boolean {
  if (input.stack.includes("-extension://")) {
    return false;
  }
  if (isEvaluatedByHost(input.stack, input.readInlineScripts)) {
    return true;
  }
  const positions = documentPositions(input);
  const html = positions && input.readDocumentHtml();
  if (!html) {
    return false;
  }
  const missing = MISSING_NAME.exec(input.message);
  const name = missing?.[1] ?? missing?.[2];
  if (name !== undefined && !html.includes(name)) {
    return true;
  }
  const lines = html.split("\n");
  return positions.every(({ line, column }) => {
    const text = lines[line - 1];
    if (text === undefined) {
      return true;
    }
    return (
      line > 1 &&
      line < lines.length &&
      !MARKUP.test(text) &&
      column > text.length + 1
    );
  });
}
