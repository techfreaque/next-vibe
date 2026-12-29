// Testing infrastructure - messages are for the developer who reads the report

/**
 * The browser tests no release runs, and what became of them.
 *
 *   bun browser-tests.ts next <record>     prints them, the longest unproven first
 *   bun browser-tests.ts report <record>   prints the report
 *
 * run-app-replays.sh runs them and adds one line per file to the record:
 * time, file, result, seconds, commit. Beside it lies what explains each red file.
 */

import { existsSync, readFileSync } from "node:fs";

import { Glob } from "bun";

export interface BrowserRun {
  at: string;
  file: string;
  green: boolean;
  seconds: number;
  commit: string;
}

export function parseRuns(record: string): BrowserRun[] {
  return record.split("\n").flatMap((line) => {
    const [at, file, result, seconds, commit] = line.split("\t");
    return at && file && commit
      ? [
          {
            at,
            file,
            green: result === "green",
            seconds: Number(seconds),
            commit,
          },
        ]
      : [];
  });
}

function runsOf(file: string, runs: BrowserRun[]): BrowserRun[] {
  return runs.filter((run) => run.file === file);
}

/** A run that had to stop goes on with the files it did not reach. */
export function nextFiles(files: string[], runs: BrowserRun[]): string[] {
  const last = new Map(runs.map((run) => [run.file, run.at]));
  return files.toSorted(
    (a, b) =>
      (last.get(a) ?? "").localeCompare(last.get(b) ?? "") ||
      a.localeCompare(b),
  );
}

function section(title: string, lines: string[]): string[] {
  return lines.length > 0
    ? ["", `## ${title}: ${lines.length}`, ...lines.map((l) => `- ${l}`)]
    : [];
}

export function reportRuns(files: string[], runs: BrowserRun[]): string {
  const red: string[] = [];
  const turnedRed: string[] = [];
  const turnedGreen: string[] = [];
  const never: string[] = [];
  let green = 0;
  for (const file of files) {
    const [last, before] = runsOf(file, runs).toReversed();
    if (!last) {
      never.push(file);
      continue;
    }
    const line = `${file} (${last.commit.slice(0, 10)}, ${last.at})`;
    if (last.green) {
      green += 1;
      if (before && !before.green) {
        turnedGreen.push(line);
      }
    } else if (before?.green) {
      turnedRed.push(line);
    } else {
      red.push(line);
    }
  }
  return [
    "# Browser tests that no release runs",
    "",
    `${files.length} files: ${green} green, ${red.length + turnedRed.length} red, ${never.length} never run.`,
    ...section("Red since their last run", turnedRed),
    ...section("Green again", turnedGreen),
    ...section("Red", red),
    ...section("Never run", never),
    "",
  ].join("\n");
}

if (import.meta.main) {
  const [verb, recordPath = "", ...released] = process.argv.slice(2);
  const files = [...new Glob("src/**/*.e2e.test.ts").scanSync(".")]
    .map((path) => path.replaceAll("\\", "/"))
    .filter((path) => !released.includes(path));
  const runs = parseRuns(
    existsSync(recordPath) ? readFileSync(recordPath, "utf8") : "",
  );
  process.stdout.write(
    verb === "next"
      ? `${nextFiles(files, runs).join("\n")}\n`
      : reportRuns(files, runs),
  );
}
