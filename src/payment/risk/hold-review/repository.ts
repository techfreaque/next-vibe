import "server-only";

import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { EndpointLogger } from "next-vibe/logger/types";

import type {
  WhopPaymentRulesRequest,
  WhopPaymentRulesResponse,
} from "./definition";
import type { PaymentHoldReviewT } from "./i18n";
import { planWhopPaymentRules } from "./whop-rules";

export class WhopPaymentRulesRepository {
  static async run(
    { apply, preAuthorizationOnly, cardReviewOnly }: WhopPaymentRulesRequest,
    logger: EndpointLogger,
    t: PaymentHoldReviewT,
  ): Promise<ResponseType<WhopPaymentRulesResponse>> {
    if (preAuthorizationOnly && cardReviewOnly) {
      return fail({
        message: t("errors.validation"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    try {
      const result = await planWhopPaymentRules(
        apply,
        logger,
        preAuthorizationOnly,
        cardReviewOnly,
      );
      if (!result.ok) {
        logger.error("Whop payment rules could not be checked", {
          error: result.message.slice(0, 300),
        });
        return fail({
          message: t("errors.server"),
          errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
        });
      }
      return success(result.plan);
    } catch (error) {
      logger.error("Whop payment rules failed", { error: parseError(error) });
      return fail({
        message: t("errors.server"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
