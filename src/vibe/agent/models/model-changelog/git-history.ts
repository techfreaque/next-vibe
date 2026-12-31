/**
 * Model Changelog - git walk. Reads every committed version of the model
 * registry files and the price factor files since TRACKING_START_COMMIT and
 * turns them into dated events via the pure extractor. Used by the `model-changelog` generator only: the
 * runtime reads the committed history.generated.ts, so production images
 * (built from `git archive`, no .git) never need git.
 */

import "server-only";

import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";

import {
  buildSnapshot,
  diffSnapshots,
  finalizeEvents,
  type ModelSnapshot,
  parsePriceFactors,
  type PriceFactors,
  type RegistryFileText,
} from "./extract";
import type { ModelChangelogEvent, ModelChangelogModelType } from "./types";

/**
 * Commit the history starts from (exclusive): "flatten folder structure",
 * 2026-07-13, the first commit with today's registry paths. Models already in
 * the registry then have no "added" entry.
 */
export const TRACKING_START_COMMIT = "5ea48c1386";

/** Registry files (repo-relative) and the model type each one holds. */
export const MODEL_REGISTRY_FILES: ReadonlyArray<
  readonly [string, ModelChangelogModelType]
> = [
  ["src/vibe/agent/ai-stream/models-definitions.ts", "text"],
  ["src/vibe/agent/ai-stream/models.ts", "text"],
  // Older commits hold the media models one folder higher.
  ...["src/vibe/agent", "src/vibe/agent/media"].flatMap(
    (folder): Array<[string, ModelChangelogModelType]> => [
      [`${folder}/image-generation/models.ts`, "image"],
      [`${folder}/video-generation/models.ts`, "video"],
      [`${folder}/music-generation/models.ts`, "audio"],
      [`${folder}/text-to-speech/models.ts`, "tts"],
      [`${folder}/speech-to-text/models.ts`, "stt"],
    ],
  ),
];

/**
 * Files that hold the factors billing multiplies a listed price by (markup,
 * provider funding and settlement factors, failed-job factors). A commit that
 * edits only one of these still reprices models, so the walk visits it.
 */
export const PRICE_FACTOR_FILES = {
  constants: "src/products/constants.ts",
  models: "src/vibe/agent/models/models.ts",
  openUncensored:
    "src/vibe/agent/ai-stream/providers/openuncensored/openuncensored-pricing.ts",
  /** The same file in commits before the supplier folders. */
  openUncensoredBeforeMove:
    "src/vibe/agent/ai-stream/providers/openuncensored-pricing.ts",
  video: "src/vibe/agent/media/video-generation/models.ts",
  /** The same file in commits before the media folder. */
  videoBeforeMove: "src/vibe/agent/video-generation/models.ts",
} as const;

interface GitResult {
  ok: boolean;
  stdout: string;
}

function git(root: string, args: readonly string[]): GitResult {
  const result = spawnSync("git", [...args], {
    cwd: root,
    encoding: "utf8",
    maxBuffer: 256 * 1024 * 1024,
  });
  return {
    ok: result.status === 0,
    stdout: typeof result.stdout === "string" ? result.stdout : "",
  };
}

/** File texts by `<commit>:<path>`. Files a commit does not have are missing. */
type CommittedFiles = ReadonlyMap<string, string>;

/** One git process for all files: one per file and commit took minutes. */
function readCommittedFiles(
  root: string,
  commits: readonly string[],
): CommittedFiles | undefined {
  const names = commits.flatMap((commit) =>
    changelogSourceFiles().map((path) => `${commit}:${path}`),
  );
  const { status, stdout } = spawnSync("git", ["cat-file", "--batch"], {
    cwd: root,
    input: `${names.join("\n")}\n`,
    maxBuffer: 2 * 1024 * 1024 * 1024,
  });
  if (status !== 0) {
    return undefined;
  }
  const files = new Map<string, string>();
  let offset = 0;
  for (const name of names) {
    // `<id> blob <size>`, the content and a line break, or `<name> missing`.
    const headerEnd = stdout.indexOf("\n", offset);
    const [, type, size] = stdout
      .toString("utf8", offset, headerEnd)
      .split(" ");
    offset = headerEnd + 1;
    if (type === "blob") {
      const end = offset + Number(size);
      files.set(name, stdout.toString("utf8", offset, end));
      offset = end + 1;
    }
  }
  return files;
}

function readFilesAt(
  committed: CommittedFiles,
  commit: string,
): RegistryFileText[] {
  return MODEL_REGISTRY_FILES.flatMap(([path, type]) => {
    const text = committed.get(`${commit}:${path}`);
    return text === undefined ? [] : [{ type, text }];
  });
}

function readFactorsAt(
  committed: CommittedFiles,
  commit: string,
): PriceFactors {
  const read = (path: string): string =>
    committed.get(`${commit}:${path}`) ?? "";
  return parsePriceFactors({
    constants: read(PRICE_FACTOR_FILES.constants),
    models: read(PRICE_FACTOR_FILES.models),
    openUncensored:
      read(PRICE_FACTOR_FILES.openUncensored) ||
      read(PRICE_FACTOR_FILES.openUncensoredBeforeMove),
    video:
      read(PRICE_FACTOR_FILES.video) ||
      read(PRICE_FACTOR_FILES.videoBeforeMove),
  });
}

/** Every file whose history the changelog reads (registry + price factors). */
export function changelogSourceFiles(): string[] {
  return [
    ...new Set([
      ...MODEL_REGISTRY_FILES.map(([path]) => path),
      ...Object.values(PRICE_FACTOR_FILES),
    ]),
  ];
}

/** Git metadata files whose mtime moves on every commit (generator inputs). */
export function gitRefInputs(root: string): string[] {
  const head = join(root, ".git", "HEAD");
  const inputs = [head, join(root, ".git", "packed-refs")];
  const branch = git(root, ["symbolic-ref", "-q", "HEAD"]);
  if (branch.ok && branch.stdout.trim().length > 0) {
    inputs.push(join(root, ".git", branch.stdout.trim()));
  }
  return inputs.filter((path) => existsSync(path));
}

export type ModelChangelogGitResult =
  | {
      available: true;
      events: ModelChangelogEvent[];
      commits: number;
      /** Commit date of TRACKING_START_COMMIT (YYYY-MM-DD) */
      trackingStart: string;
    }
  | { available: false };

/** Walk the committed registry history into newest-first events. */
export function collectModelChangelogFromGit(
  root: string,
): ModelChangelogGitResult {
  if (!existsSync(join(root, ".git"))) {
    return { available: false };
  }
  const startExists = git(root, [
    "cat-file",
    "-e",
    `${TRACKING_START_COMMIT}^{commit}`,
  ]);
  const startDate = git(root, [
    "log",
    "-1",
    "--format=%cs",
    TRACKING_START_COMMIT,
  ]);
  if (!startExists.ok || !startDate.ok) {
    return { available: false };
  }
  const log = git(root, [
    "log",
    "--reverse",
    "--format=%h %cs",
    `${TRACKING_START_COMMIT}..HEAD`,
    "--",
    ...changelogSourceFiles(),
  ]);
  if (!log.ok) {
    return { available: false };
  }
  const commits = log.stdout
    .split("\n")
    .map((line) => line.trim().split(" "))
    .filter((parts) => parts.length === 2);

  const committed = readCommittedFiles(root, [
    TRACKING_START_COMMIT,
    ...commits.map(([commit]) => commit),
  ]);
  if (committed === undefined) {
    return { available: false };
  }
  let previousFactors = readFactorsAt(committed, TRACKING_START_COMMIT);
  let previous: ModelSnapshot = buildSnapshot(
    readFilesAt(committed, TRACKING_START_COMMIT),
    previousFactors,
  );
  const events: ModelChangelogEvent[] = [];
  const factorChangeCommits = new Set<string>();
  for (const [commit, date] of commits) {
    const factors = readFactorsAt(committed, commit);
    const next = buildSnapshot(readFilesAt(committed, commit), factors);
    // A commit that fails to parse (0 models) would read as "everything removed".
    if (next.models.size > 0) {
      events.push(...diffSnapshots(previous, next, date, commit));
      if (JSON.stringify(factors) !== JSON.stringify(previousFactors)) {
        factorChangeCommits.add(commit);
      }
      previous = next;
      previousFactors = factors;
    }
  }
  return {
    available: true,
    events: finalizeEvents(events, factorChangeCommits),
    commits: commits.length,
    trackingStart: startDate.stdout.trim(),
  };
}
