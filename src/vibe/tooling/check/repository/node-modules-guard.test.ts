import { afterEach, expect, it } from "bun:test";
import {
  mkdirSync,
  mkdtempSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import {
  findForeignNodeModulesLinks,
  nodeModulesLinkRefusal,
} from "./node-modules-guard";

const dirs: string[] = [];
function project(): string {
  const root = mkdtempSync(join(tmpdir(), "nm-guard-"));
  dirs.push(root);
  mkdirSync(join(root, "node_modules", "real"), { recursive: true });
  mkdirSync(join(root, ".tmp", "fake-pkg"), { recursive: true });
  mkdirSync(join(root, "packages", "ws"), { recursive: true });
  writeFileSync(join(root, "node_modules", "real", "index.js"), "");
  return root;
}
afterEach(() => {
  for (const dir of dirs.splice(0)) {
    rmSync(dir, { recursive: true, force: true });
  }
});

it("accepts a clean node_modules and links inside node_modules or to workspaces", () => {
  const root = project();
  symlinkSync("real", join(root, "node_modules", "alias"));
  symlinkSync(join(root, "packages", "ws"), join(root, "node_modules", "ws"));
  expect(findForeignNodeModulesLinks(root)).toEqual([]);
  expect(nodeModulesLinkRefusal(root)).toBeUndefined();
});

it("rejects links into .tmp, outside the repo and scoped ones", () => {
  const root = project();
  const outside = mkdtempSync(join(tmpdir(), "nm-outside-"));
  dirs.push(outside);
  symlinkSync(join(root, ".tmp", "fake-pkg"), join(root, "node_modules", "pkg"));
  symlinkSync(outside, join(root, "node_modules", "other"));
  mkdirSync(join(root, "node_modules", "@scope"));
  symlinkSync(outside, join(root, "node_modules", "@scope", "x"));
  const found = findForeignNodeModulesLinks(root);
  expect(found.length).toBe(3);
  expect(nodeModulesLinkRefusal(root)).toContain("bun install");
});

it("returns nothing when node_modules is missing", () => {
  const root = mkdtempSync(join(tmpdir(), "nm-none-"));
  dirs.push(root);
  expect(findForeignNodeModulesLinks(root)).toEqual([]);
});
