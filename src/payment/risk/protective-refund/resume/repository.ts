/**
 * Protective refund resume - Repository
 * Server-only.
 *
 * Each run first decides due unused-plan pack candidates (24 h after the
 * pack), then carries on open cases: refunds the provider refused for lack of
 * merchant balance (payment marker `awaiting_balance`) and steps a killed
 * process left behind. A confirmed refund revokes its credits and, once the
 * whole case is refunded, the notice goes out. What a case still owes an hour
 * after it was opened is reported as an error on every run.
 * Then notices the mailer deferred on an earlier run are sent, and cases the
 * card issuer finished are closed. Last, every customer whose notice bounced,
 * was abandoned or never went out is reported as an error until an admin
 * settles it with `payment-refund-notice-settle`; nothing is sent for it here.
 */

import "server-only";

import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { EndpointLogger } from "next-vibe/logger/types";

import { listResumableCases, resumeCase } from "../engine";
import { listNoticeProblems } from "../notice/problems";
import {
  type ProtectiveRefundProvider,
  protectiveRefundProvider,
} from "../providers";
import {
  maybeSendCompletedProtectiveRefund,
  sendDeferredProtectiveRefundNotices,
} from "../send-mail";
import { completeFinishedCases, listOverdueCaseWork } from "../settlement";
import { checkUnusedPackCandidates } from "../unused-pack-check";
import type {
  ProtectiveRefundResumeRequestOutput,
  ProtectiveRefundResumeResponseOutput,
} from "./definition";
import type { ProtectiveRefundResumeT } from "./i18n";

/** A case normally finishes within its first run. */
const CASE_OVERDUE_AFTER_MS = 60 * 60 * 1000;

export class ProtectiveRefundResumeRepository {
  static async run(
    data: ProtectiveRefundResumeRequestOutput,
    logger: EndpointLogger,
    t: ProtectiveRefundResumeT,
    provider: ProtectiveRefundProvider = protectiveRefundProvider,
  ): Promise<ResponseType<ProtectiveRefundResumeResponseOutput>> {
    try {
      const packs = await checkUnusedPackCandidates(
        data.limit,
        logger,
        new Date(),
        provider,
      );
      const cases = await listResumableCases(data.limit);
      const counts = {
        packsChecked: packs.checked,
        packsRefunded: packs.refunded,
        packsDropped: packs.dropped,
        waitingCount: cases.length,
        completedCount: 0,
        stillWaitingCount: 0,
        noticesSent: packs.noticesSent,
      };
      for (const owner of cases) {
        const result = await resumeCase(owner, logger, provider);
        if (!result.success) {
          counts.stillWaitingCount += 1;
          continue;
        }
        if (!result.data.complete) {
          counts.stillWaitingCount += 1;
          continue;
        }
        counts.completedCount += 1;
        const notice = await maybeSendCompletedProtectiveRefund(
          result.data,
          logger,
        );
        if (notice === "sent") {
          counts.noticesSent += 1;
        }
      }
      counts.noticesSent += await sendDeferredProtectiveRefundNotices(
        data.limit,
        logger,
      );
      await completeFinishedCases();
      const overdue = await listOverdueCaseWork(
        new Date(Date.now() - CASE_OVERDUE_AFTER_MS),
      );
      if (overdue.length > 0) {
        logger.error("Protective refund cases still open after an hour", {
          count: overdue.length,
          items: overdue.map(
            ({ caseId, item, status }) => `${caseId} ${item} ${status}`,
          ),
        });
      }
      const problems = await listNoticeProblems();
      if (problems.length > 0) {
        logger.error("Protective refund customers without a working notice", {
          count: problems.length,
          cases: problems.map(({ caseId, reason }) => `${caseId} ${reason}`),
        });
      }
      return success(counts);
    } catch (error) {
      logger.error("Protective refund resume failed", parseError(error));
      return fail({
        message: t("post.errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
