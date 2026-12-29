/**
 * Recover a Studio generation whose provider job finished after we gave up.
 *
 * Asks each route of the generation's model for the stored provider job,
 * stores a ready output exactly like a live completion, marks the generation
 * completed (free: credits 0, the user already saw a failure), records who
 * recovered it and when, and refreshes the owner's Studio history.
 */

import "server-only";

import { and, eq, ne } from "drizzle-orm";
import type { CreateKind } from "next-vibe/agent/media/media-studio/create-kinds";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type {
  JwtPayloadType,
  JwtPrivatePayloadType,
} from "next-vibe/identity/auth/types";
import { accountLeadOrder, userLeadLinks } from "next-vibe/identity/lead/db";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import type { EndpointLogger } from "next-vibe/logger/types";
import { createEndpointEmitter } from "next-vibe/realtime/core/emitter";
import { z } from "zod";

import { getStorageAdapter } from "../../../chat/storage";
import {
  getImageGenModelDefinition,
  ImageGenModelId,
} from "../../image-generation/models";
import {
  musicGenModelDefinitions,
  MusicGenModelId,
} from "../../music-generation/models";
import {
  SoundEffectModelId,
  soundEffectModels,
} from "../../sound-effects/models";
import {
  videoGenModelDefinitions,
  VideoGenModelId,
} from "../../video-generation/models";
import { studioGenerations } from "../db";
import historyDefinitions from "../history/definition";
import type {
  RecoverMediaJobRequest,
  RecoverMediaJobResponse,
} from "./definition";
import type { RecoverMediaJobT } from "./i18n";
import {
  type MediaJobKind,
  type MediaJobRoute,
  releaseMediaJob,
  retrieveMediaJob,
} from "./retrieve";

type FetchImpl = typeof globalThis.fetch;

/** Every route of a Studio model, in the catalog's order. */
export function mediaJobRoutes(
  kind: MediaJobKind,
  model: string,
): MediaJobRoute[] {
  if (kind === "image") {
    const id = z.enum(ImageGenModelId).safeParse(model);
    return id.success
      ? (getImageGenModelDefinition(id.data)?.providers ?? [])
      : [];
  }
  if (kind === "video") {
    const id = z.enum(VideoGenModelId).safeParse(model);
    return id.success ? videoGenModelDefinitions[id.data].providers : [];
  }
  if (kind === "music") {
    const id = z.enum(MusicGenModelId).safeParse(model);
    return id.success ? musicGenModelDefinitions[id.data].providers : [];
  }
  const id = z.enum(SoundEffectModelId).safeParse(model);
  return id.success ? [soundEffectModels[id.data]] : [];
}

export function mediaJobKind(kind: string): MediaJobKind | null {
  return kind === "image" ||
    kind === "video" ||
    kind === "music" ||
    kind === "sound"
    ? kind
    : null;
}

export function mediaFileExtension(
  mimeType: string,
  kind: MediaJobKind,
): string {
  const subtype = mimeType.split("/")[1]?.split("+")[0];
  if (subtype && /^[a-z0-9]{2,5}$/.test(subtype)) {
    return subtype === "mpeg" ? "mp3" : subtype;
  }
  return kind === "image" ? "png" : kind === "video" ? "mp4" : "mp3";
}

async function ownerPayload(row: {
  userId: string | null;
  leadId: string | null;
}): Promise<JwtPayloadType | null> {
  if (row.userId) {
    const [link] = await db
      .select({ leadId: userLeadLinks.leadId })
      .from(userLeadLinks)
      .where(eq(userLeadLinks.userId, row.userId))
      .orderBy(...accountLeadOrder)
      .limit(1);
    const owner: JwtPrivatePayloadType = {
      id: row.userId,
      // The history channel is keyed by the user id; the lead only fills the type.
      leadId: link?.leadId ?? row.userId,
      isPublic: false,
      roles: [],
    };
    return owner;
  }
  if (row.leadId) {
    return {
      isPublic: true,
      leadId: row.leadId,
      roles: [UserPermissionRole.PUBLIC],
    };
  }
  return null;
}

export type StudioGenerationRow = typeof studioGenerations.$inferSelect;
export type RecoverAttempt = RecoverMediaJobResponse["attempts"][number];

export interface StudioRecoveryResult {
  recovered: boolean;
  url: string | null;
  bytes: number | null;
  attempts: RecoverAttempt[];
  terminalFailure: boolean;
}

/** Refresh the owner's Studio history (open tabs refetch). */
export async function notifyStudioOwner(
  row: StudioGenerationRow,
  kind: CreateKind,
  logger: EndpointLogger,
): Promise<void> {
  const owner = await ownerPayload(row);
  if (!owner) {
    return;
  }
  for (const historyKind of [kind, undefined]) {
    createEndpointEmitter(historyDefinitions.GET, logger, owner, {
      requestData: { kind: historyKind },
    })("generation-changed");
  }
}

/**
 * Ask every catalog route for the row's provider job. A ready file is stored
 * like a live run and the row turns completed with credits 0 (free: no debit
 * was ever written for it). The update only lands on a row that is not
 * completed yet, so a live run finishing at the same moment wins.
 */
export async function recoverStudioGeneration(params: {
  row: StudioGenerationRow;
  kind: MediaJobKind;
  providerJobId: string;
  recoveredBy: string | null;
  logger: EndpointLogger;
  fetchImpl: FetchImpl;
}): Promise<StudioRecoveryResult> {
  const { row, kind, providerJobId, recoveredBy, logger, fetchImpl } = params;
  const attempts: RecoverAttempt[] = [];
  let terminalFailure = false;
  for (const route of mediaJobRoutes(kind, row.model)) {
    const result = await retrieveMediaJob({
      kind,
      route,
      providerJobId,
      fetchImpl,
    }).catch((error: Error) => ({
      state: "failed" as const,
      detail: parseError(error).message.slice(0, 200),
    }));
    if (!result) {
      attempts.push({
        provider: route.apiProvider,
        state: "noRetriever",
        detail: null,
      });
      continue;
    }
    if (result.state !== "ready") {
      if (result.state === "failed" && "terminal" in result) {
        terminalFailure ||= result.terminal === true;
      }
      attempts.push({
        provider: route.apiProvider,
        state: result.state,
        detail: result.detail,
      });
      continue;
    }

    const ext = mediaFileExtension(result.mimeType, kind);
    const storage = getStorageAdapter();
    const stored = await storage.uploadFile(result.bytes, {
      filename: `generated-${kind}-${Date.now()}.${ext}`,
      mimeType: result.mimeType,
      // A Studio run has no chat thread: same random namespace as a live run.
      threadId: crypto.randomUUID(),
      userId: row.userId ?? undefined,
      leadId: row.userId ? undefined : (row.leadId ?? undefined),
    });
    const [completed] = await db
      .update(studioGenerations)
      .set({
        status: "completed",
        url: stored.url,
        // Delivered free: the user was told it failed and was not charged.
        credits: 0,
        recoveredAt: new Date(),
        recoveredBy,
      })
      .where(
        and(
          eq(studioGenerations.id, row.id),
          eq(studioGenerations.providerJobId, providerJobId),
          ne(studioGenerations.status, "completed"),
        ),
      )
      .returning({ id: studioGenerations.id });
    if (!completed) {
      await storage
        .deleteFile(stored.fileId, stored.metadata.threadId)
        .catch((error: Error) => {
          logger.error(
            "[MediaStudio] Could not discard an unclaimed recovery file",
            {
              generationId: row.id,
              providerJobId,
              error: parseError(error).message,
            },
          );
        });
      break;
    }
    const released = await releaseMediaJob({
      kind,
      route,
      providerJobId,
      fetchImpl,
    }).catch(() => false);
    attempts.push({
      provider: route.apiProvider,
      state: "ready",
      detail: null,
    });
    logger.info("[MediaStudio] Recovered a finished provider job", {
      generationId: row.id,
      kind,
      model: row.model,
      provider: route.apiProvider,
      providerJobId,
      bytes: result.bytes.length,
      providerCopyReleased: released,
      recoveredBy,
    });
    if (!released) {
      logger.error("[MediaStudio] Provider copy of a recovered job kept", {
        generationId: row.id,
        provider: route.apiProvider,
        providerJobId,
      });
    }
    await notifyStudioOwner(row, kind, logger);
    return {
      recovered: true,
      url: stored.url,
      bytes: result.bytes.length,
      attempts,
      terminalFailure: false,
    };
  }
  return {
    recovered: false,
    url: null,
    bytes: null,
    attempts,
    terminalFailure,
  };
}

export class RecoverMediaJobRepository {
  static async recover(params: {
    data: RecoverMediaJobRequest;
    user: JwtPayloadType;
    logger: EndpointLogger;
    t: RecoverMediaJobT;
    fetchImpl?: FetchImpl;
  }): Promise<ResponseType<RecoverMediaJobResponse>> {
    const { data, user, logger, t } = params;
    const [row] = await db
      .select()
      .from(studioGenerations)
      .where(eq(studioGenerations.id, data.generationId))
      .limit(1);
    if (!row) {
      return fail({
        message: t("errors.notFound.description"),
        errorType: ErrorResponseTypes.NOT_FOUND,
      });
    }
    const kind = mediaJobKind(row.kind);
    if (!kind) {
      return fail({
        message: t("errors.unsupportedKind.description"),
        errorType: ErrorResponseTypes.BAD_REQUEST,
      });
    }
    if (row.status === "completed") {
      return fail({
        message: t("errors.alreadyCompleted.description"),
        errorType: ErrorResponseTypes.CONFLICT,
      });
    }
    if (!row.providerJobId) {
      return fail({
        message: t("errors.noProviderJob.description"),
        errorType: ErrorResponseTypes.BAD_REQUEST,
      });
    }
    const result = await recoverStudioGeneration({
      row,
      kind,
      providerJobId: row.providerJobId,
      recoveredBy: user.isPublic ? null : user.id,
      logger,
      fetchImpl: params.fetchImpl ?? globalThis.fetch,
    });
    const { recovered, url, bytes, attempts } = result;
    return success({
      generationIdEcho: row.id,
      recovered,
      url,
      bytes,
      attempts,
    });
  }
}
