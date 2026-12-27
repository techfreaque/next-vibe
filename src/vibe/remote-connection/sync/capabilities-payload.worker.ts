import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { parentPort, workerData } from "node:worker_threads";

import { z } from "zod";

import { GENERATED_DIR } from "@/env/paths";

import { RemoteToolCapabilitySchema } from "../db";

const jobSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("local"),
    role: z.enum(["admin", "customer", "public"]),
    projectRoot: z.string(),
    instanceId: z.string().optional(),
  }),
  z.object({
    kind: z.literal("peer"),
    snapshot: z.union([z.string(), z.array(RemoteToolCapabilitySchema)]),
  }),
]);
const capabilitiesSchema = z.array(RemoteToolCapabilitySchema);

async function prepareSnapshot(): Promise<void> {
  try {
    const job = jobSchema.parse(workerData);
    const snapshot =
      job.kind === "peer"
        ? job.snapshot
        : await readFile(
            join(
              job.projectRoot,
              GENERATED_DIR,
              "remote-capabilities",
              "en",
              `${job.role}.json`,
            ),
            "utf8",
          ).catch(() => null);
    const capabilities =
      typeof snapshot === "string"
        ? capabilitiesSchema.parse(JSON.parse(snapshot))
        : snapshot;
    const instanceId = job.kind === "local" ? job.instanceId : undefined;
    const payload =
      capabilities === null
        ? null
        : JSON.stringify(
            instanceId === undefined
              ? capabilities
              : capabilities.map((capability) => ({
                  ...capability,
                  instanceId,
                })),
          );
    // oxlint-disable-next-line unicorn/require-post-message-target-origin -- This is a node:worker_threads MessagePort.
    parentPort?.postMessage({ ok: true, payload });
  } catch {
    // oxlint-disable-next-line unicorn/require-post-message-target-origin -- This is a node:worker_threads MessagePort.
    parentPort?.postMessage({ ok: false });
  }
}

void prepareSnapshot();
