import { afterEach, beforeEach, expect, test } from "bun:test";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { findOpenImports } from "./open-imports";

let root: string;
const write = (file: string, text: string): void =>
  writeFileSync(join(root, file), text);
const messages = (...paths: string[]): string[] =>
  findOpenImports(root, paths).map(
    (issue) =>
      `${issue.file}:${issue.line} ${issue.message.split(" export ")[1]?.split(". ")[0]}`,
  );

beforeEach(() => {
  root = realpathSync(mkdtempSync(join(tmpdir(), "open-imports-")));
  mkdirSync(join(root, "src"));
  write("tsconfig.json", '{"compilerOptions":{"paths":{"@/*":["./src/*"]}}}');
  write("src/price.ts", "export const price = 1;\nexport type Unit = string;\n");
  write("src/form.ts", 'import { price } from "@/price";\nexport const form = price;\n');
  const git = (...args: string[]): void => {
    execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", ...args], { cwd: root });
  };
  git("init", "-q");
  git("add", ".");
  git("commit", "-qm", "first", "--no-verify");
});

afterEach(() => rmSync(root, { recursive: true, force: true }));

test("names an import that only the open changes of another file export", () => {
  write("src/price.ts", "export const price = 1;\nexport type Unit = string;\nexport function label(): void {}\nexport interface Tax {}\n");
  write("src/new.ts", "const a = 1;\nexport { a as fresh };\n");
  write(
    "src/form.ts",
    '\nimport { label as l, price, type Tax, type Unit } from "@/price";\nimport { fresh } from "./new";\nexport { l, price, fresh };\n',
  );
  expect(messages("src/form.ts")).toEqual(["src/form.ts:2 label, Tax", "src/form.ts:3 fresh"]);
  // Checked together means committed together.
  expect(messages("src")).toEqual([]);
});

test("stays quiet when the committed file already exports the name", () => {
  write("src/price.ts", "export const price = 2;\nexport type Unit = string;\n");
  expect(messages("src/form.ts")).toEqual([]);
});

test("stays quiet outside a git repository", () => {
  rmSync(join(root, ".git"), { recursive: true });
  expect(messages("src/form.ts")).toEqual([]);
});
