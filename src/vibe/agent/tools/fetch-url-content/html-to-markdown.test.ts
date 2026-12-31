import { expect, it } from "bun:test";
import { z } from "zod";

import { runFetchWorker } from "./fetch-worker";
import { convertHtmlInWorker } from "./html-conversion";
import { htmlToMarkdown } from "./html-to-markdown";

it("resolves scraper page images against the final fetched URL", () => {
  const markup = [
    '<img src="/static/menu.svg" alt="Menu">',
    '<img src="../tile.png" alt="Tile" title="A map">',
    '<img src="//cdn.example.test/logo.png" alt="Logo">',
    '<img src="https://cdn.example.test/photo.png" alt="Photo">',
    '<img src="" alt="Empty">',
  ].join("\n");
  const markdown = htmlToMarkdown(
    markup,
    "https://example.test/redirected/page",
  );
  expect(markdown).toContain("![Menu](https://example.test/static/menu.svg)");
  expect(markdown).toContain('![Tile](https://example.test/tile.png "A map")');
  expect(markdown).toContain("![Logo](https://cdn.example.test/logo.png)");
  expect(markdown).toContain("![Photo](https://cdn.example.test/photo.png)");
  expect(markdown).not.toContain("Empty");
});

it("never passes inline image payloads into the tool result", () => {
  const markup = [
    '<img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUg==" alt="Chart">',
    '<img src="data:image/gif;base64,R0lGODlhAQABAAAAACw=">',
    '<a href="data:image/svg+xml,%3Csvg%3E%3C/svg%3E">icon</a>',
    '<img src="https://cdn.example.test/photo.png" alt="Photo">',
  ].join("\n");
  const markdown = htmlToMarkdown(markup, "https://example.test/page");
  expect(markdown).not.toContain("data:image/");
  expect(markdown).toContain("[image: Chart]");
  expect(markdown).toContain("![Photo](https://cdn.example.test/photo.png)");
});

it("converts fetched HTML off the request thread with the same cleanup", async () => {
  const sourceUrl = "https://example.test/redirected/page";
  const html = `<header>Site chrome</header><main><h1>Article</h1>
    <p>Body</p><img src="../tile.png" alt="Tile"></main>`;

  const [article, shortPage] = await Promise.all([
    convertHtmlInWorker(html, sourceUrl),
    convertHtmlInWorker("<p>Second page</p>", sourceUrl),
  ]);

  expect(article).toEqual({
    ok: true,
    data: "# Article\n\nBody\n\n![Tile](https://example.test/tile.png)",
  });
  expect(shortPage).toEqual({ ok: true, data: "Second page" });
});

it("converts an 8 MB page with many siblings within the fetch worker deadline", async () => {
  const paragraph = "Article content ".repeat(10).trim();
  const paragraphCount = 50_000;
  const html = `<main>${`<p>${paragraph}</p>`.repeat(paragraphCount)}</main>`;
  const expected = `${paragraph}\n\n`.repeat(paragraphCount).trimEnd();

  const result = await convertHtmlInWorker(html, "https://example.test/article");

  expect(result).toMatchObject({ ok: true });
  expect(result.ok && result.data === expected).toBe(true);
}, 15_000);

it("records when a fetch worker deadline expires before it starts", async () => {
  const deadline = new AbortController();
  const conversion = runFetchWorker(
    "html-conversion.worker.ts",
    ["<p>Article</p>", "https://example.test/"],
    z.object({ ok: z.literal(true), data: z.string() }),
    deadline.signal,
  );
  deadline.abort();

  expect(await conversion).toMatchObject({
    value: undefined,
    evidence: { outcome: "queue-deadline", workerMs: null },
  });
});

it("keeps the last reported conversion stage without treating progress as the result", async () => {
  const conversion = await runFetchWorker(
    "html-conversion.worker.ts",
    ["<p>Article</p>", "https://example.test/"],
    z.object({ ok: z.literal(true), data: z.string() }),
    AbortSignal.timeout(10_000),
  );
  expect(conversion).toMatchObject({
    value: { ok: true, data: "Article" },
    evidence: { outcome: "complete", conversionStage: "markdown-cleanup" },
  });
});

it("converts a large page whose menu blocks are never closed", async () => {
  // Reading to the end of the page once per block took longer than the
  // conversion budget and held the queue for every other page.
  const item = '<li><div class="menu"><a href="/a">Entry</a></li>\n';
  const result = await convertHtmlInWorker(
    `<h1>Archive</h1><nav>Site menu</nav><ul>${item.repeat(20_000)}</ul>`,
    "https://example.test/",
  );
  const markdown = result.ok ? result.data : result.conversionStatus;
  expect(markdown.slice(0, 26)).toBe("# Archive\n\n-   [Entry](/a)");
  expect(markdown.includes("Site menu")).toBe(false);
  expect(markdown.split("[Entry](/a)")).toHaveLength(20_001);
}, 20_000);

it("converts a page with very long runs of blanks", async () => {
  // 100,000 spaces alone took 7 s (prod G3leJCze, kXRk9d9E).
  const result = await convertHtmlInWorker(
    `<pre>one${" ".repeat(300_000)}two${"\n".repeat(300_000)}three</pre><p>four${"&nbsp;".repeat(300_000)}five</p>`,
    "https://example.test/",
  );
  const markdown = result.ok ? result.data : result.conversionStatus;
  expect(markdown.split(/\s+/)).toEqual(["one", "two", "three", "four", "five"]);
}, 10_000);
