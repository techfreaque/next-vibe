// Testing infrastructure - messages are for the developer reading the release log

/**
 * Release test run: every test file except those in excluded-tests.ts, so a new test
 * file runs without being registered anywhere.
 *
 *   bun src/vibe/tooling/testing/ci/run.ts [--shard=1/4]
 *
 * run-release.sh starts it for the exported commit, without the project's .env.
 */

import { join } from "node:path";

import { Glob } from "bun";
import { Client } from "pg";

import { assertTestEnvironment } from "../production-guard.mjs";
import { createTestTempDirectory } from "../test-temp-directory";
import { buildTestDatabaseSnapshot } from "../testing-suite/test-database";
import { EXCLUDED_NAMES, EXCLUDED_TESTS } from "./excluded-tests";

// These suites modify service-wide state, so normal per-account isolation
// cannot prevent them from interfering with other test files.
const SKILL_CREATOR_REPLAY = "src/vibe/agent/skills/create/skill.test.ts";
const DRAIN_HANDOFF_REPLAY =
  "src/vibe/agent/ai-stream/stream/tests/route.drain-handoff.test.ts";
const ISOLATED_DATABASE_TESTS = new Set([
  "src/credits/public-cap/alert/repository.test.ts",
  "src/credits/public-cap/gate/plan-rule.test.ts",
  "src/credits/public-cap/newcomers-first.test.ts",
  "src/credits/public-cap/repository.test.ts",
  "src/credits/public-cap/running-reply.test.ts",
  "src/finance/finance.test.ts",
  "src/newsletter/recipients/company-scope.test.ts",
  "src/payment/analytics/revenue/repository.test.ts",
  "src/payment/risk/review-alert.test.ts",
  "src/seo/summary/repository.test.ts",
  "src/subscription/admin/sync-stripe/sync-stripe.test.ts",
  "src/subscription/provider-reconcile/reconcile.test.ts",
  "src/v1/shared/approved-models.db.test.ts",
  "src/vibe/agent/cortex/search/search.test.ts",
  SKILL_CREATOR_REPLAY,
  DRAIN_HANDOFF_REPLAY,
  "src/vibe/agent/ai-stream/stream/tests/route.flat-request-billing.test.ts",
  "src/vibe/agent/ai-stream/stream/tests/route.mid-stream-queue.test.ts",
  "src/vibe/agent/ai-stream/stream/tests/route.nothing-delivered-billing.test.ts",
  "src/vibe/execute-tool/approval-rules/approval-rules.db.test.ts",
]);

const REPORT_SILENCE_AFTER_MS = 120_000;

interface TestRun {
  exitCode: number;
  incomplete: boolean;
  unexplainedFailure: boolean;
  /** The failure lines of each red file. */
  failures: Map<string, string[]>;
  /** Red files in which a test hit its time limit. */
  timedOut: Set<string>;
}

async function runOnce(
  testFiles: readonly string[],
  args: readonly string[],
  env: NodeJS.ProcessEnv,
): Promise<TestRun> {
  using scratch = createTestTempDirectory();
  const run = Bun.spawn(
    [
      process.execPath,
      "test",
      // The run comes behind everybody else on the machine, so it can be slow.
      "--timeout=60000",
      ...args,
      ...testFiles.map((file) => `./${file}`),
    ],
    {
      env: { ...env, TMPDIR: scratch.path },
      stdout: "inherit",
      stderr: "pipe",
    },
  );

  // Bun reports on stderr. Collect what failed: the summary at the end saves the
  // search through some 50,000 log lines.
  const failures = new Map<string, string[]>();
  const timedOut = new Set<string>();
  let currentFile = "";
  let pending = "";
  const decoder = new TextDecoder();
  let recap = false;
  let finished = false;
  let workerCrashed = false;
  let failedTests = 0;
  let reportedFailures = 0;
  let lastOutputAt = Date.now();
  let reportedSilence = false;
  const progress = setInterval(() => {
    const silentFor = Date.now() - lastOutputAt;
    if (reportedSilence || silentFor < REPORT_SILENCE_AFTER_MS) {
      return;
    }
    reportedSilence = true;
    process.stderr.write(
      `[ci tests] Bun PID ${run.pid} has emitted no stderr for ${Math.floor(silentFor / 1000)}s. Last reported file: ${currentFile || "(none)"}. Summary received: ${finished ? "yes" : "no"}.\n`,
    );
  }, 30_000);
  let exitCode: number;
  try {
    for await (const chunk of run.stderr) {
      lastOutputAt = Date.now();
      reportedSilence = false;
      process.stderr.write(chunk);
      const lines = (pending + decoder.decode(chunk, { stream: true })).split(
        "\n",
      );
      pending = lines.pop() ?? "";
      for (const line of lines) {
        currentFile =
          /^(?:::group::)?(src\/\S+\.test\.tsx?):\s*$/.exec(line)?.[1] ??
          currentFile;
        const crash =
          /^✗ (src\/\S+\.test\.tsx?) \((worker crashed: .+)\)$/.exec(line);
        if (crash?.[1] && crash[2]) {
          workerCrashed = true;
          failures.set(crash[1], [...(failures.get(crash[1]) ?? []), crash[2]]);
        }
        // Bun repeats every failure below "N tests failed:", without its file.
        recap ||= /^\d+ tests? failed:/.test(line);
        finished ||= /^Ran \d+ tests? across /.test(line);
        const total = /^\s+(\d+) fail\s*$/.exec(line);
        if (total) {
          reportedFailures = Number(total[1]);
        }
        if (recap) {
          continue;
        }
        if (line.startsWith("(fail)") || line.startsWith("# Unhandled error")) {
          failedTests += Number(line.startsWith("(fail)"));
          failures.set(currentFile, [
            ...(failures.get(currentFile) ?? []),
            line.trim(),
          ]);
        } else if (/^\s*\^ this test timed out after \d+ms/.test(line)) {
          timedOut.add(currentFile);
        }
      }
    }
    exitCode = await run.exited;
  } finally {
    clearInterval(progress);
  }
  const incomplete = !finished || workerCrashed || run.signalCode !== null;
  if (incomplete) {
    process.stderr.write(
      `[ci tests] Bun run incomplete (PID ${run.pid}, ${run.signalCode ?? `exit ${exitCode}`}). Last reported file: ${currentFile || "(none)"}. Summary received: ${finished ? "yes" : "no"}.\n`,
    );
  }
  const unexplainedFailure = !incomplete && reportedFailures > failedTests;
  if (unexplainedFailure) {
    process.stderr.write(
      `[ci tests] Bun reported ${reportedFailures} failures and printed ${failedTests} individual test failures.\n`,
    );
  }
  return { exitCode, incomplete, unexplainedFailure, failures, timedOut };
}

export async function runTests(
  testFiles: readonly string[],
  args: readonly string[],
  env = process.env,
): Promise<number> {
  if (testFiles.length === 0) {
    return 0;
  }
  const first = await runOnce(
    testFiles,
    [`--parallel=${env["VIBE_TEST_WORKERS"] ?? "3"}`, ...args],
    env,
  );
  const { failures } = first;
  // A run that broke off or names no failure is red, whatever a repeat says.
  let failed =
    first.incomplete ||
    first.unexplainedFailure ||
    (first.exitCode !== 0 && failures.size === 0);
  // A time limit says as much about the load as about the code: ask once more, alone.
  for (const file of failed ? [] : first.timedOut) {
    const again = await runOnce([file], [], env);
    const green =
      again.exitCode === 0 &&
      !again.incomplete &&
      !again.unexplainedFailure &&
      again.failures.size === 0;
    process.stdout.write(
      `[ci tests] REPEATED ${green ? "green" : "red"} after a time limit: ${file}\n`,
    );
    if (green) {
      failures.delete(file);
    } else {
      failures.set(
        file,
        again.failures.get(file) ?? [
          "the repeat did not produce a passing result",
        ],
      );
    }
  }
  failed ||= failures.size > 0;

  if (failed) {
    // run-release.sh reads this list.
    process.stdout.write(`\n[ci tests] ${failures.size} failing files:\n`);
    for (const [file, lines] of failures) {
      process.stdout.write(
        `  ${file}\n${lines.map((line) => `    ${line}\n`).join("")}`,
      );
    }
    process.stdout.write(
      "[ci tests] Fix the failing test or the code it covers. If the test needs a running server or another resource unavailable in CI, document the reason in excluded-tests.ts.\n",
    );
  }
  return failed ? 1 : 0;
}

async function runIsolatedTests(testFiles: readonly string[]): Promise<number> {
  if (testFiles.length === 0) {
    return 0;
  }
  const url = URL.parse(process.env["DATABASE_URL"] ?? "");
  if (!url || url.pathname !== "/vibe_test") {
    process.stderr.write(
      "[ci tests] Isolated suites require the seeded vibe_test database.\n",
    );
    return 1;
  }
  assertTestEnvironment();

  // Connect to the maintenance database in this ephemeral cluster. PostgreSQL
  // can only clone the seeded template while no session is connected to it.
  const maintenance = new URL(url);
  maintenance.pathname = "/postgres";
  const client = new Client({ connectionString: maintenance.href });
  let failed = false;
  try {
    await client.connect();
    for (const file of testFiles) {
      const name = `vibe_test_${crypto.randomUUID().replaceAll("-", "")}`;
      await client.query(`CREATE DATABASE "${name}" TEMPLATE vibe_test`);
      try {
        url.pathname = `/${name}`;
        const code = await runTests([file], [], {
          ...process.env,
          DATABASE_URL: url.href,
          // The recorded skill delegation needs its provider catalog entry
          // and an SDK key. The replay guard rejects any live request.
          ...(file === SKILL_CREATOR_REPLAY
            ? {
                OPENROUTER_API_KEY: "local-replay-fixture",
              }
            : {}),
          ...(file === SKILL_CREATOR_REPLAY || file === DRAIN_HANDOFF_REPLAY
            ? { VIBE_FIXTURE_REPLAY_ONLY: "1", VIBE_TEST_ALLOW_PAID: "" }
            : {}),
        });
        failed ||= code !== 0;
      } finally {
        await client.query(`DROP DATABASE "${name}" WITH (FORCE)`);
      }
    }
  } catch (error) {
    process.stderr.write(
      `[ci tests] Isolated database setup failed: ${String(error)}\n`,
    );
    failed = true;
  } finally {
    await client.end();
  }
  return failed ? 1 : 0;
}

async function runShard(): Promise<number> {
  const all = [...new Glob("src/**/*.test.{ts,tsx}").scanSync(".")]
    .map((path) => path.replaceAll("\\", "/"))
    .toSorted();
  const existing = new Set(all);
  const excluded = EXCLUDED_TESTS.flatMap((group) => group.files);
  const stale = excluded.filter((file) => !existing.has(file));
  const skipped = new Set(excluded);
  const files = all.filter(
    (file) =>
      !skipped.has(file) &&
      !EXCLUDED_NAMES.some((entry) => entry.pattern.test(file)),
  );
  process.stdout.write(
    `[ci tests] ${files.length} of ${all.length} test files selected\n`,
  );
  if (stale.length > 0) {
    // A renamed file would otherwise start to run under its new name unnoticed.
    process.stdout.write(
      `[ci tests] These files in excluded-tests.ts no longer exist, remove or rename them:\n${stale.map((file) => `  ${file}\n`).join("")}`,
    );
  }
  const shardArgs = process.argv
    .slice(2)
    .filter((arg) => arg.startsWith("--shard="));
  const shard = /^--shard=(\d+)\/(\d+)$/.exec(shardArgs[0] ?? "");
  const shardIndex = Number(shard?.[1] ?? 1) - 1;
  const shardCount = Number(shard?.[2] ?? 1);
  const isolated = files.filter(
    (file, index) =>
      ISOLATED_DATABASE_TESTS.has(file) && index % shardCount === shardIndex,
  );
  const isolatedCode = await runIsolatedTests(isolated);
  const regularCode = await runTests(
    files.filter((file) => !ISOLATED_DATABASE_TESTS.has(file)),
    shardArgs,
  );
  return isolatedCode !== 0 || regularCode !== 0 || stale.length > 0 ? 1 : 0;
}

async function runWithDatabaseSnapshot(): Promise<number> {
  using scratch = createTestTempDirectory();
  const snapshotPath = join(scratch.path, "schema.tar");
  const snapshot = await buildTestDatabaseSnapshot();
  await Bun.write(snapshotPath, snapshot);
  process.env.VIBE_TEST_DATABASE_SNAPSHOT = snapshotPath;
  return await runShard();
}

if (import.meta.main) {
  void runWithDatabaseSnapshot().then((code) => process.exit(code));
}
