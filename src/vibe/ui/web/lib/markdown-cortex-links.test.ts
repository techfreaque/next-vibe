import { describe, expect, it } from "bun:test";
import type { Root } from "hast";

import { rehypeCortexLinks } from "./markdown-cortex-links";

const origin = "http://localhost:3000";
const file = `${origin}/api/en-GLOBAL/vibe/agent/cortex/read?download=true&path=%2Fdocuments%2Fplan.html`;

function inlineCode(value: string): Root {
  return {
    type: "root",
    children: [
      {
        type: "element",
        tagName: "code",
        properties: {},
        children: [{ type: "text", value }],
      },
    ],
  };
}

describe("rehypeCortexLinks with the files of a chat", () => {
  it("links the bare name of a file the chat made", () => {
    const tree = inlineCode("plan.html");
    rehypeCortexLinks(
      "en-GLOBAL",
      origin,
      false,
      new Map([["plan.html", file]]),
    )(tree);
    expect(JSON.stringify(tree)).toContain(
      '"dataCortexPath":"/documents/plan.html"',
    );
  });

  it("leaves the name of another chat's file as text", () => {
    const tree = inlineCode("other.html");
    rehypeCortexLinks(
      "en-GLOBAL",
      origin,
      false,
      new Map([["plan.html", file]]),
    )(tree);
    expect(tree).toEqual(inlineCode("other.html"));
  });
});
