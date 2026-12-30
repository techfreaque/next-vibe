import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Markdown as CliMarkdown } from "../../cli/components/markdown";
import { LoggerProvider } from "../hooks/logger-provider";
import { Markdown } from "./markdown";

const LIST = "bolt M4, nut M4, washer M4";
const COPY = 'title="Copy code"';

const render = (content: string): string =>
  renderToStaticMarkup(
    <LoggerProvider locale="en-US">
      <Markdown content={content} />
    </LoggerProvider>,
  );
const label = (html: string): string | undefined =>
  /tracking-wider">([^<]*)</.exec(html)?.[1];

describe("code in an answer", () => {
  it.each([
    ["one line without a language", `\`\`\`\n${LIST}\n\`\`\``, "text"],
    ["still streaming", `\`\`\`\n${LIST}`, "text"],
    ["indented", `Copy:\n\n    ${LIST}`, "text"],
    ["inside a list", `- Copy:\n\n  \`\`\`\n  ${LIST}\n  \`\`\``, "text"],
    ["an unknown language", `\`\`\`parts\n${LIST}\n\`\`\``, "parts"],
    ["c++", `\`\`\`c++\n${LIST}\n\`\`\``, "c++"],
    ["objective-c", `\`\`\`objective-c\n${LIST}\n\`\`\``, "objective-c"],
  ])("shows a block as a box with its copy button: %s", (_name, text, name) => {
    const html = render(text);
    expect(html.split(COPY)).toHaveLength(2);
    expect(label(html)).toBe(name);
  });

  it("keeps single backticks inline, however long", () => {
    const html = render(`Copy \`${`${LIST}, `.repeat(20)}\nend\` now.`);
    expect(html).not.toContain(COPY);
    expect(html).toContain("<code");
  });

  it("shows no box for a fence without content", () => {
    expect(render("```\n")).not.toContain(COPY);
  });

  it("keeps the code of a block in the terminal", () => {
    const element = CliMarkdown({
      content: "Run **this**:\n\n```\nmy_var = `x` # *a*\n```\n\nDone.",
    });
    expect(element.props.children).toBe(
      "Run this:\n\nmy_var = `x` # *a*\n\nDone.",
    );
  });
});
