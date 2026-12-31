import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { expect, test } from "bun:test";

import plugin from "./index";

test.each(["@/_pages/example/page", "@/seo/faq-structured-data"])(
  "the framework boundary rejects %s in every import syntax",
  (specifier) => {
    const messages: string[] = [];
    const rule = plugin.rules["vibe-internal-boundary"];
    const visiting = rule.create({
      filename: "src/vibe/example.ts",
      report: ({ message }) => messages.push(message),
    });
    const page = { type: "Literal", value: specifier };
    visiting.ImportDeclaration?.({ type: "ImportDeclaration", source: page });
    visiting.ExportNamedDeclaration?.({
      type: "ExportNamedDeclaration",
      source: page,
    });
    visiting.ExportAllDeclaration?.({
      type: "ExportAllDeclaration",
      source: page,
    });
    visiting.ImportExpression?.({ type: "ImportExpression", source: page });
    visiting.TSImportType?.({ type: "TSImportType", argument: page });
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
  },
);

test("the framework alias baseline is scoped to the importer, specifier and count", () => {
  const directory = mkdtempSync(join(tmpdir(), "vibe-boundary-"));
  const baselineFile = join(directory, "baseline.tsv");
  try {
    writeFileSync(baselineFile, "src/vibe/example.ts\t@/seo/metadata\n");
    checkAliasBaseline(baselineFile);
  } finally {
    rmSync(directory, { recursive: true });
  }
});

function checkAliasBaseline(baselineFile: string): void {
  const rule = plugin.rules["vibe-internal-boundary"];
  const options = [{ frameworkAliasBaselineFile: baselineFile }];
  const messages: string[] = [];
  const visit = (filename: string, value: string): void => {
    rule
      .create({
        filename,
        options,
        report: ({ message }) => messages.push(message),
      })
      .ImportDeclaration?.({
        type: "ImportDeclaration",
        source: { type: "Literal", value },
      });
  };
  const currentFile = rule.create({
    filename: "/workspace/src/vibe/example.ts",
    options,
    report: ({ message }) => messages.push(message),
  });
  const legacyImport = { type: "Literal", value: "@/seo/metadata" };
  currentFile.ImportDeclaration?.({
    type: "ImportDeclaration",
    source: legacyImport,
  });
  expect(messages).toEqual([]);
  currentFile.ImportExpression?.({
    type: "ImportExpression",
    source: legacyImport,
  });
  visit("src/vibe/other.ts", "@/seo/metadata");
  visit("src/vibe/example.ts", "@/seo/structured-data");
  expect(messages).toHaveLength(3);
}

test("framework and generated aliases stay valid alongside package imports", () => {
  const rule = plugin.rules["vibe-internal-boundary"];
  const messages: string[] = [];
  const visiting = rule.create({
    filename: "src/vibe/example.ts",
    report: ({ message }) => messages.push(message),
  });
  for (const value of [
    "@/vibe/core/utils",
    "@/generated/routes/handlers",
    "next-vibe/core/utils",
    "react",
    "./core/utils",
  ]) {
    visiting.ImportDeclaration?.({
      type: "ImportDeclaration",
      source: { type: "Literal", value },
    });
  }
  expect(messages).toEqual([]);
  for (const value of [
    "../credits/repository",
    "@/vibe/../credits/repository",
  ]) {
    visiting.ImportDeclaration?.({
      type: "ImportDeclaration",
      source: { type: "Literal", value },
    });
  }
  expect(messages).toHaveLength(2);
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
  const source = { type: "Literal", value: "@/_pages/(unbottled)/story/page" };
  const options = [{ deferredPageFolders: ["story"] }];
  const reports: string[] = [];
  for (const filename of [
    "src/vibe/example.ts",
    "src/vibe/platforms/web/middleware/public-document-ssr.test.ts",
    "src/_pages/models/page.ts",
    "src/_pages/models/page.test.ts",
    "src/generated/app-native/story/index.tsx",
  ]) {
    rule
      .create({
        filename,
        options,
        report: () => reports.push(filename),
      })
      .ImportDeclaration?.({ type: "ImportDeclaration", source });
  }
  expect(reports).toEqual(["src/vibe/example.ts"]);
  rule
    .create({
      filename: "src/credits/widget.tsx",
      options: [{ deferredPageFolders: ["i18n"] }],
      report: () => reports.push("root scope"),
    })
    .ImportDeclaration?.({
      type: "ImportDeclaration",
      source: { type: "Literal", value: "@/_pages/i18n" },
    });
  expect(reports).toEqual(["src/vibe/example.ts"]);
});

test("a site passes on shared pages, and only generated code imports a site", () => {
  const rule = plugin.rules["vibe-internal-boundary"];
  const refused = (
    filename: string,
    specifier: string,
    deferredPageFolders: string[] = [],
  ): boolean => {
    let reports = 0;
    rule
      .create({
        filename,
        options: [{ deferredPageFolders }],
        report: () => {
          reports += 1;
        },
      })
      .ExportAllDeclaration?.({
        type: "ExportAllDeclaration",
        source: { type: "Literal", value: specifier },
      });
    return reports > 0;
  };
  const cwd = process.cwd();
  const project = mkdtempSync(join(tmpdir(), "vibe-boundary-"));
  for (const id of ["one", "two"]) {
    mkdirSync(join(project, `src/_pages/(${id})`), { recursive: true });
    mkdirSync(join(project, "src/env/sites"), { recursive: true });
    writeFileSync(join(project, `src/env/sites/${id}.ts`), "");
  }
  process.chdir(project);
  const site = "src/_pages/(one)/pricing/page.tsx";
  expect(refused(site, "@/_pages/(shop)/pricing/page")).toBe(false);
  expect(refused(site, "@/_pages/(one)/texts")).toBe(false);
  expect(refused("src/generated/site/index.ts", "@/_pages/(one)/site")).toBe(
    false,
  );
  expect(refused(site, "@/_pages/(two)/texts")).toBe(true);
  expect(refused(site, "../../(two)/texts")).toBe(true);
  expect(refused("src/_pages/help/page.tsx", "@/_pages/(one)/texts")).toBe(
    true,
  );
  expect(refused("src/credits/widget.tsx", "@/_pages/(one)/texts")).toBe(true);
  expect(refused("src/vibe/example.ts", "@/_pages/(one)/texts")).toBe(true);
  const story = "@/_pages/(one)/story/texts";
  expect(refused("src/credits/widget.tsx", story)).toBe(true);
  expect(refused("src/credits/widget.tsx", story, ["story"])).toBe(false);
  expect(refused("src/vibe/example.ts", story, ["story"])).toBe(true);
  // A group no site is named after holds shared pages: the page folder in it counts.
  expect(
    refused(
      "src/_pages/(shop)/plans/page.tsx",
      "@/_pages/(shop)/plans/_shared/a",
    ),
  ).toBe(false);
  expect(
    refused(
      "src/_pages/(shop)/plans/page.tsx",
      "@/_pages/(shop)/cart/_shared/a",
    ),
  ).toBe(true);
  expect(refused(site, "@/_pages/(shop)/plans/page")).toBe(false);
  process.chdir(cwd);
  rmSync(project, { recursive: true, force: true });
});
