import { expect, it } from "bun:test";

import { inspectDeployActivity } from "./activity";
import { parseSavedSmoke } from "./smoke";

const revision = "0123456789abcdef0123456789abcdef01234567";

it("attributes gate and image build progress to a checked-out deploy process", async () => {
  const local = (pid: number): Promise<boolean> => Promise.resolve(pid === 500);
  const root = `500 1 vibe-image-push /home/ops/src/vibe/platforms/cli/vibe-runtime.ts image-push --commit=${revision}`;
  expect(await inspectDeployActivity(`${root}\n501 500 /bin/sh scripts/image-build.sh\n502 501 docker buildx build`, local)).toEqual({ stage: "push", target: revision });
  expect(await inspectDeployActivity(`${root}\n501 500 vibe-check /home/ops/src/vibe/platforms/cli/vibe-runtime.ts check --full`, local)).toEqual({ stage: "gate", target: revision });
  expect(await inspectDeployActivity(`${root} --mode=check\n501 500 bash src/vibe/tooling/testing/ci/run-release.sh /tmp/logs`, local)).toEqual({ stage: "tests", target: revision });
  expect(await inspectDeployActivity(`500 1 /bin/bash -c vibe image-push\n501 1 docker buildx build`, local)).toEqual({ stage: "idle", target: null });
});

it("keeps a failed smoke result and rejects a run started before the current node", () => {
  const run = "2026-12-17T00:01:00Z";
  const raw = JSON.stringify({
    ok: false,
    at: "2026-12-17T00:02:00Z",
    results: [{ ok: true, path: "/en-US" }, { ok: false, path: "/de-DE" }],
  });
  expect(parseSavedSmoke(raw, run, "2026-12-17T00:00:00Z")).toEqual({
    ok: false,
    checkedAt: "2026-12-17T00:02:00Z",
    passed: 1,
    failed: 1,
  });
  expect(parseSavedSmoke(raw, run, "2026-12-17T00:01:30Z")).toBeNull();
});
