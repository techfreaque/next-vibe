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
}): boolean {
  if (input.stack.includes("-extension://")) {
    return false;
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
