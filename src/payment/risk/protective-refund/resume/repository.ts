/**
 * Protective refund resume - Repository
 * Server-only.
 *
 * Each run first decides due unused-plan pack candidates (24 h after the
 * pack), then resends refunds the provider refused for lack of merchant
 * balance (payment marker `awaiting_balance`); a confirmed refund revokes
 * its credits and, once the whole case is refunded, the notice goes out.
 * Last, notices the mailer deferred on an earlier run are sent.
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

import { listCasesAwaitingBalance, resumeCaseAwaitingBalance } from "../engine";
import {
  type ProtectiveRefundProvider,
  protectiveRefundProvider,
} from "../providers";
import {
  maybeSendCompletedProtectiveRefund,
  sendDeferredProtectiveRefundNotices,
} from "../send-mail";
import { checkUnusedPackCandidates } from "../unused-pack-check";
import type {
  ProtectiveRefundResumeRequestOutput,
  ProtectiveRefundResumeResponseOutput,
} from "./definition";
import type { ProtectiveRefundResumeT } from "./i18n";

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
      const cases = await listCasesAwaitingBalance(data.limit);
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
        const result = await resumeCaseAwaitingBalance(owner, logger, provider);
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
