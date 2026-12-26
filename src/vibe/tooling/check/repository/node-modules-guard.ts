import "server-only";

import { lstatSync, readdirSync, realpathSync } from "node:fs";
import { join, relative, sep } from "node:path";

const IGNORED = new Set([".bin", ".bun", ".cache"]);

function inside(root: string, target: string): boolean {
  const rel = relative(root, target);
  return rel === "" || (!rel.startsWith("..") && !rel.startsWith(sep));
}

/**
 * Finds node_modules entries that are symlinks pointing somewhere a clean copy
 * (`cp -al node_modules`) cannot reproduce: outside node_modules and outside the
 * repo, or into the disposable `.tmp/`. Workspace links that bun creates point
 * at workspace folders inside the repo, so those stay allowed.
 */
export function findForeignNodeModulesLinks(projectRoot: string): string[] {
  const modules = join(projectRoot, "node_modules");
  let top: string[];
  try {
    top = readdirSync(modules);
  } catch {
    return [];
  }
  const repo = realpathSync(projectRoot);
  const tmp = join(repo, ".tmp");
  const real = realpathSync(modules);
  const found: string[] = [];

  const inspect = (path: string): void => {
    let target: string;
    try {
      if (!lstatSync(path).isSymbolicLink()) {
        return;
      }
      target = realpathSync(path);
    } catch {
      found.push(`${relative(projectRoot, path)} (broken link)`);
      return;
    }
    const ok =
      inside(real, target) || (inside(repo, target) && !inside(tmp, target));
    if (!ok) {
      found.push(`${relative(projectRoot, path)} -> ${target}`);
    }
  };

  for (const name of top) {
    if (IGNORED.has(name)) {
      continue;
    }
    const path = join(modules, name);
    if (name.startsWith("@")) {
      try {
        if (!lstatSync(path).isSymbolicLink()) {
          for (const child of readdirSync(path)) {
            inspect(join(path, child));
          }
          continue;
        }
      } catch {
        continue;
      }
    }
    inspect(path);
  }
  return found;
}

/** Returns the refusal message, or `undefined` when node_modules is clean. */
export function nodeModulesLinkRefusal(
  projectRoot: string,
): string | undefined {
  const found = findForeignNodeModulesLinks(projectRoot);
  if (found.length === 0) {
    return undefined;
  }
  return [
    "Refused: node_modules holds symlinks that point outside node_modules and the repo (or into .tmp/):",
    ...found.map((entry) => `  ${entry}`),
    "A clean copy of node_modules (cp -al) cannot resolve them and the gate fails with TS2307.",
    "Remove each link and run `bun install` so the package is installed for real.",
  ].join("\n");
}
