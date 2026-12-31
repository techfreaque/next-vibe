import "server-only";

import { join } from "node:path";
import { Worker } from "node:worker_threads";

import { type SQL, sql } from "drizzle-orm";
import { z } from "zod";

import { getVibeDir } from "@/env/paths";

import type { InstallationModuleId } from "../../core/installation-modules/catalog";
import { readInstallationModulePolicy } from "../../core/installation-modules/store.server";
import type { DbTransaction } from "../../database/utils/repository-helpers";
import { siteEnv } from "../../env/site";
import type { SyncRequestOutput } from "./definition";

type CapabilityRole = "admin" | "customer" | "public";

const payloadSchema = z.discriminatedUnion("ok", [
  z.object({ ok: z.literal(true), payload: z.string().nullable() }),
  z.object({ ok: z.literal(false) }),
]);
const pieceSchema = z.object({ ok: z.literal(true), piece: z.string() });

/** Prefix for the transaction-local setting of each snapshot piece. */
const SNAPSHOT_PIECE_SETTING_PREFIX = "vibe.peer_capabilities_piece_";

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
  onPiece?: (piece: string) => void,
): Promise<string | null> {
  return new Promise<string | null>((resolve, reject) => {
    const worker = new Worker(
      join(
        getVibeDir(),
        "remote-connection/sync/capabilities-payload.worker.ts",
      ),
      {
        workerData: request,
        env: siteEnv(),
      },
    );
    worker.on("message", (value: z.infer<typeof payloadSchema>) => {
      const piece = pieceSchema.safeParse(value);
      if (piece.success) {
        onPiece?.(piece.data.piece);
        return;
      }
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

/** Validate and encode a peer's snapshot outside the renderer thread, in pieces. */
export async function normalizePeerCapabilities(
  snapshot: SyncRequestOutput["capabilitiesJson"],
): Promise<string[]> {
  const pieces: string[] = [];
  await runCapabilitiesWorker({ kind: "peer", snapshot }, (piece) => {
    pieces.push(piece);
  });
  return pieces;
}

/**
 * Hand a validated snapshot to PostgreSQL piece by piece and return the value
 * for the column. One parameter of 20 MB is copied and sent in one block of
 * the renderer thread; here the thread is free between two pieces. Assemble
 * them once in the writing query, so each piece's write does not copy all of
 * the earlier pieces. The value is only readable in the same transaction.
 */
export async function bindPeerCapabilities(
  tx: DbTransaction,
  pieces: readonly string[],
): Promise<SQL> {
  for (const [index, piece] of pieces.entries()) {
    await tx.execute(
      sql`select set_config(${`${SNAPSHOT_PIECE_SETTING_PREFIX}${index}`}, ${piece}, true) is null`,
    );
  }
  return sql`(
    select string_agg(
      current_setting(${SNAPSHOT_PIECE_SETTING_PREFIX} || piece_index::text),
      '' order by piece_index
    )::jsonb
    from generate_series(0, ${pieces.length - 1}::int) as pieces(piece_index)
  )`;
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
