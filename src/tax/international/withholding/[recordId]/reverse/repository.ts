import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompanyMemberRole } from "@/companies/enum";

import { intlFail } from "../../../shared/company";
import { loadWithholdingRecord } from "../../shared/load-record";
import { toRecordView } from "../../shared/record-view";
import { reverseWithholdingRecord } from "../../shared/reverse";
import type {
  WithholdingReverseRequest,
  WithholdingReverseResponse,
  WithholdingReverseUrlParams,
} from "./definition";

export class WithholdingReverseRepository {
  static async reverse(
    data: WithholdingReverseRequest,
    urlPathParams: WithholdingReverseUrlParams,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<WithholdingReverseResponse>> {
    try {
      const found = await loadWithholdingRecord(
        urlPathParams.recordId,
        userId,
        CompanyMemberRole.ACCOUNTANT,
        logger,
        locale,
      );
      if (!found.success) {
        return found;
      }
      const reversed = await db.transaction((tx) =>
        reverseWithholdingRecord(
          tx,
          urlPathParams.recordId,
          data.reason,
          userId,
        ),
      );
      if (!reversed) {
        return intlFail(
          locale,
          "errors.alreadyReversed",
          ErrorResponseTypes.CONFLICT,
        );
      }
      logger.info("Withholding record reversed", { recordId: reversed.id });
      return success({ record: toRecordView(reversed) });
    } catch (error) {
      logger.error("Withholding reversal failed", parseError(error));
      return intlFail(
        locale,
        "errors.server.description",
        ErrorResponseTypes.INTERNAL_ERROR,
      );
    }
  }
}
