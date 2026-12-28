import "server-only";

import { setTimeout as delay } from "node:timers/promises";

import type { EndpointLogger } from "next-vibe/logger/types";
import { healthRevisionSchema } from "next-vibe/platforms/web/health/constants";
import { z } from "zod";

import { execOpsCommand } from "../source-reader";
import type { TestRun } from "./schema";

const WORKFLOW = "tests.yml";
/** Reading a run may fail this often in a row, 30 s apart, before it counts as unreadable. */
const READ_ATTEMPTS = 20;
/** GitHub lists a dispatched run a few seconds after accepting it. */
const LIST_ATTEMPTS = 12;

const listedRunSchema = z.object({
  databaseId: z.number().int(),
  headSha: healthRevisionSchema,
  event: z.string(),
  status: z.string(),
  conclusion: z.string(),
  url: z.string().url(),
});
type ListedRun = z.infer<typeof listedRunSchema>;

const viewedRunSchema = listedRunSchema.extend({
  jobs: z.array(
    z.object({
      name: z.string(),
      conclusion: z.string(),
      steps: z.array(z.object({ name: z.string(), conclusion: z.string() })),
    }),
  ),
});
type ViewedRun = z.infer<typeof viewedRunSchema>;

export interface GitHub {
  gh: (args: string[]) => Promise<string>;
  pause: (ms: number) => Promise<void>;
}

export function connectGitHub(cwd: string, signal: AbortSignal): GitHub {
  return {
    gh: async (args) =>
      (
        await execOpsCommand("gh", args, {
          cwd,
          signal,
          // The log of a red run is about 12 MB.
          maxBuffer: 256 * 1024 * 1024,
        })
      ).stdout,
    pause: (ms) => delay(ms, undefined, { signal }),
  };
}

/**
 * The run that decides about its commit. A push run still in the queue does not
 * count: the next push to the branch replaces it.
 */
export function decidingRun(runs: readonly ListedRun[]): ListedRun | null {
  return (
    runs.find((run) =>
      run.status === "completed"
        ? !["cancelled", "skipped"].includes(run.conclusion)
        : run.status === "in_progress" || run.event === "workflow_dispatch",
    ) ?? null
  );
}

/** The tests a red run names, from the log of its failed jobs. */
export function failedTests(jobs: ViewedRun["jobs"], log: string): string[] {
  const listed = new Map<string, Set<string>>();
  const raw = new Map<string, Set<string>>();
  let file: string | null = null;
  let inList = false;
  function add(into: typeof raw, job: string, test: string): void {
    into.set(job, (into.get(job) ?? new Set()).add(test));
  }
  for (const line of log.split("\n")) {
    // job <tab> step <tab> timestamp and text; continued lines have no timestamp.
    const [job = "", , ...rest] = line.split("\t");
    const text = rest.join("\t").replace(/^\uFEFF?\d{4}-\S+Z /u, "");
    // Our CI runner ends its log with a list of failures by file.
    if (/^\[ci tests\] \d+ failing files:/u.test(text)) {
      inList = true;
    } else if (text.startsWith("[ci tests]")) {
      inList = false;
    } else if (inList && /^ {2}\S/u.test(text)) {
      file = text.trim();
    }
    const failure =
      /^\s*(?:\(fail\) (.+?)(?: \[[\d.]+m?s\])?|(# Unhandled error.*))\s*$/u.exec(
        text,
      );
    const name = failure?.[1] ?? failure?.[2];
    if (name) {
      if (inList && file) {
        add(listed, job, `${file} > ${name}`);
      } else {
        add(raw, job, name);
      }
    }
  }
  return jobs
    .filter(({ conclusion }) => !["success", "skipped"].includes(conclusion))
    .flatMap(({ name, conclusion, steps }) => {
      const tests = listed.get(name) ?? raw.get(name);
      if (tests) {
        return [...tests].map((test) => `${name}: ${test}`);
      }
      const step = steps.find((entry) => entry.conclusion === "failure")?.name;
      return [`${name}: ${step ?? conclusion}`];
    });
}

async function viewRun({ gh }: GitHub, id: number): Promise<ViewedRun> {
  return viewedRunSchema.parse(
    JSON.parse(
      await gh([
        "run",
        "view",
        String(id),
        "--json",
        "databaseId,headSha,event,status,conclusion,url,jobs",
      ]),
    ),
  );
}

function describeRun(run: ListedRun, failed: string[] = []): TestRun {
  return {
    revision: run.headSha,
    url: run.url,
    state:
      run.status !== "completed"
        ? "running"
        : run.conclusion === "success"
          ? "passed"
          : "failed",
    failed,
  };
}

export async function readTestRun(
  github: GitHub,
  id: number,
): Promise<TestRun> {
  return describeRun(await viewRun(github, id));
}

function testTag(revision: string): string {
  return `ci-${revision.slice(0, 12)}`;
}

/** Finds the run that decides about this commit, or starts one for it. */
async function ensureTestRun(
  { gh, pause }: GitHub,
  revision: string,
): Promise<number | null> {
  async function find(): Promise<ListedRun | null> {
    const runs = await gh([
      "run",
      "list",
      "--workflow",
      WORKFLOW,
      "--commit",
      revision,
      "--json",
      "databaseId,headSha,event,status,conclusion,url",
    ]);
    return decidingRun(z.array(listedRunSchema).parse(JSON.parse(runs)));
  }
  const existing = await find();
  if (existing) {
    return existing.databaseId;
  }
  // GitHub starts a run by hand only for a branch or tag, so the commit gets a
  // tag until its run ends. A tag left by a stopped release points to it already.
  const tag = testTag(revision);
  const tags = z
    .array(z.object({ ref: z.string() }))
    .parse(
      JSON.parse(
        await gh(["api", `repos/{owner}/{repo}/git/matching-refs/tags/${tag}`]),
      ),
    );
  if (tags.length === 0) {
    await gh([
      "api",
      "repos/{owner}/{repo}/git/refs",
      "-f",
      `ref=refs/tags/${tag}`,
      "-f",
      `sha=${revision}`,
    ]);
  }
  await gh(["workflow", "run", WORKFLOW, "--ref", tag]);
  for (let attempt = 0; attempt < LIST_ATTEMPTS; attempt += 1) {
    await pause(5000);
    const started = await find();
    if (started) {
      return started.databaseId;
    }
  }
  return null;
}

export interface StartedTestRun {
  run: TestRun;
  /** Resolves when the run has ended. Null = GitHub could not be read. */
  finish: () => Promise<TestRun | null>;
}

/** Null = there is no run for this commit and none could be started. */
export async function startTestRun(
  github: GitHub,
  revision: string,
  logger: EndpointLogger,
): Promise<StartedTestRun | null> {
  const { gh, pause } = github;
  let id: number | null;
  let run: ViewedRun;
  try {
    id = await ensureTestRun(github, revision);
    if (id === null) {
      logger.error("GitHub lists no test run after starting one", { revision });
      return null;
    }
    run = await viewRun(github, id);
  } catch (error) {
    logger.error("Could not find or start the GitHub test run", {
      revision,
      error: error instanceof Error ? error.message : String(error),
    });
    return null;
  }
  const runId = id;
  logger.info("GitHub test run of this commit", {
    url: run.url,
    status: run.status,
  });

  async function removeTag(): Promise<void> {
    const tag = testTag(revision);
    await gh([
      "api",
      "-X",
      "DELETE",
      `repos/{owner}/{repo}/git/refs/tags/${tag}`,
    ]).catch(() => logger.warn("Could not remove the test run's tag", { tag }));
  }

  async function finish(): Promise<TestRun | null> {
    for (let failures = 0; run.status !== "completed";) {
      try {
        // Its command line also tells `ops-deploy-status` which run we wait for.
        await gh([
          "run",
          "watch",
          String(runId),
          "--compact",
          "--interval",
          "30",
        ]);
      } catch {
        await pause(30_000);
      }
      try {
        run = await viewRun(github, runId);
        failures = 0;
      } catch (error) {
        failures += 1;
        if (failures === READ_ATTEMPTS) {
          logger.error("Could not read the GitHub test run", {
            url: run.url,
            error: error instanceof Error ? error.message : String(error),
          });
          return null;
        }
      }
    }
    if (run.event === "workflow_dispatch") {
      await removeTag();
    }
    if (run.conclusion === "success") {
      return describeRun(run);
    }
    const log = await gh(["run", "view", String(runId), "--log-failed"]).catch(
      () => "",
    );
    const result = describeRun(run, failedTests(run.jobs, log));
    logger.error("The GitHub tests of this commit did not pass", {
      url: result.url,
      failed: result.failed,
    });
    return result;
  }

  return { run: describeRun(run), finish };
}
