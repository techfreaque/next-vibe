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
const NESTED_FENCE = /^\s+(?:`{3,}|~{3,})|^\s*(?:[-*+>]|\d+[.)])\s.*(?:`{3,}|~{3,})/;
const REACHES_FURTHER =
  /^ {0,3}(?:\[[^\]\n]+\]:|<(?:!|\?|\/?(?:pre|script|style|textarea)\b))/im;
/** Text or a heading; never a list marker, quote, table row, rule or HTML. */
const STARTS_BLOCK = /^(?:#{1,6}\s|[\p{L}"'(“„«¿¡]|\*{1,2}[^\s*]|\d+(?![\d.)]))/u;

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
      if (
        mark &&
        mark[1].startsWith(fence) &&
        mark[2].trim() === ""
      ) {
        fence = null;
      }
    } else if (mark) {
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
