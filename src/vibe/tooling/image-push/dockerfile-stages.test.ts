import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { expect, test } from "bun:test";

import { getProjectRoot } from "@/env/paths";

/** Every file of ours that a script reaches through relative imports. */
function filesOf(script: string, found = new Set<string>()): Set<string> {
  if (found.has(script)) {
    return found;
  }
  found.add(script);
  const code = readFileSync(join(getProjectRoot(), script), "utf8");
  for (const { path } of new Bun.Transpiler({ loader: "ts" }).scanImports(
    code,
  )) {
    const file = `${join(dirname(script), path)}.ts`;
    if (path.startsWith(".") && existsSync(join(getProjectRoot(), file))) {
      filesOf(file, found);
    }
  }
  return found;
}

// Such a stage fails only in the image build, after all tests of a release.
test("a build stage that copies single files has every file its script imports", () => {
  const stages = readFileSync(join(getProjectRoot(), "Dockerfile"), "utf8")
    .replaceAll(/^\s*#.*\n/gm, "")
    .replaceAll("\\\n", " ")
    .split(/^FROM /m)
    .filter((stage) => !/^COPY .*\. \.$/m.test(stage));
  const missing: Record<string, string[]> = {};
  for (const stage of stages) {
    const given = new Set(stage.match(/(?<![\w/.])(?:src|scripts)\/[^\s,]+\.ts/g));
    for (const [, script] of stage.matchAll(
      /^RUN .*\bbun (?:--\S+ )+(?:\/app\/)?(\S+\.ts)/gm,
    )) {
      if (script !== undefined) {
        missing[script] = [...filesOf(script)].filter(
          (file) => !given.has(file),
        );
      }
    }
  }
  expect(missing).toEqual({
    "scripts/pack-next-client-manifests.ts": [],
    "src/vibe/agent/tools/run-code/sandbox/bake-packages.ts": [],
  });
});
