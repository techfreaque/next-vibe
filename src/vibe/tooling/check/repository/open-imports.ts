import "server-only";

import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";

const SOURCE = /\.tsx?$/;
const NAMED =
  /^[ \t]*(?:import|export)\s+(?:type\s+)?(?:\w+\s*,\s*)?\{([^}]*)\}\s*from\s*["']([^"']+)["']/gm;
const DECLARED =
  /^export\s+(?:declare\s+)?(?:abstract\s+)?(?:async\s+)?(?:const|let|var|function\*?|class|interface|type|enum|namespace)\s+([\w$]+)/gm;
const LISTED = /^export\s+(?:type\s+)?\{([^}]*)\}/gm;

interface OpenImport {
  file: string;
  line: number;
  severity: "warning";
  rule: string;
  message: string;
}

/** The entries of `{ a, type b, c as d }`, each by its first or last name. */
function listed(list: string, side: "first" | "last"): string[] {
  return list
    .replaceAll(/\/\/.*$|\/\*[\s\S]*?\*\//gm, "")
    .split(",")
    .map((entry) =>
      entry
        .trim()
        .replace(/^type\s+/, "")
        .split(/\s+as\s+/),
    )
    .flatMap((names) => (side === "first" ? names[0] : names.at(-1)) || []);
}

function exportedNames(source: string): Set<string> {
  return new Set([
    ...[...source.matchAll(DECLARED)].map(([, name = ""]) => name),
    ...[...source.matchAll(LISTED)].flatMap(([, list = ""]) =>
      listed(list, "last"),
    ),
  ]);
}

/**
 * Names a checked file imports that only the open changes of another file
 * export. The checkers read the working tree and pass, but a commit of the
 * checked files alone would not compile.
 */
export function findOpenImports(
  projectRoot: string,
  paths: readonly string[],
): OpenImport[] {
  const git = (...args: string[]): string =>
    execFileSync("git", args, {
      cwd: projectRoot,
      encoding: "utf8",
      maxBuffer: 256 * 1024 * 1024,
      stdio: ["ignore", "pipe", "ignore"],
    });
  const files = (...args: string[]): string[] =>
    git(...args)
      .split("\0")
      .filter((file) => SOURCE.test(file));
  try {
    const checked = new Set(
      files("ls-files", "-zco", "--exclude-standard", "--", ...paths),
    );
    const fresh = new Set(files("ls-files", "-zo", "--exclude-standard"));
    const open = new Set([
      ...fresh,
      ...files(
        "diff",
        "-z",
        "--name-only",
        "--no-renames",
        "--diff-filter=d",
        "--relative",
        "HEAD",
        "--",
        "*.ts",
        "*.tsx",
      ),
    ]);
    return [...checked].flatMap((file) => {
      const source = readFileSync(join(projectRoot, file), "utf8");
      return [...source.matchAll(NAMED)].flatMap((match) => {
        const [, list = "", specifier = ""] = match;
        let target: string;
        try {
          const from = dirname(join(projectRoot, file));
          target = relative(projectRoot, Bun.resolveSync(specifier, from));
        } catch {
          return [];
        }
        if (!open.has(target) || checked.has(target)) {
          return [];
        }
        const now = exportedNames(
          readFileSync(join(projectRoot, target), "utf8"),
        );
        const committed = fresh.has(target)
          ? new Set<string>()
          : exportedNames(git("show", `HEAD:./${target}`));
        const missing = listed(list, "first").filter(
          (name) => now.has(name) && !committed.has(name),
        );
        return missing.length === 0
          ? []
          : [
              {
                file,
                line: source.slice(0, match.index).split("\n").length,
                severity: "warning" as const,
                rule: "check/open-import",
                message: `Only the uncommitted changes of ${target} export ${missing.join(", ")}. A commit without that file does not compile.`,
              },
            ];
      });
    });
  } catch {
    // No git repository or no commit yet: there is nothing to compare with.
    return [];
  }
}
