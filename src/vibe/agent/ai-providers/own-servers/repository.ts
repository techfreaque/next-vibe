import "server-only";

import { randomUUID } from "node:crypto";

import { and, asc, eq, isNull } from "drizzle-orm";
import type { ErrorResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import {
  decryptEnvValue,
  encryptEnvValue,
  loadOrCreateKey,
} from "next-vibe/env/env-crypto";

import {
  OWN_MODEL_PLACES,
  type OwnModelPlace,
} from "../../ai-stream/models-definitions";
import {
  installationModelSettings,
  modelProviderFacts,
  ownModels,
  ownModelServers,
} from "../../models/access/db";
import {
  type InstallationModels,
  NO_INSTALLATION_MODELS,
} from "../../models/access/rules";
import { reloadInstallationModels } from "../../models/access/store.server";
import type {
  OwnServerRemoveResponse,
  OwnServerSaveRequest,
  OwnServerSaveResponse,
  OwnServersResponse,
} from "./definition";
import type { OwnServersT } from "./i18n";
import {
  askServer,
  type ModelAbilities,
  normalizeServerAddress,
  type OwnServerAddress,
  tryModel,
} from "./probe.server";
import type { OwnServer } from "./schema";
import type {
  OwnServerTestRequest,
  OwnServerTestResponse,
} from "./test/definition";

type ServerRow = typeof ownModelServers.$inferSelect;
type ModelRow = typeof ownModels.$inferSelect;

function refuse(message: ReturnType<OwnServersT>): ErrorResponseType {
  return fail({ message, errorType: ErrorResponseTypes.VALIDATION_ERROR });
}

export async function listOwnServers(): Promise<OwnServer[]> {
  const [servers, models] = await Promise.all([
    db.select().from(ownModelServers).orderBy(asc(ownModelServers.createdAt)),
    db.select().from(ownModels).where(isNull(ownModels.removedAt)),
  ]);
  return servers.map((server) => ({
    id: server.id,
    name: server.name,
    baseUrl: server.baseUrl,
    hasKey: server.encryptedKey !== null,
    models: models
      .filter(({ serverId }) => serverId === server.id)
      .map((model) => ({
        id: model.place,
        remoteId: model.remoteId,
        name: model.name,
        contextWindow: model.contextWindow,
        usesTools: model.usesTools,
        readsImages: model.readsImages,
        inputCost: model.inputCost,
        outputCost: model.outputCost,
      }))
      .toSorted((left, right) => left.name.localeCompare(right.name)),
  }));
}

export async function getOwnServers(): Promise<
  ResponseType<OwnServersResponse>
> {
  return success({ servers: await listOwnServers() });
}

async function currentDecisions(): Promise<InstallationModels> {
  return (await reloadInstallationModels()) ?? NO_INSTALLATION_MODELS;
}

async function findServer(id: string): Promise<ServerRow | undefined> {
  const [server] = await db
    .select()
    .from(ownModelServers)
    .where(eq(ownModelServers.id, id));
  return server;
}

/** Address and key to use: a typed key first, else the saved one. */
function connectTo(
  data: { baseUrl: string; apiKey?: string },
  saved: ServerRow | undefined,
  t: OwnServersT,
): ResponseType<OwnServerAddress> {
  const baseUrl = normalizeServerAddress(data.baseUrl);
  if (!baseUrl) {
    return refuse(t("errors.address"));
  }
  // A saved key only goes to the host it was entered for.
  const sameHost =
    saved !== undefined &&
    new URL(saved.baseUrl).origin === new URL(baseUrl).origin;
  return success({
    baseUrl,
    apiKey:
      data.apiKey ||
      (sameHost && saved.encryptedKey
        ? decryptEnvValue(saved.encryptedKey, loadOrCreateKey())
        : null),
  });
}

export async function testOwnServer(
  data: OwnServerTestRequest,
  t: OwnServersT,
): Promise<ResponseType<OwnServerTestResponse>> {
  const saved = data.serverId ? await findServer(data.serverId) : undefined;
  const address = connectTo(data, saved, t);
  if (!address.success) {
    return address;
  }
  const answer = await askServer(address.data, t);
  return answer.success
    ? success({
        address: answer.data.baseUrl,
        offered: answer.data.models.map(({ id, contextWindow }) => ({
          remoteId: id,
          contextWindow,
        })),
      })
    : answer;
}

/**
 * The model new chats start with has to stay. Names it when a change would
 * take it away.
 */
async function lostDefault(
  leaving: readonly ModelRow[],
  t: OwnServersT,
): Promise<ErrorResponseType | null> {
  const [settings] = await db.select().from(installationModelSettings);
  const model = leaving.find(({ place }) => place === settings?.defaults.chat);
  return model ? refuse(t("errors.isDefault", { model: model.name })) : null;
}

/** A free place first: old chats still name the model that held another. */
function freePlaces(rows: readonly ModelRow[]): OwnModelPlace[] {
  const byPlace = new Map(rows.map((row) => [row.place, row]));
  return [
    ...OWN_MODEL_PLACES.filter((place) => !byPlace.has(place)),
    ...OWN_MODEL_PLACES.filter(
      (place) => byPlace.get(place)?.removedAt,
    ).toSorted(
      (left, right) =>
        (byPlace.get(left)?.removedAt?.getTime() ?? 0) -
        (byPlace.get(right)?.removedAt?.getTime() ?? 0),
    ),
  ];
}

export async function saveOwnServer(
  data: OwnServerSaveRequest,
  t: OwnServersT,
): Promise<ResponseType<OwnServerSaveResponse>> {
  const saved = data.serverId ? await findServer(data.serverId) : undefined;
  if (data.serverId && !saved) {
    return fail({
      message: t("errors.noServer"),
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
  }
  const others = await db.select().from(ownModelServers);
  if (
    others.some(
      ({ id, name }) =>
        id !== saved?.id && name.toLowerCase() === data.name.toLowerCase(),
    )
  ) {
    return refuse(t("errors.nameTaken", { name: data.name }));
  }
  const address = connectTo(data, saved, t);
  if (!address.success) {
    return address;
  }
  const answer = await askServer(address.data, t);
  if (!answer.success) {
    return answer;
  }
  const { apiKey } = address.data;
  const { baseUrl, models: offered } = answer.data;

  const rows = await db.select().from(ownModels);
  const current = rows.filter(
    (row) =>
      saved !== undefined &&
      row.serverId === saved.id &&
      row.removedAt === null,
  );
  const wanted = [
    ...new Map(data.models.map((model) => [model.remoteId, model])).values(),
  ];
  const leaving = current.filter(
    ({ remoteId }) => !wanted.some((model) => model.remoteId === remoteId),
  );
  const refusal = await lostDefault(leaving, t);
  if (refusal) {
    return refusal;
  }
  const places = freePlaces(rows);
  const added = wanted.filter(
    ({ remoteId }) => !current.some((row) => row.remoteId === remoteId),
  );
  if (added.length > places.length) {
    return refuse(t("errors.full", { count: OWN_MODEL_PLACES.length }));
  }

  // One after the other: a small server holds one model in memory at a time.
  const abilities = new Map<string, ModelAbilities>();
  for (const model of added) {
    const tried = await tryModel(
      { baseUrl, apiKey },
      { id: model.remoteId, name: model.name ?? model.remoteId },
      t,
    );
    if (!tried.success) {
      return tried;
    }
    abilities.set(model.remoteId, tried.data);
  }

  const serverId = saved?.id ?? randomUUID();
  const server = {
    name: data.name,
    baseUrl,
    encryptedKey: apiKey ? encryptEnvValue(apiKey, loadOrCreateKey()) : null,
    updatedAt: new Date(),
  };
  const newPlaces = added.map((model, index) => ({
    model,
    place: places[index],
  }));
  await db.transaction(async (tx) => {
    await tx
      .insert(ownModelServers)
      .values({ id: serverId, ...server })
      .onConflictDoUpdate({ target: ownModelServers.id, set: server });
    for (const row of leaving) {
      await tx
        .update(ownModels)
        .set({ removedAt: new Date() })
        .where(eq(ownModels.place, row.place));
    }
    for (const model of wanted) {
      const row = current.find(({ remoteId }) => remoteId === model.remoteId);
      const found = abilities.get(model.remoteId);
      const place =
        row?.place ?? newPlaces.find((entry) => entry.model === model)?.place;
      if (!place) {
        continue;
      }
      const values = {
        serverId,
        remoteId: model.remoteId,
        name:
          model.name ??
          row?.name ??
          model.remoteId.split("/").at(-1) ??
          model.remoteId,
        contextWindow:
          model.contextWindow ??
          row?.contextWindow ??
          offered.find(({ id }) => id === model.remoteId)?.contextWindow ??
          32_768,
        usesTools: model.usesTools ?? row?.usesTools ?? found?.usesTools,
        readsImages:
          model.readsImages ?? row?.readsImages ?? found?.readsImages,
        inputCost: model.inputCost ?? 0,
        outputCost: model.outputCost ?? 0,
        removedAt: null,
      };
      await tx
        .insert(ownModels)
        .values({ place, ...values })
        .onConflictDoUpdate({ target: ownModels.place, set: values });
    }
    // Choosing a model here is the approval, where a list is kept.
    const [settings] = await tx
      .select()
      .from(installationModelSettings)
      .for("update");
    if (settings?.approved && newPlaces.length > 0) {
      await tx.update(installationModelSettings).set({
        approved: {
          ...settings.approved,
          ...Object.fromEntries(newPlaces.map(({ place }) => [place, []])),
        },
        revision: randomUUID(),
      });
    }
  });
  const decisions = await currentDecisions();
  const result = (await listOwnServers()).find(({ id }) => id === serverId);
  return result
    ? success({ server: result, decisions })
    : fail({
        message: t("errors.failed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
}

export async function removeOwnServer(
  { serverId }: { serverId: string },
  t: OwnServersT,
): Promise<ResponseType<OwnServerRemoveResponse>> {
  const models = await db
    .select()
    .from(ownModels)
    .where(and(eq(ownModels.serverId, serverId), isNull(ownModels.removedAt)));
  const refusal = await lostDefault(models, t);
  if (refusal) {
    return refusal;
  }
  const removed = await db.transaction(async (tx) => {
    await tx
      .update(ownModels)
      .set({ removedAt: new Date() })
      .where(
        and(eq(ownModels.serverId, serverId), isNull(ownModels.removedAt)),
      );
    await tx
      .delete(modelProviderFacts)
      .where(eq(modelProviderFacts.provider, serverId));
    return await tx
      .delete(ownModelServers)
      .where(eq(ownModelServers.id, serverId))
      .returning({ id: ownModelServers.id });
  });
  if (removed.length === 0) {
    return fail({
      message: t("errors.noServer"),
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
  }
  return success({ removed: true, decisions: await currentDecisions() });
}
