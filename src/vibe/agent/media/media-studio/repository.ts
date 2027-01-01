import "server-only";

import { and, eq, inArray } from "drizzle-orm";
import type { CreateKind } from "next-vibe/agent/media/media-studio/create-kinds";
import { scopedTranslation } from "next-vibe/agent/media/media-studio/i18n";
import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
} from "next-vibe/core/route/response.schema";
import { persistRunHeartbeat } from "next-vibe/core/run-liveness";
import type { WidgetData } from "next-vibe/core/utils/json";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db, trackPendingDbWork } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { holdInFlightRequest } from "next-vibe/platforms/web/in-flight-requests";
import { createEndpointEmitter } from "next-vibe/realtime/core/emitter";

import { syncListedSource } from "../../cortex/embeddings/sync-listed";
import type { ApiProvider } from "../../models/models";
import { withMediaCall } from "../shared/media-call-scope";
import {
  type MediaProviderAnswer,
  observeMediaProviderAnswers,
} from "../shared/media-request-trace";
import {
  pendingVideoJobId,
  withPendingVideoJob,
} from "../video-generation/providers/pending-job";
import { LiveMediaCall } from "./call-jobs/live-call";
import { PeerMediaCall } from "./call-jobs/peer-call";
import { studioGenerations } from "./db";
import historyDefinitions from "./history/definition";
import { mediaJobKind } from "./recover-job/repository";
import type { StudioSettings } from "./settings";
import { moveSlowCallToBackground, onSlowMediaJob } from "./slow-job";

export type StudioProgress = (status: "running" | "saving") => Promise<void>;
export type ProviderJobIdRecorder = (
  providerJobId: string,
  apiProvider?: ApiProvider,
) => void | Promise<void>;

export interface StudioRunCallbacks {
  /**
   * The context to generate under. Its abort signal ends the work only while
   * it can still be called off (call-jobs/live-call).
   */
  toolExecutionContext?: ToolExecutionContext;
  progress?: StudioProgress;
  recordProviderJobId?: ProviderJobIdRecorder;
  /** The charge of a result that is delivered before its price is known (null = not billed). */
  recordLateCredits?: (credits: Promise<number | null>) => void;
}

interface MediaOutput {
  imageUrl?: string;
  videoUrl?: string;
  audioUrl?: string;
  response?: { text: string };
  creditCost?: number;
  modelUsed?: string;
}

interface StudioRunParams<T extends MediaOutput & WidgetData> {
  save: boolean | undefined;
  user: JwtPayloadType;
  kind: CreateKind;
  model: string | undefined;
  title: string;
  /** Form values to prefill "Run again" with (see settings.ts). */
  settings: StudioSettings;
  locale: CountryLanguage;
  logger: EndpointLogger;
  /**
   * Its requestId (x-request-id of the browser call) is stored so a client
   * that lost the response finds its run.
   */
  toolExecutionContext: ToolExecutionContext;
  generate: (callbacks: StudioRunCallbacks) => Promise<ResponseType<T>>;
}

interface StudioRunOwner {
  id: string;
  created: boolean;
}

export class MediaStudioRepository {
  /** Only Studio submissions opt in. Chat, incognito and API calls retain their own storage rules. */
  static async run<T extends MediaOutput & WidgetData>(
    params: StudioRunParams<T>,
  ): Promise<ResponseType<T>> {
    const { kind, model, locale, logger, user, toolExecutionContext } = params;
    let providerJobId: string | null = null;
    let apiProvider: ApiProvider | null = null;
    let lastProviderAnswer: MediaProviderAnswer | null = null;
    const generate = (
      callbacks: StudioRunCallbacks,
    ): Promise<ResponseType<T>> =>
      observeMediaProviderAnswers(
        (answer) => {
          lastProviderAnswer = answer;
        },
        () =>
          params.generate({
            ...callbacks,
            recordProviderJobId: (jobId, provider) => {
              providerJobId = jobId;
              apiProvider = provider ?? null;
              return callbacks.recordProviderJobId?.(jobId, provider);
            },
          }),
      );
    const released = Promise.withResolvers<null>();
    const stop = onSlowMediaJob(kind, () => {
      // The ModelsLab image client writes its own slow-job row.
      if (kind !== "image") {
        logger.warn("[MediaStudio] Provider job slow", {
          kind,
          model: model ?? null,
          apiProvider,
          providerJobId,
          lastProviderAnswer: lastProviderAnswer ?? { state: "unknown" },
          requestId: toolExecutionContext.requestId ?? null,
          saveToStudio: params.save === true,
        });
      }
      if (params.save) {
        released.resolve(null);
      } else if (!toolExecutionContext.abortSignal.aborted) {
        // A stopped turn must not be woken by it (call-jobs/live-call).
        moveSlowCallToBackground({ toolExecutionContext, user, logger });
      }
    });
    if (!params.save) {
      const { enclosingCall, peerMediaDispatch, remoteConnectionId } =
        toolExecutionContext;
      const mediaKind = mediaJobKind(kind);
      const call =
        mediaKind &&
        !user.isPublic &&
        enclosingCall &&
        peerMediaDispatch &&
        remoteConnectionId
          ? new PeerMediaCall({
              kind: mediaKind,
              user,
              locale,
              logger,
              enclosingCall,
              dispatch: peerMediaDispatch,
              toolExecutionContext,
              connectionId: remoteConnectionId,
            })
          : new LiveMediaCall(params);
      try {
        return await withMediaCall(call, () =>
          call.run(() =>
            generate({
              toolExecutionContext: call.toolExecutionContext,
              recordProviderJobId: (jobId, provider) =>
                call.accepted(jobId, provider),
            }),
          ),
        );
      } finally {
        stop();
      }
    }
    // The browser is let go once the provider job is slow; the run itself goes
    // on, saves its result to the history and bills once, on delivery.
    const endHold = holdInFlightRequest();
    const owner: StudioRunOwner = { id: crypto.randomUUID(), created: false };
    const stopHeartbeat = persistRunHeartbeat(
      async (at) => {
        if (!owner.created) {
          return;
        }
        await db
          .update(studioGenerations)
          .set({ heartbeatAt: at })
          .where(
            and(
              eq(studioGenerations.id, owner.id),
              inArray(studioGenerations.status, [
                "queued",
                "running",
                "saving",
              ]),
            ),
          );
      },
      (error) => {
        logger.error("[MediaStudio] Owner heartbeat failed", {
          id: owner.id,
          error: parseError(error).message,
        });
      },
    );
    const settled = MediaStudioRepository.runSaved(
      {
        ...params,
        generate,
      },
      owner,
    ).finally(() => {
      stop();
      stopHeartbeat();
      endHold();
    });
    const result = await Promise.race([settled, released.promise]);
    if (result) {
      return result;
    }
    void settled.catch((error: Error) => {
      logger.error("Studio run failed after its answer", parseError(error));
    });
    const { t } = scopedTranslation.scopedT(locale);
    return fail({
      message: t("runContinues"),
      errorType: ErrorResponseTypes.STILL_RUNNING,
      expected: true,
    });
  }

  private static async runSaved<T extends MediaOutput & WidgetData>(
    params: StudioRunParams<T>,
    owner: StudioRunOwner,
  ): Promise<ResponseType<T>> {
    const { user, kind, model, title, settings, locale, logger } = params;
    const { toolExecutionContext } = params;
    const { requestId } = toolExecutionContext;
    const { t } = scopedTranslation.scopedT(locale);
    const { id } = owner;
    type Row = Partial<typeof studioGenerations.$inferInsert>;
    // The row is written once the run gets past its checks (first progress
    // or the final result): a refusal (no credits, no consent) never shows
    // up as a card, and nothing has to be deleted again.
    let recordedProviderJobId: string | undefined;
    let pendingReceiptWrite = Promise.resolve();
    const save = async (values: Row): Promise<void> => {
      if (owner.created) {
        await db
          .update(studioGenerations)
          .set(values)
          .where(eq(studioGenerations.id, id));
        return;
      }
      await db.insert(studioGenerations).values({
        id,
        kind,
        model: model ?? "",
        title: title.trim().slice(0, 160),
        settings,
        status: "running",
        heartbeatAt: new Date(),
        providerJobId: recordedProviderJobId ?? null,
        clientRequestId: requestId ?? null,
        userId: user.isPublic ? null : user.id,
        leadId: user.isPublic ? user.leadId : null,
        ...values,
      });
      owner.created = true;
    };
    const notifyHistory = (): void => {
      for (const historyKind of [kind, undefined]) {
        createEndpointEmitter(historyDefinitions.GET, logger, user, {
          requestData: { kind: historyKind },
        })("generation-changed");
      }
    };
    const progress: StudioProgress = async (status) => {
      const firstProgress = !owner.created;
      try {
        await save({ status });
        if (firstProgress) {
          notifyHistory();
        }
      } catch (error) {
        logger.warn("Could not update Studio progress", {
          id,
          error: parseError(error).message,
        });
      }
    };
    const recordProviderJobId: ProviderJobIdRecorder = (providerJobId) => {
      const trimmed = providerJobId.trim();
      if (!trimmed) {
        return undefined;
      }
      recordedProviderJobId = trimmed;
      if (owner.created) {
        pendingReceiptWrite = pendingReceiptWrite
          .then(() => save({ providerJobId: trimmed }))
          .catch((error: Error) => {
            logger.warn("Could not record Studio provider job ID", {
              id,
              error: error.message,
            });
          });
        return pendingReceiptWrite;
      }
      return undefined;
    };
    const late: { credits?: Promise<number | null> } = {};
    const result = await params
      .generate({
        progress,
        recordProviderJobId,
        recordLateCredits: (credits) => {
          late.credits = credits;
        },
      })
      .catch((error: Error) => {
        logger.error("Studio generation failed", parseError(error));
        return fail({
          message: t("failed"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      });
    // Finish acceptance writes before replacing the receipt with the polling
    // ID or deleting a refused generation.
    await pendingReceiptWrite;
    if (
      !owner.created &&
      !result.success &&
      result.errorType.errorCode === ErrorResponseTypes.CONFLICT.errorCode
    ) {
      return result;
    }
    const refused = result.success
      ? result.isErrorResponse === true
      : result.errorType.errorCode ===
          ErrorResponseTypes.PAYMENT_REQUIRED.errorCode ||
        result.errorType.errorCode === ErrorResponseTypes.FORBIDDEN.errorCode;
    if (refused) {
      if (owner.created) {
        await db
          .delete(studioGenerations)
          .where(eq(studioGenerations.id, id))
          .then(notifyHistory)
          .catch((error: Error) => {
            logger.warn("Could not drop refused Studio generation", {
              id,
              error: error.message,
            });
          });
      }
      return result;
    }
    const pendingJobId =
      kind === "video" && !result.success
        ? pendingVideoJobId(result)
        : undefined;
    const finalProviderJobId = pendingJobId ?? recordedProviderJobId;
    // A bookkeeping error after billing must not turn a delivered result into a retry.
    const saved = await save(
      result.success
        ? {
            status: "completed",
            model: result.data.modelUsed ?? model ?? "",
            url:
              result.data.imageUrl ??
              result.data.videoUrl ??
              result.data.audioUrl ??
              null,
            transcript: result.data.response?.text ?? null,
            credits: result.data.creditCost ?? null,
            ...(finalProviderJobId
              ? { providerJobId: finalProviderJobId }
              : {}),
          }
        : {
            status: pendingJobId ? "running" : "failed",
            ...(finalProviderJobId
              ? { providerJobId: finalProviderJobId }
              : {}),
          },
    )
      .then(() => {
        notifyHistory();
        return true;
      })
      .catch((error: Error) => {
        logger.error("Could not save Studio result", {
          id,
          error: parseError(error).message,
        });
        return false;
      });
    if (kind === "video" && result.success && saved && !user.isPublic) {
      // Studio videos are listed under /gens, so search finds them too.
      trackPendingDbWork(
        syncListedSource(
          { userId: user.id, root: "/gens", ids: [id] },
          { toolExecutionContext, logger },
        ),
      );
    }
    if (late.credits && result.success && saved) {
      void late.credits
        .then(async (credits) => {
          if (credits !== null) {
            await save({ credits });
            notifyHistory();
          }
          return undefined;
        })
        .catch((error: Error) => {
          logger.error("Could not save the credits of a Studio result", {
            id,
            error: parseError(error).message,
          });
        });
    }
    if (pendingJobId && saved && !result.success) {
      return withPendingVideoJob(
        fail({
          message: t("videoStillProcessing"),
          errorType: result.errorType,
        }),
        pendingJobId,
      );
    }
    return result;
  }
}
