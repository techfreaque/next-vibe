import { expect, it } from "bun:test";

import { createEndpointLogger } from "next-vibe/logger/server";
import { defaultLocale } from "next-vibe/core/i18n/core/config";

import { decidingRun, failedTests, type GitHub, startTestRun } from "./test-run";

const revision = "0123456789abcdef0123456789abcdef01234567";
const logger = createEndpointLogger(false, Date.now(), defaultLocale);
const run = {
  databaseId: 7,
  headSha: revision,
  event: "push",
  status: "completed",
  conclusion: "success",
  url: "https://github.com/example/app/actions/runs/7",
};

/** GitHub as the release sees it; `runs` is the run list, newest first. */
function fakeGitHub(
  runs: (typeof run)[],
  onDispatch: () => void = () => undefined,
  log = "",
): { github: GitHub; calls: string[] } {
  const calls: string[] = [];
  return {
    calls,
    github: {
      pause: () => Promise.resolve(),
      gh: (args) => {
        const call = args.join(" ");
        calls.push(call);
        if (call.startsWith("run list")) {
          return Promise.resolve(JSON.stringify(runs));
        }
        if (call.startsWith("workflow run")) {
          onDispatch();
          return Promise.resolve("");
        }
        if (call.startsWith("run watch")) {
          for (const entry of runs) {
            entry.status = "completed";
            entry.conclusion ||= "success";
          }
          return Promise.resolve("");
        }
        if (call.includes("--log-failed")) {
          return Promise.resolve(log);
        }
        if (call.startsWith("run view")) {
          const viewed = runs.find(({ databaseId }) =>
            call.startsWith(`run view ${databaseId} `),
          );
          const { conclusion = "" } = viewed ?? {};
          return Promise.resolve(
            JSON.stringify({
              ...viewed,
              jobs: [
                {
                  name: "Tests 1/4",
                  conclusion,
                  steps: [{ name: "Run tests", conclusion }],
                },
              ],
            }),
          );
        }
        return Promise.resolve("[]");
      },
    },
  };
}

it("uses the green run a push already made", async () => {
  const { github, calls } = fakeGitHub([{ ...run }]);
  const started = await startTestRun(github, revision, logger);
  expect(await started?.finish()).toEqual({
    revision,
    url: run.url,
    state: "passed",
    failed: [],
  });
  expect(calls.some((call) => call.startsWith("workflow run"))).toBe(false);
});

it("starts its own run when a newer push replaced the queued one, and removes the tag", async () => {
  const runs = [{ ...run, conclusion: "cancelled" }];
  const { github, calls } = fakeGitHub(runs, () => {
    runs.unshift({
      ...run,
      databaseId: 8,
      event: "workflow_dispatch",
      status: "queued",
      conclusion: "",
    });
  });
  const started = await startTestRun(github, revision, logger);
  expect(started?.run.state).toBe("running");
  expect((await started?.finish())?.state).toBe("passed");
  expect(calls).toContain("workflow run tests.yml --ref ci-0123456789ab");
  expect(calls.at(-1)).toContain("DELETE");
});

it("names the failed tests of a red run", async () => {
  const log = [
    "Tests 1/4\tRun tests\t2026-12-28T19:36:18.15Z (fail) group > breaks [3.10ms]",
    "Tests 1/4\tRun tests\t2026-12-28T19:36:19.15Z [ci tests] 1 failing files:",
    "Tests 1/4\tRun tests\t2026-12-28T19:36:19.15Z   src/a.test.ts",
    "Tests 1/4\tRun tests\t2026-12-28T19:36:19.15Z     (fail) group > breaks [3.10ms]",
    "Tests 1/4\tRun tests\t2026-12-28T19:36:19.15Z [ci tests] Fix the failing test",
  ].join("\n");
  const { github } = fakeGitHub(
    [{ ...run, conclusion: "failure" }],
    undefined,
    log,
  );
  const started = await startTestRun(github, revision, logger);
  expect(started?.run.state).toBe("failed");
  expect((await started?.finish())?.failed).toEqual([
    "Tests 1/4: src/a.test.ts > group > breaks",
  ]);
});

it("falls back to the raw failures, then to the failed step", () => {
  const jobs = ["App", "Setup"].map((name) => ({
    name,
    conclusion: "failure",
    steps: [{ name: "Install", conclusion: "failure" }],
  }));
  const log =
    "App\tReplay\t2026-12-28T19:36:18.15Z (fail) sync > keeps the chat [37652.05ms]";
  expect(failedTests(jobs, log)).toEqual([
    "App: sync > keeps the chat",
    "Setup: Install",
  ]);
});

it("ignores a waiting push run and a cancelled run", () => {
  const waiting = { ...run, status: "pending", conclusion: "" };
  expect(decidingRun([waiting, { ...run, conclusion: "cancelled" }])).toBeNull();
  const running = { ...run, status: "in_progress", conclusion: "" };
  expect(decidingRun([waiting, running])).toBe(running);
});

it("reports no run when GitHub cannot be read", async () => {
  const started = await startTestRun(
    {
      gh: () => Promise.reject(new Error("not logged in")),
      pause: () => Promise.resolve(),
    },
    revision,
    logger,
  );
  expect(started).toBeNull();
});
