import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { EndpointLogger } from "next-vibe/logger/types";

import { scopedTranslation } from "../i18n";
import { advancePaidOrders, endUnpaidOrders } from "../shared/payment-progress";
import type { CloudRunResponse } from "./definition";

export class CloudRunRepository {
  static async run(
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<CloudRunResponse>> {
    try {
      return success({
        advanced: await advancePaidOrders(logger),
        expired: await endUnpaidOrders(),
      });
    } catch (error) {
      logger.error("Cloud payments could not be checked", parseError(error));
      return fail({
        message: scopedTranslation.scopedT(locale).t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
