/**
 * Lifecycle endpoint repository - thin ResponseType wrappers over engine.ts.
 */

import "server-only";

import { DrizzleQueryError } from "drizzle-orm";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { databaseFailureDiagnostics } from "next-vibe/database/error-diagnostics";
import type { EndpointLogger } from "next-vibe/logger/types";
import { DatabaseError } from "pg";

import type {
  LifecycleBackfillPostRequestOutput,
  LifecycleBackfillPostResponseOutput,
} from "./backfill/definition";
import {
  getOverview,
  getSettings,
  runBackfill,
  runLifecycle,
  updateSettings,
} from "./engine";
import { exitAllForEmail } from "./engine";
import { LifecycleExitReason } from "./enum";
import type { LifecycleT } from "./i18n";
import type { LifecycleOverviewGetResponseOutput } from "./overview/definition";
import type {
  LifecycleRunPostRequestOutput,
  LifecycleRunPostResponseOutput,
} from "./run/definition";
import type {
  LifecycleSettingsPostRequestOutput,
  LifecycleSettingsPostResponseOutput,
} from "./settings/definition";
import { normalizeEmail } from "./snapshots";

export class LifecycleRepository {
  private static logFailure(
    logger: EndpointLogger,
    operation: string,
    error: Error,
  ): void {
    if (error instanceof DrizzleQueryError || error instanceof DatabaseError) {
      logger.error(operation, databaseFailureDiagnostics(error));
      return;
    }
    logger.error(operation, error);
  }

  static async run(
    data: LifecycleRunPostRequestOutput,
    logger: EndpointLogger,
    t: LifecycleT,
  ): Promise<ResponseType<LifecycleRunPostResponseOutput>> {
    try {
      const settings = await getSettings();
      // Pass 1: the signup series (day 1 / 3 / 7 for unpaid signups).
      const signup = await runLifecycle({
        dryRun: data.dryRun,
        logger,
        settings,
        signupOnly: true,
      });
      // Pass 2: every other journey plus billing notices, inside what is
      // left of the per-run send budget.
      const budgetLeft = settings.maxSendsPerRun - signup.sent - signup.failed;
      if (budgetLeft <= 0) {
        return success(signup);
      }
      const journeys = await runLifecycle({
        dryRun: data.dryRun,
        logger,
        settings: { ...settings, maxSendsPerRun: budgetLeft },
        journeysOnly: true,
      });
      return success({
        paused: signup.paused,
        enrolled: signup.enrolled + journeys.enrolled,
        sent: signup.sent + journeys.sent,
        exited: signup.exited + journeys.exited,
        deferred: signup.deferred + journeys.deferred,
        failed: signup.failed + journeys.failed,
      });
    } catch (error) {
      this.logFailure(
        logger,
        "lifecycle.run.failed",
        error instanceof Error ? error : parseError(error),
      );
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async overview(
    logger: EndpointLogger,
    t: LifecycleT,
  ): Promise<ResponseType<LifecycleOverviewGetResponseOutput>> {
    try {
      const { settings, journeys } = await getOverview(new Date());
      return success({ ...settings, journeys });
    } catch (error) {
      this.logFailure(
        logger,
        "lifecycle.overview.failed",
        error instanceof Error ? error : parseError(error),
      );
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async settings(
    data: LifecycleSettingsPostRequestOutput,
    logger: EndpointLogger,
    t: LifecycleT,
  ): Promise<ResponseType<LifecycleSettingsPostResponseOutput>> {
    try {
      const hasPatch = Object.values(data).some((v) => v !== undefined);
      const s = hasPatch ? await updateSettings(data) : await getSettings();
      if (hasPatch) {
        logger.info("lifecycle.settings.updated", { ...s });
      }
      return success({
        currentPaused: s.paused,
        currentMinHoursBetweenEmails: s.minHoursBetweenEmails,
        currentMaxSendsPerRun: s.maxSendsPerRun,
        currentAutoEnrollWindowDays: s.autoEnrollWindowDays,
        currentRequireUserMarketingConsent: s.requireUserMarketingConsent,
      });
    } catch (error) {
      this.logFailure(
        logger,
        "lifecycle.settings.failed",
        error instanceof Error ? error : parseError(error),
      );
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async backfill(
    data: LifecycleBackfillPostRequestOutput,
    logger: EndpointLogger,
    t: LifecycleT,
  ): Promise<ResponseType<LifecycleBackfillPostResponseOutput>> {
    try {
      const settings = await getSettings();
      const result = await runBackfill({
        dryRun: data.dryRun,
        spreadHours: data.spreadHours,
        signupOnly: true,
        now: new Date(),
        settings,
      });
      return success({
        dryRunResult: result.dryRun,
        segments: result.perJourney,
        heldSuppressed: result.held.suppressed,
        heldPaid: result.held.paid,
        heldNoConsent: result.held.noConsent,
        heldUnverified: result.held.unverified,
        heldPendingNewsletter: result.held.pendingNewsletter,
        heldInactiveAccount: result.held.inactiveAccount,
        heldNothingDue: result.held.nothingDue,
        heldMicrosoftDeliveryHold: result.held.microsoftDeliveryHold,
      });
    } catch (error) {
      this.logFailure(
        logger,
        "lifecycle.backfill.failed",
        error instanceof Error ? error : parseError(error),
      );
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /** Called when a contact unsubscribes: exits every active journey immediately. */
  static async exitOnUnsubscribe(
    email: string,
    logger: EndpointLogger,
  ): Promise<void> {
    try {
      const exited = await exitAllForEmail(
        normalizeEmail(email),
        LifecycleExitReason.UNSUBSCRIBED,
      );
      if (exited > 0) {
        logger.info("lifecycle.unsubscribe.exited", { exited });
      }
    } catch (error) {
      this.logFailure(
        logger,
        "lifecycle.unsubscribe.exit.failed",
        error instanceof Error ? error : parseError(error),
      );
    }
  }
}
