import { expect, test } from "bun:test";

import type { OxlintASTNode } from "../../../types";
import plugin from "./index";

function reportsFor(
  filename: string,
  name: string,
  init: OxlintASTNode,
  kind = "const",
): number {
  let reports = 0;
  const rule = plugin.rules["route-pattern"];
  rule
    .create({
      filename,
      report: () => {
        reports += 1;
      },
    })
    .ExportNamedDeclaration?.({
      type: "ExportNamedDeclaration",
      declaration: {
        type: "VariableDeclaration",
        kind,
        declarations: [
          {
            type: "VariableDeclarator",
            id: { type: "Identifier", name },
            init,
          },
        ],
      },
    });
  return reports;
}

const shim = "/repo/src/app/sitemap.xml/route.ts";
const text = { type: "Literal", value: "force-dynamic" };
const call = {
  type: "CallExpression",
  callee: { type: "Identifier", name: "readSetting" },
};
const handler = { type: "ArrowFunctionExpression" };

test("a Next route file may set Next's fixed route settings", () => {
  expect(reportsFor(shim, "dynamic", text)).toBe(0);
  expect(reportsFor(shim, "maxDuration", { type: "Literal" })).toBe(0);
});

test("a wrong handler is still refused in a Next route file", () => {
  expect(reportsFor(shim, "GET", handler)).toBe(1);
  expect(reportsFor(shim, "GET", text)).toBe(1);
  expect(reportsFor(shim, "dynamic", handler)).toBe(1);
  expect(reportsFor(shim, "dynamic", call)).toBe(1);
  expect(reportsFor(shim, "dynamic", text, "let")).toBe(1);
});

test("the settings stay refused in our own route files", () => {
  expect(reportsFor("/repo/src/seo/sitemap/route.ts", "dynamic", text)).toBe(1);
});
