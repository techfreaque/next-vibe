import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterAll, beforeAll, describe, expect, it } from "bun:test";

import {
  parseRunningSite,
  parseSideSites,
  siteNeedsImage,
  sitePaths,
} from "./side-sites";

describe("websites beside the home site", () => {
  let repoRoot = "";
  const commits: string[] = [];
  const git = (...args: string[]): string =>
    spawnSync(
      "git",
      ["-c", "user.name=t", "-c", "user.email=t@example.com", ...args],
      { cwd: repoRoot, encoding: "utf8" },
    ).stdout.trim();
  const commit = (file: string): void => {
    mkdirSync(join(repoRoot, file, ".."), { recursive: true });
    writeFileSync(join(repoRoot, file), String(commits.length));
    git("add", "-A");
    git("commit", "-qm", file, "--no-verify");
    commits.push(git("rev-parse", "HEAD"));
  };

  beforeAll(() => {
    repoRoot = mkdtempSync(join(tmpdir(), "side-sites-"));
    git("init", "-q");
    commit("src/env/sites/shop.ts");
    commit("src/chat/a.ts");
    commit("src/_pages/(shop)/page.tsx");
    commit("drizzle/1.sql");
  });
  afterAll(() => {
    rmSync(repoRoot, { recursive: true, force: true });
  });

  const now = Date.parse("2027-01-08T00:00:00Z");
  const needs = (from: number, to: number, builtAt = "2027-01-07T00:00:00Z") =>
    siteNeedsImage({
      running: { revision: commits[from] ?? "", builtAt },
      revision: commits[to] ?? "",
      paths: sitePaths("shop", ["(shop)", "(account)"]),
      repoRoot,
      now,
    });

  it("builds only for an own change, a migration or after seven days", () => {
    expect(needs(0, 1)).toBe(false);
    expect(needs(1, 2)).toBe(true);
    expect(needs(2, 3)).toBe(true);
    expect(needs(0, 1, "2027-01-01T00:00:00Z")).toBe(true);
  });

  it("builds when nothing runs or the running commit is unknown", () => {
    const params = {
      revision: commits[1] ?? "",
      paths: ["src"],
      repoRoot,
      now,
    };
    expect(siteNeedsImage({ ...params, running: null })).toBe(true);
    expect(
      siteNeedsImage({
        ...params,
        running: { revision: "f".repeat(40), builtAt: "2027-01-07T00:00:00Z" },
      }),
    ).toBe(true);
  });

  it("reads the setting and the container labels", () => {
    expect([...parseSideSites("shop=/opt/shop, docs=/opt/docs,bad")]).toEqual([
      ["shop", "/opt/shop"],
      ["docs", "/opt/docs"],
    ]);
    expect(parseSideSites(undefined).size).toBe(0);
    expect(parseRunningSite(`${"a".repeat(40)}|2027-01-07T00:00:00Z\n`)).toEqual(
      { revision: "a".repeat(40), builtAt: "2027-01-07T00:00:00Z" },
    );
    expect(parseRunningSite("")).toBeNull();
  });
});
