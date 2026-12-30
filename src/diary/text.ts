/** Shapes of the entry text. Pure and client-safe. */

const DESCRIPTION_LENGTH = 155;

export function toParagraphs(body: string): string[] {
  return body
    .split(/\n\s*\n/u)
    .map((paragraph) => paragraph.replaceAll(/\s+/gu, " ").trim())
    .filter((paragraph) => paragraph.length > 0);
}

/**
 * The opening paragraph stands for the entry in the list. One that only
 * announces a quote takes the quote along, so the text ends with a sentence.
 */
export function toExcerpt(body: string): string {
  const paragraphs = toParagraphs(body);
  const end = paragraphs.findIndex((paragraph) => !paragraph.endsWith(":"));
  return paragraphs.slice(0, end + 1).join(" ");
}

/** The beginning, cut at a word, for search results and link previews. */
export function toDescription(body: string): string {
  const text = toParagraphs(body).join(" ");
  if (text.length <= DESCRIPTION_LENGTH) {
    return text;
  }
  const cut = text.slice(0, DESCRIPTION_LENGTH - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[\s,;:.]+$/u, "")}…`;
}
