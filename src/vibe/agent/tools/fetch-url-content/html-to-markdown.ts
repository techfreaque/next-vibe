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

function cleanHtml(html: string): string {
  let cleaned = html;
  cleaned = cleaned.replaceAll(/<!--[\s\S]*?-->/g, "");
  cleaned = cleaned.replaceAll(/<nav\b[^>]*>[\s\S]*?<\/nav>/gi, "");
  cleaned = cleaned.replaceAll(/<footer\b[^>]*>[\s\S]*?<\/footer>/gi, "");
  cleaned = cleaned.replaceAll(/<header\b[^>]*>[\s\S]*?<\/header>/gi, "");
  cleaned = cleaned.replaceAll(
    /<div\b[^>]*(?:class|id)=["'][^"']*(?:nav|menu|navigation|sidebar|header-menu|top-menu)[^"']*["'][^>]*>[\s\S]*?<\/div>/gi,
    "",
  );
  cleaned = cleaned.replaceAll(
    /<div\b[^>]*(?:class|id)=["'][^"']*(?:footer|copyright|site-footer)[^"']*["'][^>]*>[\s\S]*?<\/div>/gi,
    "",
  );
  cleaned = cleaned.replaceAll(/<aside\b[^>]*>[\s\S]*?<\/aside>/gi, "");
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
