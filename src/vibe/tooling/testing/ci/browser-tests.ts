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
import { dirname, join } from "node:path";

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
export function nextFiles(
  files: string[],
  runs: BrowserRun[],
  since?: string,
): string[] {
  const last = new Map(runs.map((run) => [run.file, run.at]));
  return files
    .filter((file) => !since || (last.get(file) ?? "") < since)
    .toSorted(
      (a, b) =>
        (last.get(a) ?? "").localeCompare(last.get(b) ?? "") ||
        a.localeCompare(b),
    );
}

/** What a red file left behind: why its tests failed, and on which pages. */
export interface RedEvidence {
  causes: string[];
  pages: string[];
}

const ID = /\b[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\b/gi;
/** The harness passes every failure on, so its lines say nothing about the cause. */
const FRAME =
  /^\s+at .*?\/(src\/(?!vibe\/tooling\/testing\/e2e\/harness\.ts)[^\s()]+?:\d+):\d+\)?$/m;

/**
 * Why the tests of one file failed, one entry per different cause. Files that
 * wait for the same element, or fail on the same line of a shared helper, get
 * the same words.
 */
export function failureCauses(log: string): string[] {
  const causes = new Set<string>();
  let block = "";
  for (const line of log.split("\n")) {
    if (!line.startsWith("(fail)")) {
      block = line.startsWith("(pass)") ? "" : `${block}${line}\n`;
      continue;
    }
    const awaited = /^\s*- waiting for (.+)$/m.exec(block)?.[1];
    const message = /^\w*[eE]rror: (.+)$/m.exec(block)?.[1];
    const place = FRAME.exec(block)?.[1];
    const words = awaited
      ? `waits in vain for ${awaited}`
      : [message ?? line.replace(/ \[[\d.]+m?s\]$/, ""), place && `at ${place}`]
          .filter(Boolean)
          .join(" ");
    causes.add(words.replaceAll(ID, "<id>"));
    block = "";
  }
  return [...causes];
}

function readEvidence(logs: string, file: string): RedEvidence {
  // The folder name is set in run-app-replays.sh (evidence_of).
  const folder = join(
    logs,
    `red-${file.replace(/^src\//, "").replaceAll("/", "-")}`,
  );
  const log = join(folder, "suite.log");
  const pages = existsSync(folder)
    ? [...new Glob("artifacts/**/console.log").scanSync(folder)].flatMap(
        (path) => {
          const url = /^url: (\S+)/.exec(
            readFileSync(join(folder, path), "utf8"),
          )?.[1];
          return url && url !== "about:blank" && URL.canParse(url)
            ? [new URL(url).pathname.replaceAll(ID, "<id>")]
            : [];
        },
      )
    : [];
  return {
    causes: existsSync(log) ? failureCauses(readFileSync(log, "utf8")) : [],
    pages: [...new Set(pages)].toSorted(),
  };
}

/** What several red files share, the most files first. */
function shared(
  files: string[],
  keysOf: (file: string) => string[],
): [string, string[]][] {
  const groups = new Map<string, string[]>();
  for (const file of files) {
    for (const key of keysOf(file)) {
      groups.set(key, [...(groups.get(key) ?? []), file]);
    }
  }
  return [...groups]
    .filter(([, members]) => members.length > 1)
    .toSorted(([, a], [, b]) => b.length - a.length);
}

function withCount([key, members]: [string, string[]]): [string, string[]] {
  return [`${members.length} × ${key}`, members];
}

function groupSection(title: string, groups: [string, string[]][]): string[] {
  return groups.length === 0
    ? []
    : [
        "",
        `## ${title}: ${groups.length}`,
        ...groups.flatMap(([key, lines]) => [
          "",
          `**${key}**`,
          ...lines.map((line) => `- ${line}`),
        ]),
      ];
}

function section(title: string, lines: string[]): string[] {
  return lines.length > 0
    ? ["", `## ${title}: ${lines.length}`, ...lines.map((l) => `- ${l}`)]
    : [];
}

export function reportRuns(
  files: string[],
  runs: BrowserRun[],
  evidenceOf: (file: string) => RedEvidence,
  since?: string,
): string {
  const red: string[] = [];
  const turnedRed: string[] = [];
  const turnedGreen: string[] = [];
  const never: string[] = [];
  let green = 0;
  let seconds = 0;
  let thisWindow = 0;
  for (const file of files) {
    const [last, before] = runsOf(file, runs).toReversed();
    if (!last) {
      never.push(file);
      continue;
    }
    seconds += last.seconds;
    if (since && last.at >= since) {
      thisWindow += 1;
    }
    const line = `${file} (${last.commit.slice(0, 10)}, ${last.at})`;
    if (last.green) {
      green += 1;
      if (before && !before.green) {
        turnedGreen.push(line);
      }
    } else {
      red.push(file);
      if (before?.green) {
        turnedRed.push(line);
      }
    }
  }
  const evidence = new Map(red.map((file) => [file, evidenceOf(file)]));
  const causesOf = (file: string): string[] => {
    const causes = evidence.get(file)?.causes ?? [];
    return causes.length > 0 ? causes : ["no failed test in its log"];
  };
  const sharedCauses = shared(red, causesOf);
  const isShared = new Set(sharedCauses.map(([cause]) => cause));
  return [
    "# Browser tests that no release runs",
    "",
    `${files.length} files: ${green} green, ${red.length} red, ${never.length} never run.`,
    ...(since
      ? [`This nightly window ran ${thisWindow} of ${files.length} files.`]
      : []),
    ...(green + red.length > 0
      ? [
          `Latest run per attempted file: ${seconds}s total. Estimated full set at that rate: ${Math.round((seconds * files.length) / (green + red.length))}s, plus setup and pauses.`,
        ]
      : []),
    ...section("Red since their last run", turnedRed),
    ...section("Green again", turnedGreen),
    ...groupSection("Red for the same cause", sharedCauses.map(withCount)),
    ...groupSection(
      "Red for a cause of its own",
      red
        .map((file): [string, string[]] => [
          file,
          causesOf(file).filter((cause) => !isShared.has(cause)),
        ])
        .filter(([, causes]) => causes.length > 0),
    ),
    ...groupSection(
      "Pages with several red files",
      shared(red, (file) => evidence.get(file)?.pages ?? []).map(withCount),
    ),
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
  const windowStart = process.env["VIBE_BROWSER_WINDOW_START"];
  const since = windowStart
    ? new Date(Number(windowStart) * 1000).toISOString().replace(".000Z", "Z")
    : undefined;
  if (verb === "next") {
    process.stdout.write(nextFiles(files, runs, since).join("\n"));
  } else {
    process.stdout.write(
      reportRuns(
        files,
        runs,
        (file) => readEvidence(dirname(recordPath), file),
        since,
      ),
    );
  }
}
