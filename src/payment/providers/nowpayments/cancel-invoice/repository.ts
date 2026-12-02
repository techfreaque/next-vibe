import "server-only";

import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { EndpointLogger } from "next-vibe/logger/types";

import { cancelPendingNowPaymentsInvoice } from "../checkout-policy";
import type { CancelInvoiceRequest, CancelInvoiceResponse } from "./definition";
import type { CancelInvoiceT } from "./i18n";

export class CancelInvoiceRepository {
  static async cancel(
    { transactionId }: CancelInvoiceRequest,
    adminId: string,
    logger: EndpointLogger,
    t: CancelInvoiceT,
  ): Promise<ResponseType<CancelInvoiceResponse>> {
    try {
      const result = await cancelPendingNowPaymentsInvoice(
        transactionId,
        adminId,
      );
      if (!result) {
        return fail({
          message: t("unavailable"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }
      return success(result);
    } catch (error) {
      logger.error("Could not close NOWPayments invoice", {
        transactionId,
        error: parseError(error),
      });
      return fail({
        message: t("retry"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
