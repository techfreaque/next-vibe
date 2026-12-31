import { describe, expect, it } from "bun:test";

import type { OxlintASTNode } from "../../../types";
import { formatterWithoutLocale, rendersOnServerAndClient } from "./index";

function call(formatter: string, ...args: OxlintASTNode[]): OxlintASTNode {
  const node = {
    type: "CallExpression",
    callee: {
      type: "MemberExpression",
      object: { type: "Identifier", name: "date" },
      property: { type: "Identifier", name: formatter },
    },
    arguments: args,
  };
  return node;
}

const identifier = (name: string): OxlintASTNode => {
  const node = { type: "Identifier", name };
  return node;
};

describe("no-implicit-locale", () => {
  it("finds a formatter without a locale", () => {
    expect(formatterWithoutLocale(call("toLocaleString"))).toBe(
      "toLocaleString",
    );
    expect(
      formatterWithoutLocale(
        call("toLocaleDateString", identifier("undefined")),
      ),
    ).toBe("toLocaleDateString");
  });

  it("accepts a given locale and other calls", () => {
    expect(
      formatterWithoutLocale(call("toLocaleString", identifier("intlLocale"))),
    ).toBeNull();
    expect(formatterWithoutLocale(call("toISOString"))).toBeNull();
  });

  it("covers what server and browser both render, not the terminal", () => {
    expect(rendersOnServerAndClient("src/a/widget.tsx")).toBe(true);
    expect(rendersOnServerAndClient("src/a/widget.cli.tsx")).toBe(false);
    expect(rendersOnServerAndClient("src/vibe/ui/native/a.tsx")).toBe(false);
  });
});
