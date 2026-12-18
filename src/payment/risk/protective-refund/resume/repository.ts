/**
 * Protective refund resume - Repository
 * Server-only.
 *
 * A refund the provider refused for lack of merchant balance leaves its case
 * open (payment marker `awaiting_balance`). Each run sends those refunds
 * again; a confirmed refund revokes its credits and, once the whole case is
 * refunded, the customer notice goes out.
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
import { maybeSendCompletedProtectiveRefund } from "../send-mail";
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
      const cases = await listCasesAwaitingBalance(data.limit);
      const counts = {
        waitingCount: cases.length,
        completedCount: 0,
        stillWaitingCount: 0,
        noticesSent: 0,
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
