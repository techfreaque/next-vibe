import "server-only";

import { mkdir } from "node:fs/promises";
import { join } from "node:path";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import type { EndpointLogger } from "next-vibe/logger/types";

import { systemMailboxEnv } from "@/messenger/system-mailbox/env";

import { AddressReason, AddressStatus, ColdMode, WaveOutcome } from "./enum";
import { outreachDispatchEnv as env } from "./env";
import type { DispatchT } from "./i18n";
import { dayNumber, type PacingLimits, utcDay, type WaveKind } from "./ledger";
import type { PacingResponse } from "./pacing/definition";
import { tryOutreachSendLock, withOutreachLock } from "./protocol";
import type { SendBatchResponse } from "./send-batch/definition";
import {
  configuredPaths,
  readOptional,
  readState,
  stopFilePaths,
} from "./state";
import { verifyAddress, writeVerificationCache } from "./verification";
import type {
  VerifyRequest,
  VerifyResponse,
} from "./verify-address/definition";
import { runWave, type WaveDeps, type WaveInput } from "./wave";

export class OutreachDispatchRepository {
  private static limits(): PacingLimits {
    return {
      coldCap: env.OUTREACH_DAILY_CAP,
      followupCap: env.OUTREACH_FOLLOWUP_CAP,
      windowDays: env.OUTREACH_BOUNCE_WINDOW_DAYS,
      softPercent: env.OUTREACH_BOUNCE_PCT,
      softMin: env.OUTREACH_BOUNCE_MIN_SENT,
      hardPercent: env.OUTREACH_BOUNCE_HARD_PCT,
      hardMin: env.OUTREACH_BOUNCE_HARD_MIN_SENT,
      unverifiedPercent: env.OUTREACH_UNVERIFIED_BOUNCE_PCT,
      tricklePerWave: env.OUTREACH_TRICKLE_PER_WAVE,
    };
  }

  static async pacing(
    logger: EndpointLogger,
    t: DispatchT,
  ): Promise<ResponseType<PacingResponse>> {
    const paths = configuredPaths();
    if (!paths) {
      return fail({
        message: t("configMissing"),
        errorType: ErrorResponseTypes.NOT_FOUND,
      });
    }
    try {
      const { ledger } = await readState(paths);
      const pacing = ledger.pacing(utcDay(new Date()), this.limits());
      return success({ ...pacing, coldMode: ColdMode[pacing.coldMode] });
    } catch {
      logger.error("Outreach pacing could not read private state");
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async verify(
    data: VerifyRequest,
    logger: EndpointLogger,
    t: DispatchT,
  ): Promise<ResponseType<VerifyResponse>> {
    const paths = configuredPaths();
    const sender = data.live
      ? (systemMailboxEnv.THEA_MAIL_ADDRESS ?? null)
      : null;
    if (!paths || (data.live && !sender)) {
      return fail({
        message: t("configMissing"),
        errorType: ErrorResponseTypes.NOT_FOUND,
      });
    }
    try {
      const now = new Date();
      const state = await readState(paths);
      const holdDate = await readOptional(join(paths.root, "HOLD-MS-UNTIL"));
      const address = data.address.toLowerCase();
      const cachePath = join(paths.root, "verifier", "cache.json");
      const verified = await verifyAddress({
        ...state,
        address,
        now,
        cachePath,
        sender,
        holdMicrosoft: utcDay(now) < (holdDate?.trim() ?? ""),
        fresh: data.live,
      });
      if (data.live) {
        await mkdir(paths.deferred, { recursive: true, mode: 0o700 });
        await withOutreachLock(paths.deferred, () =>
          writeVerificationCache(cachePath, address, now, verified),
        );
      }
      return success({
        status: AddressStatus[verified.status],
        reason: AddressReason[verified.reason],
      });
    } catch {
      logger.error(
        "Outreach address verification could not read private state",
      );
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async send(
    kind: WaveKind,
    data: WaveInput,
    userId: string | undefined,
    locale: CountryLanguage,
    signal: AbortSignal,
    logger: EndpointLogger,
    t: DispatchT,
  ): Promise<ResponseType<SendBatchResponse>> {
    const paths = configuredPaths();
    if (!paths) {
      return fail({
        message: t("configMissing"),
        errorType: ErrorResponseTypes.NOT_FOUND,
      });
    }
    if (
      !stopFilePaths(paths.root, data.stopFile) ||
      (data.strictWindow && !data.scheduled) ||
      (data.overdueFirstTouch &&
        (!data.scheduled ||
          !Number.isFinite(dayNumber(data.overdueFirstTouch))))
    ) {
      return fail({
        message: t("errors.validation.description"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    try {
      const limits = this.limits();
      const preview: WaveDeps = {
        paths,
        limits,
        now: () => new Date(),
        sleep: () => Promise.resolve(),
        sender: null,
        withLock: withOutreachLock,
        trySendLock: tryOutreachSendLock,
        verify: verifyAddress,
        verifyEvidence: () => Promise.resolve(false),
        originalTimes: () => Promise.resolve(null),
        inspect: () => Promise.resolve({ status: "unavailable" }),
        prepare: () => Promise.resolve("mailboxUnavailable"),
      };
      const deps = data.execute
        ? await (
            await import("./mail")
          ).makeWaveDeps(paths, limits, userId, locale, logger)
        : preview;
      if (!deps) {
        return fail({
          message: t("configMissing"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const result = await runWave(kind, data, { ...deps, signal });
      if (!result) {
        return fail({
          message: t("queueMissing"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      if (result.result === "mailboxUnavailable") {
        logger.error(
          "Outreach stopped because mailbox checks were unavailable",
        );
      } else if (result.result === "ledgerUncertain") {
        logger.error(
          "Outreach SMTP accepted delivery but sent log append failed",
        );
      }
      return success({ ...result, result: WaveOutcome[result.result] });
    } catch {
      logger.error("Outreach wave could not complete using private state");
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
