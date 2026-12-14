import * as childProcess from "node:child_process";
import { resolve } from "node:path";

import { spyOn } from "bun:test";

import * as supervision from "../supervision/client";
import { startNativeWorker } from "../supervision/client";

const worker = resolve(
  "src/vibe/agent/ai-stream/providers/native-agent/supervision/worker.ts",
);

const subprocess: {
  spawn: (
    command: string,
    args: readonly string[],
    options: childProcess.SpawnOptions,
  ) => childProcess.ChildProcess;
} = childProcess;

/** Pass the test executable directly to the supervised child. AGY's resolver
 * rejects a bad absolute override before doing any PATH lookup. */
export function installGatewayCliFixture(executable: string): {
  restore(): void;
} {
  const start = startNativeWorker;
  const launch = spyOn(supervision, "startNativeWorker").mockImplementation(
    (target, plan) =>
      plan.cli === "agy"
        ? start(target, plan)
        : Promise.reject(
            new Error(
              "The gateway fixture only permits the pinned ACP executable",
            ),
          ),
  );
  const spawn = subprocess.spawn;
  const spawnHook = spyOn(subprocess, "spawn").mockImplementation(
    (command, args, options) => {
      if (Array.isArray(args) && args[1] === worker) {
        return spawn(command, args, {
          ...options,
          env: { ...(options?.env ?? process.env), PCV_AGY_BIN: executable },
        });
      }
      if (Array.isArray(args) && args[0] === "acp") {
        return spawn(executable, args, options);
      }
      return spawn(command, args, options);
    },
  );
  return {
    restore(): void {
      spawnHook.mockRestore();
      launch.mockRestore();
    },
  };
}
