import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import ReactMarkdown from "react-markdown";
import remarkBreaks from "remark-breaks";
import remarkGfm from "remark-gfm";

import { splitFencedCode, splitMarkdownBlocks } from "./markdown-blocks";

const render = (text: string): string =>
  renderToStaticMarkup(
    <ReactMarkdown remarkPlugins={[remarkGfm, remarkBreaks]}>
      {text}
    </ReactMarkdown>,
  );
// react-markdown writes a line break between two blocks of one text.
const flat = (html: string): string => html.replaceAll(/>\s+</g, "><");

const DOCUMENT = `# Title

First paragraph with **bold**
and a second line.

- one

  text inside the item

  \`\`\`ts
  const a = 1;

  const b = 2;
  \`\`\`

- two

A paragraph after the list.

1. first

2. second

   Still the second item.

> quote
>
> more quote

| a | b |
| - | - |
| 1 | 2 |

\`\`\`md
# not a heading

Not a paragraph
~~~
still code
\`\`\`

Setext heading
---

Last *paragraph* with \`code\`.

    indented code

    Second line

***

**Bold** start.
`;

describe("markdown blocks", () => {
  it("renders the parts like the whole text, at every length of an answer", () => {
    for (let end = 1; end <= DOCUMENT.length; end++) {
      const text = DOCUMENT.slice(0, end);
      const parts = splitMarkdownBlocks(text);
      expect(parts.join("")).toBe(text);
      expect(flat(parts.map(render).join(""))).toBe(flat(render(text)));
    }
  });

  it("keeps every finished part as it was when text is added", () => {
    const paragraphs = Array.from(
      { length: 40 },
      (_unused, index) => `Paragraph ${index} says something.`,
    ).join("\n\n");
    const before = splitMarkdownBlocks(paragraphs);
    const after = splitMarkdownBlocks(`${paragraphs} And more.\n\nNext`);
    expect(before).toHaveLength(40);
    expect(after.slice(0, 39)).toEqual(before.slice(0, 39));
  });

  it("keeps a text whole when one part needs another", () => {
    for (const text of [
      "See [the page][1].\n\nMore text.\n\n[1]: https://example.com",
      "A note.[^1]\n\nMore text.\n\n[^1]: The note.",
      "<!-- open\n\nText\n\n-->",
      "<pre>\n\nText\n\n</pre>",
    ]) {
      expect(splitMarkdownBlocks(text)).toEqual([text]);
    }
  });
});

describe("fenced code for plain renderers", () => {
  it("separates code from text, with and without a language", () => {
    expect(
      splitFencedCode(
        "Copy:\n\n```\na, b, c\n```\n\n~~~c++\nx;\n\n```\n~~~\nend",
      ),
    ).toEqual([
      { text: "Copy:\n" },
      { text: "a, b, c", language: "" },
      { text: "x;\n\n```", language: "c++" },
      { text: "end" },
    ]);
  });

  it("keeps an open fence as code and inline backticks as text", () => {
    expect(splitFencedCode("```\na, b")).toEqual([
      { text: "a, b", language: "" },
    ]);
    expect(splitFencedCode("```a, b```")).toEqual([{ text: "```a, b```" }]);
  });

  it("does not take a line of inline code for an open fence", () => {
    const text = "```a```\n\n```\none\n\nTwo\n```\n";
    expect(flat(splitMarkdownBlocks(text).map(render).join(""))).toBe(
      flat(render(text)),
    );
  });
});
