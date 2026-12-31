import TurndownService from "turndown";

import { stripInlineImageData } from "#fetch-url-content/inline-image-data";

import type { HtmlConversionStage } from "./fetch-worker";

/** Convert documents against the final fetched URL, including redirects. */
export function htmlToMarkdown(html: string, sourceUrl: string): string {
  const converter = new TurndownService({
    headingStyle: "atx",
    codeBlockStyle: "fenced",
    bulletListMarker: "-",
    emDelimiter: "*",
    strongDelimiter: "**",
  });
  converter.addRule("strikethrough", {
    filter: ["del", "s"],
    replacement: (content) => `~~${content}~~`,
  });
  converter.remove(["script", "style", "noscript"]);

  converter.addRule("resolvedImage", {
    filter: "img",
    replacement: (content, node) => {
      const src = node.getAttribute("src")?.trim();
      if (!src) {
        return content;
      }
      const alt = converter.escape(node.getAttribute("alt") ?? "");
      if (/^data:/i.test(src)) {
        // Inline payload: keep only the description.
        return alt ? `[image: ${alt}]` : "";
      }
      const title = node.getAttribute("title")?.replaceAll('"', '\\"');
      let resolved = src;
      try {
        resolved = new URL(src, sourceUrl).href;
      } catch {
        // Keep malformed URLs visible in the Markdown for diagnosis.
      }
      const escaped = resolved.replace(/[<>()]/g, "\\$&");
      const destination = escaped.includes(" ") ? `<${escaped}>` : escaped;
      return `![${alt}](${destination}${title ? ` "${title}"` : ""})`;
    },
  });
  return stripInlineImageData(converter.turndown(html));
}

/** What a page shows around its text: each opening pattern with the end it runs to. */
const PAGE_FURNITURE: readonly (readonly [open: RegExp, close: RegExp])[] = [
  [/<!--/g, /-->/g],
  [/<nav\b[^>]*>/gi, /<\/nav>/gi],
  [/<footer\b[^>]*>/gi, /<\/footer>/gi],
  [/<header\b[^>]*>/gi, /<\/header>/gi],
  [
    /<div\b[^>]*(?:class|id)=["'][^"']*(?:nav|menu|navigation|sidebar|header-menu|top-menu)[^"']*["'][^>]*>/gi,
    /<\/div>/gi,
  ],
  [
    /<div\b[^>]*(?:class|id)=["'][^"']*(?:footer|copyright|site-footer)[^"']*["'][^>]*>/gi,
    /<\/div>/gi,
  ],
  [/<aside\b[^>]*>/gi, /<\/aside>/gi],
];

/**
 * Removes every span from an opening match to the next end. Without an end no
 * later opening has one either, so the scan stops there: one regex for the
 * whole span read the rest of the page again for each unclosed element.
 */
function dropSpans(html: string, open: RegExp, close: RegExp): string {
  let kept = "";
  let position = 0;
  open.lastIndex = 0;
  for (let start = open.exec(html); start; start = open.exec(html)) {
    close.lastIndex = open.lastIndex;
    if (!close.test(html)) {
      break;
    }
    kept += html.slice(position, start.index);
    position = close.lastIndex;
    open.lastIndex = position;
  }
  return kept + html.slice(position);
}

/**
 * The converter reads a run of blanks again from each of its characters:
 * 100,000 spaces took 7 s. Only a <pre> shows such a run, shortened here.
 */
const LONG_BLANKS = /(?:\s|&nbsp;|&#160;|&#xa0;){200,}/gi;

function cleanHtml(html: string): string {
  let cleaned = html.replaceAll(LONG_BLANKS, (blanks) =>
    blanks.includes("\n") ? "\n\n" : " ".repeat(80),
  );
  for (const [open, close] of PAGE_FURNITURE) {
    cleaned = dropSpans(cleaned, open, close);
  }
  return cleaned;
}

function cleanMarkdown(markdown: string): string {
  return markdown
    .replaceAll(/\n{3,}/g, "\n\n")
    .split("\n")
    .map((line) => line.trim())
    .join("\n")
    .trim();
}

export function convertFetchedHtml(
  html: string,
  sourceUrl: string,
  reportStage: (stage: HtmlConversionStage) => void,
): string {
  reportStage("html-cleanup");
  const cleanedHtml = cleanHtml(html);
  reportStage("markdown-conversion");
  const markdown = htmlToMarkdown(cleanedHtml, sourceUrl);
  reportStage("markdown-cleanup");
  return cleanMarkdown(markdown);
}
