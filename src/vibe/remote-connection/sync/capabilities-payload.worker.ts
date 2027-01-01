import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { parentPort, workerData } from "node:worker_threads";

import { z } from "zod";

import { getSiteGeneratedDir } from "@/env/paths";

import { installationModuleIds } from "../../core/installation-modules/catalog";
import { permissionsRegistry } from "../../core/permissions/registry";
import { redirectToSideGeneratedFiles } from "../../core/site/generated-files";
import { RemoteToolCapabilitySchema } from "../schema";
import { capabilityPieces } from "./capability-pieces";

const jobSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("local"),
    role: z.enum(["admin", "customer", "public"]),
    projectRoot: z.string(),
    instanceId: z.string().optional(),
    disabledModules: z.array(z.enum(installationModuleIds)).optional(),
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
              getSiteGeneratedDir(),
              "remote-capabilities",
              "en",
              `${job.role}.json`,
            ),
            "utf8",
          ).catch(() => null);
    let capabilities =
      typeof snapshot === "string"
        ? capabilitiesSchema.parse(JSON.parse(snapshot))
        : snapshot;
    if (job.kind === "local" && job.disabledModules?.length && capabilities) {
      redirectToSideGeneratedFiles();
      const { endpointsMeta } = await import("@/generated/endpoints/meta/en");
      const disabled = new Set(job.disabledModules);
      const paths = new Map(
        endpointsMeta.flatMap(({ path, toolName, aliases }) =>
          [toolName, ...aliases].map((name): readonly [string, string[]] => [
            name,
            path,
          ]),
        ),
      );
      capabilities = capabilities.filter(({ toolName }) => {
        const path = paths.get(toolName);
        return (
          !path ||
          !permissionsRegistry.checkInstallationModuleAccess(path, disabled)
        );
      });
    }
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
    const inPieces = job.kind === "peer";
    for (const piece of inPieces ? capabilityPieces(payload ?? "") : []) {
      // oxlint-disable-next-line unicorn/require-post-message-target-origin -- This is a node:worker_threads MessagePort.
      parentPort?.postMessage({ ok: true, piece });
    }
    const last = { ok: true, payload: inPieces ? null : payload };
    // oxlint-disable-next-line unicorn/require-post-message-target-origin -- This is a node:worker_threads MessagePort.
    parentPort?.postMessage(last);
  } catch {
    // oxlint-disable-next-line unicorn/require-post-message-target-origin -- This is a node:worker_threads MessagePort.
    parentPort?.postMessage({ ok: false });
  }
}

void prepareSnapshot();
