import { afterEach, expect, it } from "bun:test";

import {
  endProcesses,
  isProcessLive,
  processIdentity,
} from "./process-identity";

let bystander: Bun.Subprocess | undefined;

afterEach(() => bystander?.kill());

// Only Linux tells when a process started.
it.skipIf(process.platform !== "linux")(
  "leaves a process alone that got the number of one that had exited before it was read",
  async () => {
    const exited = Bun.spawn(["true"]);
    await exited.exited;
    const identity = processIdentity(exited.pid);
    expect(identity).toEndWith(`:${exited.pid}:-`);

    bystander = Bun.spawn(["sleep", "30"]);
    const reused = identity.replace(`:${exited.pid}:`, `:${bystander.pid}:`);
    expect(isProcessLive(reused)).toBe(false);
    await endProcesses([reused]);
    expect(isProcessLive(processIdentity(bystander.pid))).toBe(true);
  },
);

it("still ends a process by its full identity", async () => {
  bystander = Bun.spawn(["sleep", "30"]);
  const identity = processIdentity(bystander.pid);
  await endProcesses([identity]);
  expect(isProcessLive(identity)).toBe(false);
});
