import { expect, test } from "bun:test";

import plugin from "./index";

test("the framework boundary rejects page aliases from every import syntax", () => {
  const messages: string[] = [];
  const rule = plugin.rules["vibe-internal-boundary"];
  const visiting = rule.create({
    filename: "src/vibe/example.ts",
    report: ({ message }) => messages.push(message),
  });
  const page = { type: "Literal", value: "@/_pages/example/page" };
  visiting.ImportDeclaration?.({ type: "ImportDeclaration", source: page });
  visiting.ExportNamedDeclaration?.({
    type: "ExportNamedDeclaration",
    source: page,
  });
  visiting.ExportAllDeclaration?.({ type: "ExportAllDeclaration", source: page });
  visiting.ImportExpression?.({ type: "ImportExpression", source: page });
  visiting.TSImportType?.({ type: "TSImportType", source: page });
  visiting.TSExternalModuleReference?.({
    type: "TSExternalModuleReference",
    expression: page,
  });
  visiting.CallExpression?.({
    type: "CallExpression",
    callee: { type: "Identifier", name: "require" },
    arguments: [page],
  });
  expect(messages).toHaveLength(7);

  visiting.ImportDeclaration?.({
    type: "ImportDeclaration",
    source: { type: "Literal", value: "@/seo/faq-structured-data" },
  });
  expect(messages).toHaveLength(7);
});

test("the same boundary rejects application imports into another route folder", () => {
  const rule = plugin.rules["vibe-internal-boundary"];
  const messages: string[] = [];
  const report = ({ message }: { message: string }): void => {
    messages.push(message);
  };
  const page = { type: "Literal", value: "@/_pages/models/model-card" };
  const withinModels = rule.create({
    filename: "src/_pages/models/[modelId]/page.tsx",
    report,
  });
  const withinSkills = rule.create({
    filename: "src/_pages/skills/page.tsx",
    report,
  });
  const referral = rule.create({ filename: "src/referral/widget.tsx", report });
  withinModels.ImportDeclaration?.({ type: "ImportDeclaration", source: page });
  withinSkills.ImportDeclaration?.({ type: "ImportDeclaration", source: page });
  referral.ImportExpression?.({
    type: "ImportExpression",
    source: { type: "Literal", value: "../_pages/models/model-card" },
  });
  referral.ExportAllDeclaration?.({
    type: "ExportAllDeclaration",
    source: { type: "Literal", value: "@root-layout/layout" },
  });
  expect(messages).toHaveLength(3);
});

test("route-area deferrals never exempt framework imports", () => {
  const rule = plugin.rules["vibe-internal-boundary"];
  const source = { type: "Literal", value: "@/_pages/story/page" };
  const options = [{ deferredPageFolders: ["story"] }];
  const reports: string[] = [];
  for (const filename of [
    "src/vibe/example.ts",
    "src/vibe/platforms/web/middleware/public-document-ssr.test.ts",
    "src/_pages/models/page.ts",
    "src/_pages/models/page.test.ts",
    "src/generated/app-native/story/index.tsx",
  ]) {
    rule.create({
      filename,
      options,
      report: () => reports.push(filename),
    }).ImportDeclaration?.({ type: "ImportDeclaration", source });
  }
  expect(reports).toEqual(["src/vibe/example.ts"]);
  rule.create({
    filename: "src/credits/widget.tsx",
    options: [{ deferredPageFolders: ["i18n"] }],
    report: () => reports.push("root scope"),
  }).ImportDeclaration?.({
    type: "ImportDeclaration",
    source: { type: "Literal", value: "@/_pages/i18n" },
  });
  expect(reports).toEqual(["src/vibe/example.ts"]);
});
