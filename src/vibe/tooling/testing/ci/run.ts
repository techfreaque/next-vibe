// Testing infrastructure - messages are for the developer reading the CI log

/**
 * CI test run: every test file except those in excluded-tests.ts, so a new test
 * file runs without being registered anywhere.
 *
 *   bun src/vibe/tooling/testing/ci/run.ts [--shard=1/4]
 *
 * CI has no .env. To see locally what CI sees, run it in a clean copy of the
 * commit (`git archive`) without .env.
 */

import { Glob } from "bun";

import { EXCLUDED_NAMES, EXCLUDED_TESTS } from "./excluded-tests";

const shardArgs = process.argv
  .slice(2)
  .filter((arg) => arg.startsWith("--shard="));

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
  `[ci tests] ${files.length} of ${all.length} test files run without an environment\n`,
);
if (stale.length > 0) {
  // A renamed file would otherwise start to run under its new name unnoticed.
  process.stdout.write(
    `[ci tests] These files in excluded-tests.ts no longer exist, remove or rename them:\n${stale.map((file) => `  ${file}\n`).join("")}`,
  );
}

async function runTests(): Promise<number> {
  const run = Bun.spawn(
    [
      process.execPath,
      "test",
      "--parallel=3",
      // A shared runner is several times slower than a workstation.
      "--timeout=20000",
      ...shardArgs,
      ...files.map((file) => `./${file}`),
    ],
    { stdout: "inherit", stderr: "pipe" },
  );

  // Bun reports on stderr. Collect what failed: the summary at the end saves the
  // search through some 50,000 log lines.
  const failures = new Map<string, string[]>();
  let currentFile = "";
  let pending = "";
  const decoder = new TextDecoder();
  let recap = false;
  for await (const chunk of run.stderr) {
    process.stderr.write(chunk);
    const lines = (pending + decoder.decode(chunk, { stream: true })).split("\n");
    pending = lines.pop() ?? "";
    for (const line of lines) {
      currentFile = /^(?:::group::)?(src\/\S+\.test\.tsx?):\s*$/.exec(line)?.[1] ?? currentFile;
      // Bun repeats every failure below "N tests failed:", without its file.
      recap ||= /^\d+ tests? failed:/.test(line);
      if (recap) {
        continue;
      }
      if (line.startsWith("(fail)") || line.startsWith("# Unhandled error")) {
        failures.set(currentFile, [
          ...(failures.get(currentFile) ?? []),
          line.trim(),
        ]);
      }
    }
  }
  const exitCode = await run.exited;

  if (exitCode !== 0) {
    // Bun annotates each failure in GitHub itself, this is the short list.
    process.stdout.write(`\n[ci tests] ${failures.size} failing files:\n`);
    for (const [file, lines] of failures) {
      process.stdout.write(
        `  ${file}\n${lines.map((line) => `    ${line}\n`).join("")}`,
      );
    }
    process.stdout.write(
      "[ci tests] Fix the failing test or the code it covers. If the test needs a database, a running server or recordings, name it *.integration.test.ts or add it to excluded-tests.ts with the reason.\n",
    );
  }
  return exitCode !== 0 || stale.length > 0 ? 1 : 0;
}

void runTests().then((code) => process.exit(code));
