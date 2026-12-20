import { followNativeWorker, startNativeWorker } from "./client";
import { nativeLaunchSchema, nativeRunKeySchema } from "./protocol";
import {
  NATIVE_TEST_LIFETIME_FD,
  registerNativeTestLifetime,
} from "./test-lifetime";

async function launchAndFollow(): Promise<void> {
  const root = process.argv[2] ?? "";
  const key = nativeRunKeySchema.parse(JSON.parse(process.argv[3] ?? "null"));
  const launch = nativeLaunchSchema.parse(
    JSON.parse(process.argv[4] ?? "null"),
  );
  const target = { workspaceRoot: root, key };
  // The test runner holds this pipe. Killing this launcher exercises
  // reattachment while ending the test still stops the detached worker.
  registerNativeTestLifetime(root, {
    stdin: NATIVE_TEST_LIFETIME_FD,
    track: () => undefined,
  });

  const started = await startNativeWorker(target, launch);
  if (started === "unavailable") {
    process.exitCode = 1;
    return;
  }
  await followNativeWorker(target, {
    after: 0,
    onRecord: ({ entry, sequence }) => {
      if (entry.type === "text-delta") {
        process.stdout.write(`${sequence}\n`);
      }
    },
  });
}

void launchAndFollow().catch(() => {
  process.exitCode = 1;
  process.stderr.write("Synthetic launcher could not attach to its worker.\n");
});
