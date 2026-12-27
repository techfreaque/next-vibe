import "server-only";

import { join } from "node:path";
import { Worker } from "node:worker_threads";

import { type SQL, sql } from "drizzle-orm";
import { z } from "zod";

import { getVibeDir } from "@/env/paths";

import type { InstallationModuleId } from "../../core/installation-modules/catalog";
import { readInstallationModulePolicy } from "../../core/installation-modules/store.server";
import type { SyncRequestOutput } from "./definition";

type CapabilityRole = "admin" | "customer" | "public";

const payloadSchema = z.discriminatedUnion("ok", [
  z.object({ ok: z.literal(true), payload: z.string().nullable() }),
  z.object({ ok: z.literal(false) }),
]);
const snapshots = new Map<
  CapabilityRole,
  { version: string; payload: Promise<string | null> }
>();

function runCapabilitiesWorker(
  request:
    | {
        kind: "local";
        role: CapabilityRole;
        projectRoot: string;
        instanceId?: string;
        disabledModules?: readonly InstallationModuleId[];
      }
    | { kind: "peer"; snapshot: SyncRequestOutput["capabilitiesJson"] },
): Promise<string | null> {
  return new Promise<string | null>((resolve, reject) => {
    const worker = new Worker(
      join(
        getVibeDir(),
        "remote-connection/sync/capabilities-payload.worker.ts",
      ),
      { workerData: request, env: {} },
    );
    worker.once("message", (value: z.infer<typeof payloadSchema>) => {
      const parsed = payloadSchema.safeParse(value);
      if (!parsed.success) {
        reject(parsed.error);
      } else if (parsed.data.ok) {
        resolve(parsed.data.payload);
      } else {
        reject(new Error("Capability snapshot is invalid"));
      }
    });
    worker.once("error", reject);
    worker.once("exit", (code) =>
      reject(
        new Error(
          `Capability snapshot worker exited with code ${String(code)}`,
        ),
      ),
    );
  });
}

/** Validate and encode a peer's snapshot outside the renderer thread. */
export function normalizePeerCapabilities(
  snapshot: SyncRequestOutput["capabilitiesJson"],
): Promise<string | null> {
  return runCapabilitiesWorker({ kind: "peer", snapshot });
}

/** Bind validated JSON as a string, without invoking the column's encoder. */
export function peerCapabilitiesJsonb(snapshot: string): SQL {
  return sql`${snapshot}::jsonb`;
}

export async function getInstalledCapabilityPolicy(): Promise<{
  version: string;
  disabledModules: InstallationModuleId[];
}> {
  const [{ CAPABILITIES_VERSION }, { disabled, revision }] = await Promise.all([
    import("@/generated/remote-capabilities/version").catch(() => ({
      CAPABILITIES_VERSION: "unknown",
    })),
    readInstallationModulePolicy(),
  ]);
  return {
    version:
      disabled.size > 0
        ? `${CAPABILITIES_VERSION}.${revision}`
        : CAPABILITIES_VERSION,
    disabledModules: [...disabled],
  };
}

/** Sender variant: attach the sending instance inside the worker. */
export function readCapabilitiesForPeer(
  role: CapabilityRole,
  instanceId: string,
  disabledModules?: readonly InstallationModuleId[],
): Promise<string | null> {
  return runCapabilitiesWorker({
    kind: "local",
    role,
    projectRoot: process.cwd(),
    instanceId,
    disabledModules,
  });
}

/** Prepare one wire snapshot per role and release off the renderer thread. */
export function readCapabilitiesPayload(
  role: CapabilityRole,
  version: string,
  disabledModules?: readonly InstallationModuleId[],
): Promise<string | null> {
  const cached = snapshots.get(role);
  if (cached?.version === version) {
    return cached.payload;
  }
  const payload = runCapabilitiesWorker({
    kind: "local",
    role,
    projectRoot: process.cwd(),
    disabledModules,
  });
  snapshots.set(role, { version, payload });
  const clear = (): void => {
    if (snapshots.get(role)?.payload === payload) {
      snapshots.delete(role);
    }
  };
  void payload.then((result) => {
    if (result === null) {
      clear();
    }
    return result;
  }, clear);
  return payload;
}
