import "server-only";

import type {
  EnclosingCall,
  PeerMediaDispatch,
  ToolExecutionContext,
} from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
} from "next-vibe/core/route/response.schema";
import type { WidgetData } from "next-vibe/core/utils/json";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { AcceptSignals } from "next-vibe/execute-tool/repository/accept-signals";
import { toolCancelledResult } from "next-vibe/execute-tool/tool-cancel";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import type { ApiProvider } from "../../../models/models";
import type { MediaCallScope } from "../../shared/media-call-scope";
import { scopedTranslation } from "../i18n";
import { mediaJobRoutes } from "../recover-job/repository";
import {
  canRetrieveMediaJob,
  type MediaJobKind,
} from "../recover-job/retrieve";
import { type MediaCallReservation } from "./db";
import { peerMediaJobs } from "./db";
import { PeerMediaJobsRepository } from "./peer-repository";

export class PeerMediaCall implements MediaCallScope {
  private readonly id = crypto.randomUUID();
  private quote?: Parameters<MediaCallScope["quoted"]>[0];
  private reservation?: MediaCallReservation;
  private releaseHold?: Parameters<MediaCallScope["reserved"]>[1];
  private write = Promise.resolve();
  private stored = false;
  private readonly stopped = Promise.withResolvers<null>();
  private readonly released = Promise.withResolvers<null>();

  constructor(
    private readonly params: {
      kind: MediaJobKind;
      user: JwtPrivatePayloadType;
      locale: CountryLanguage;
      logger: EndpointLogger;
      enclosingCall: EnclosingCall;
      dispatch: PeerMediaDispatch;
      toolExecutionContext: ToolExecutionContext;
      connectionId: string;
    },
  ) {}

  get toolExecutionContext(): ToolExecutionContext {
    return this.params.toolExecutionContext;
  }

  order(): boolean {
    if (this.toolExecutionContext.abortSignal.aborted) {
      this.stopped.resolve(null);
      return false;
    }
    return true;
  }

  quoted(quote: Parameters<MediaCallScope["quoted"]>[0]): void {
    this.quote = quote;
  }

  reserved(
    reservation: MediaCallReservation,
    release: Parameters<MediaCallScope["reserved"]>[1],
  ): void {
    this.reservation = reservation;
    this.releaseHold = release;
  }

  accepted(providerJobId: string, apiProvider?: ApiProvider): Promise<void> {
    this.write = this.write
      .then(async () => {
        const offer = this.quote;
        const model = offer?.modelId;
        const { kind, user, locale, logger, dispatch, connectionId } =
          this.params;
        if (this.stored || !apiProvider || !providerJobId || !model || !offer) {
          return undefined;
        }
        const route = mediaJobRoutes(kind, model).find(
          (candidate) =>
            candidate.apiProvider === apiProvider &&
            canRetrieveMediaJob(kind, candidate),
        );
        if (!route) {
          return undefined;
        }
        const [stored] = await db
          .insert(peerMediaJobs)
          .values({
            id: this.id,
            userId: user.id,
            requester: dispatch.requester,
            callId: dispatch.callId,
            kind,
            providerJobId,
            receipt: {
              model,
              route,
              credits: offer.credits,
              reservation: this.reservation,
              locale,
              connectionId,
              signalId: dispatch.signalId,
            },
          })
          .onConflictDoNothing()
          .returning({ id: peerMediaJobs.id });
        if (stored) {
          this.stored = true;
          AcceptSignals.deliver(
            {
              signalId: dispatch.signalId,
              messageId: this.id,
              mediaCallId: dispatch.callId,
            },
            user,
            logger,
            dispatch.requester,
          );
        }
        return undefined;
      })
      .catch((error: Error) => {
        this.params.logger.error(
          "[MediaStudio] Could not store connected media job",
          {
            callId: this.params.dispatch.callId,
            error: parseError(error).message,
          },
        );
      });
    return this.write;
  }

  async betweenPolls(): Promise<void> {
    await this.write;
    if (this.stored) {
      this.params.dispatch.handedOver();
      this.params.enclosingCall.handedOver = true;
      this.released.resolve(null);
      await new Promise<never>(() => {
        // The provider receipt now belongs to the worker.
      });
    }
  }

  async claimDelivery(): Promise<boolean> {
    await this.betweenPolls();
    // The caller's chat stopped and has no receipt: it shows a cancelled call
    // and takes no result, so nothing may be charged for one.
    return !this.toolExecutionContext.abortSignal.aborted;
  }

  async run<T extends WidgetData>(
    generate: () => Promise<ResponseType<T>>,
  ): Promise<ResponseType<T>> {
    const result = await Promise.race([
      generate(),
      this.released.promise,
      this.stopped.promise.then(async () => {
        await this.releaseHold?.();
        return toolCancelledResult(this.params.locale);
      }),
    ]);
    await this.write;
    if (result && !this.stored) {
      return result;
    }
    this.params.dispatch.handedOver();
    this.params.enclosingCall.handedOver = true;
    await this.releaseHold?.(true);
    PeerMediaJobsRepository.wake(this.id, this.params.logger);
    const { t } = scopedTranslation.scopedT(this.params.locale);
    return fail({
      message: t("runContinues"),
      errorType: ErrorResponseTypes.STILL_RUNNING,
      expected: true,
    });
  }
}
