import "server-only";

import { randomUUID } from "node:crypto";

import { eq } from "drizzle-orm";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { audienceRolesInUse } from "next-vibe/identity/roles/audience.server";

import { getEnvAvailability } from "../../availability/env-availability";
import { ApiProvider } from "../models";
import {
  approvalRows,
  currentDefaults,
  defaultCandidate,
  inReadingOrder,
  routeLabel,
  runningProviders,
  runsOnOwnServer,
} from "./approval-list.server";
import { installationModelSettings } from "./db";
import type {
  ApprovedModelsResponse,
  ApprovedModelsSaveRequest,
  ApprovedModelsSaveResponse,
} from "./definition";
import type { ModelAccessT } from "./i18n";
import {
  type ApprovedModels,
  DEFAULT_MODEL_KINDS,
  type InstallationModels,
  NO_INSTALLATION_MODELS,
} from "./rules";
import { reloadInstallationModels } from "./store.server";
import { runsForEverybody } from "./system-picks";

function invalid(message: ReturnType<ModelAccessT>): ErrorResponseType {
  return fail({ message, errorType: ErrorResponseTypes.VALIDATION_ERROR });
}

async function readSettings(): Promise<
  typeof installationModelSettings.$inferSelect | undefined
> {
  const [settings] = await db.select().from(installationModelSettings);
  return settings;
}

async function currentState(): Promise<ApprovedModelsResponse> {
  const [settings, audiences] = await Promise.all([
    readSettings(),
    audienceRolesInUse(),
  ]);
  const availability = await getEnvAvailability();
  const installation =
    availability.installationModels ?? NO_INSTALLATION_MODELS;
  const { approved } = installation;
  const running = currentDefaults();
  return {
    restricted: approved !== null,
    models: inReadingOrder(approvalRows()).flatMap((row) => {
      const providers = runningProviders(row, availability).map((route) =>
        route === ApiProvider.OWN_SERVER
          ? (installation.own.find(({ place }) => place === row.ids[0])
              ?.serverName ?? routeLabel(route))
          : routeLabel(route),
      );
      const id = row.ids.find(
        (candidate) => approved && Object.hasOwn(approved, candidate),
      );
      // A model without a key is only listed when it was approved before.
      return providers.length > 0 || id !== undefined
        ? [
            {
              ids: row.ids,
              name: row.name,
              maker: row.maker,
              kind: row.kind,
              ownServer: runsOnOwnServer(row),
              providers: [...new Set(providers)],
              roles:
                approved === null
                  ? []
                  : id === undefined
                    ? null
                    : [...approved[id]],
            },
          ]
        : [];
    }),
    currentDefaults: DEFAULT_MODEL_KINDS.map((kind) => {
      const model = defaultCandidate(kind, running[kind]);
      return {
        kind,
        modelId: installation.defaults[kind] ?? null,
        running:
          model && runsForEverybody(running[kind], model, availability)
            ? { id: running[kind], name: model.name }
            : null,
      };
    }),
    audiences,
    revision: settings?.revision ?? "initial",
  };
}

export async function getApprovedModels(): Promise<
  ResponseType<ApprovedModelsResponse>
> {
  return success(await currentState());
}

export async function saveApprovedModels(
  data: ApprovedModelsSaveRequest,
  t: ModelAccessT,
): Promise<ResponseType<ApprovedModelsSaveResponse>> {
  const settings = await readSettings();
  // First: it puts a server added a moment ago into the catalog read below.
  const availability = await getEnvAvailability();
  const revision = settings?.revision ?? "initial";
  const conflict = fail({
    message: t("errors.changed"),
    errorType: ErrorResponseTypes.CONFLICT,
  });
  if (data.expectedRevision && data.expectedRevision !== revision) {
    return conflict;
  }
  let approved: ApprovedModels | null = settings?.approved ?? null;
  if (data.onlyApproved === false) {
    approved = null;
  } else if (data.approved) {
    const rows = approvalRows();
    const next: Record<string, ApprovedModels[string]> = {};
    for (const { id, roles } of data.approved) {
      const row = rows.find(({ ids }) => ids.includes(id));
      if (!row) {
        return invalid(t("errors.unknownModel", { model: id }));
      }
      for (const same of row.ids) {
        next[same] = roles;
      }
    }
    approved = next;
  }
  if (data.onlyApproved && approved === null) {
    return invalid(t("errors.nothingApproved"));
  }

  const next: InstallationModels = {
    own: availability.installationModels?.own ?? [],
    approved,
    defaults: {},
  };
  const withNext = { ...availability, installationModels: next };
  const defaults: Partial<
    Record<(typeof DEFAULT_MODEL_KINDS)[number], string>
  > = {};
  for (const kind of DEFAULT_MODEL_KINDS) {
    const asked = data.defaults?.[kind];
    const id = asked === undefined ? settings?.defaults[kind] : asked;
    if (!id) {
      continue;
    }
    const model = defaultCandidate(kind, id);
    if (model && runsForEverybody(id, model, withNext)) {
      defaults[kind] = id;
    } else if (asked) {
      return invalid(
        t("errors.defaultNotApproved", { model: model?.name ?? id }),
      );
    }
  }
  if (approved !== null) {
    const id = defaults.chat ?? currentDefaults().chat;
    if (!runsForEverybody(id, defaultCandidate("chat", id), withNext)) {
      return invalid(t("errors.chatDefaultNeeded"));
    }
  }

  const values = { approved, defaults, revision: randomUUID() };
  const written = settings
    ? await db
        .update(installationModelSettings)
        .set(values)
        .where(eq(installationModelSettings.revision, settings.revision))
        .returning({ revision: installationModelSettings.revision })
    : await db
        .insert(installationModelSettings)
        .values(values)
        .onConflictDoNothing()
        .returning({ revision: installationModelSettings.revision });
  if (written.length === 0) {
    return conflict;
  }
  const decisions = (await reloadInstallationModels()) ?? next;
  return success({ ...(await currentState()), decisions });
}
