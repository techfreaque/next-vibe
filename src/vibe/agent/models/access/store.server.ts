import "server-only";

import { eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { decryptEnvValue, loadOrCreateKey } from "next-vibe/env/env-crypto";
import { createEndpointLogger } from "next-vibe/logger/server";

import { db } from "../../../database";
import { installationModelSettings, ownModels, ownModelServers } from "./db";
import type { InstallationModels } from "./rules";

/** Other nodes and processes take over a change within this time. */
const REFRESH_INTERVAL_MS = 15_000;

export interface OwnModelConnection {
  serverName: string;
  baseUrl: string;
  /** What the server calls the model. */
  remoteId: string;
  apiKey: string | null;
}

interface InstallationModelsCache {
  value: InstallationModels | undefined;
  fingerprint: string;
  connections: ReadonlyMap<string, OwnModelConnection>;
  refreshAfter: number;
  refresh: Promise<void> | undefined;
}

declare global {
  // eslint-disable-next-line no-var
  var __vibeInstallationModelsCache: InstallationModelsCache | undefined;
}

const cache = (globalThis.__vibeInstallationModelsCache ??= {
  value: undefined,
  fingerprint: "",
  connections: new Map(),
  refreshAfter: 0,
  refresh: undefined,
});

async function load(): Promise<void> {
  const [[settings], rows] = await Promise.all([
    db.select().from(installationModelSettings),
    db
      .select({ model: ownModels, server: ownModelServers })
      .from(ownModels)
      .leftJoin(ownModelServers, eq(ownModels.serverId, ownModelServers.id))
      .orderBy(ownModels.place),
  ]);
  const value: InstallationModels | undefined =
    settings || rows.length > 0
      ? {
          approved: settings?.approved ?? null,
          defaults: settings?.defaults ?? {},
          own: rows.map(({ model, server }) => ({
            place: model.place,
            remoteId: model.remoteId,
            name: model.name,
            serverName: server?.name ?? "",
            contextWindow: model.contextWindow,
            readsImages: model.readsImages,
            usesTools: model.usesTools,
            inputCost: model.inputCost,
            outputCost: model.outputCost,
            removed: model.removedAt !== null || server === null,
          })),
        }
      : undefined;
  const connections = new Map<string, OwnModelConnection>();
  const key = rows.some(({ server }) => server?.encryptedKey)
    ? loadOrCreateKey()
    : null;
  for (const { model, server } of rows) {
    if (server) {
      connections.set(model.place, {
        serverName: server.name,
        baseUrl: server.baseUrl,
        remoteId: model.remoteId,
        apiKey:
          server.encryptedKey && key
            ? decryptEnvValue(server.encryptedKey, key)
            : null,
      });
    }
  }
  // The same object while nothing changed: readers compare by identity.
  const fingerprint = JSON.stringify(value ?? null);
  if (fingerprint !== cache.fingerprint) {
    cache.value = value;
    cache.fingerprint = fingerprint;
  }
  cache.connections = connections;
}

async function refresh(): Promise<void> {
  try {
    await load();
  } catch (error) {
    // The last known decisions stay in force: forgetting them would approve
    // every model.
    createEndpointLogger(false, defaultLocale).error(
      "[Installation models] Could not read the approved models",
      error instanceof Error ? error : String(error),
    );
  } finally {
    cache.refreshAfter = Date.now() + REFRESH_INTERVAL_MS;
    cache.refresh = undefined;
  }
}

/** The current model decisions, or undefined where nothing was decided. */
export async function readInstallationModels(): Promise<
  InstallationModels | undefined
> {
  if (Date.now() >= cache.refreshAfter) {
    cache.refresh ??= refresh();
    await cache.refresh;
  }
  return cache.value;
}

/** Call after every write, so the next request on this node sees it. */
export async function reloadInstallationModels(): Promise<
  InstallationModels | undefined
> {
  await cache.refresh;
  await load();
  cache.refreshAfter = Date.now() + REFRESH_INTERVAL_MS;
  return cache.value;
}

/** Address and key of the server behind a model, for the request itself. */
export function ownModelConnection(
  place: string,
): OwnModelConnection | undefined {
  return cache.connections.get(place);
}
