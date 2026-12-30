/**
 * Markdown cut into parts that can be rendered on their own.
 *
 * An answer grows by a few characters per frame. Parsing all of it again each
 * time costs more the longer it gets: at 15,000 characters one frame's work no
 * longer fitted between two frames, and the page stopped reacting to clicks and
 * typing until the answer was over. Cut into parts, only the last one changes.
 *
 * A cut is made only where Markdown itself ends every open block: at a blank
 * line followed by text or a heading that starts in the first column, outside
 * a code fence. A list, a quote and a table therefore stay whole. Definitions
 * (`[1]: ...`) and raw HTML can reach across such a line, so a text that holds
 * one stays in one part.
 */

const FENCE = /^ {0,3}(`{3,}|~{3,})(.*)$/;
/** Any fence, also one indented inside a list item. */
const NESTED_FENCE =
  /^\s+(?:`{3,}|~{3,})|^\s*(?:[-*+>]|\d+[.)])\s.*(?:`{3,}|~{3,})/;
const REACHES_FURTHER =
  /^ {0,3}(?:\[[^\]\n]+\]:|<(?:!|\?|\/?(?:pre|script|style|textarea)\b))/im;
/** Text or a heading; never a list marker, quote, table row, rule or HTML. */
const STARTS_BLOCK =
  /^(?:#{1,6}\s|[\p{L}"'(“„«¿¡]|\*{1,2}[^\s*]|\d+(?![\d.)]))/u;

export function splitMarkdownBlocks(markdown: string): string[] {
  if (REACHES_FURTHER.test(markdown)) {
    return [markdown];
  }
  const parts: string[] = [];
  let start = 0;
  let offset = 0;
  let blankBefore = false;
  let fence: string | null = null;
  for (const line of markdown.split("\n")) {
    const mark = FENCE.exec(line);
    if (fence !== null) {
      if (mark && mark[1].startsWith(fence) && mark[2].trim() === "") {
        fence = null;
      }
    } else if (mark && !isInlineFence(mark)) {
      fence = mark[1];
    } else if (NESTED_FENCE.test(line)) {
      // Where a fence inside a list ends depends on the list. Keep the rest whole.
      break;
    } else if (blankBefore && offset > start && STARTS_BLOCK.test(line)) {
      parts.push(markdown.slice(start, offset));
      start = offset;
    }
    blankBefore = line.trim() === "";
    offset += line.length + 1;
  }
  parts.push(markdown.slice(start));
  return parts;
}

export interface MarkdownPart {
  text: string;
  /** Set for a fenced block: its language, "" when the fence names none. */
  language?: string;
}

/** Text and fenced code in their order; a fence still open runs to the end. */
export function splitFencedCode(markdown: string): MarkdownPart[] {
  const parts: MarkdownPart[] = [];
  let lines: string[] = [];
  let fence: { mark: string; language: string } | null = null;
  const flush = (): void => {
    const text = lines.join("\n");
    if (text.trim()) {
      parts.push(fence ? { text, language: fence.language } : { text });
    }
    lines = [];
  };
  for (const line of markdown.split("\n")) {
    const mark = FENCE.exec(line);
    if (fence === null && mark && !isInlineFence(mark)) {
      flush();
      fence = {
        mark: mark[1],
        language: mark[2].trim().split(/\s/)[0] ?? "",
      };
    } else if (
      fence !== null &&
      mark?.[1].startsWith(fence.mark) &&
      mark[2].trim() === ""
    ) {
      flush();
      fence = null;
    } else {
      lines.push(line);
    }
  }
  flush();
  return parts;
}

/** Backticks after the opening ones on the same line make it inline code. */
function isInlineFence(mark: RegExpExecArray): boolean {
  return mark[1].startsWith("`") && mark[2].includes("`");
}
