import "server-only";

import { and, eq } from "drizzle-orm";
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

import { taxWithholdingRecords } from "../../../db";
import { WithholdingDirection, WithholdingStatus } from "../../../enum";
import { intlFail } from "../../../shared/company";
import { loadWithholdingRecord } from "../../shared/load-record";
import { toRecordView } from "../../shared/record-view";
import type {
  WithholdingRemitRequest,
  WithholdingRemitResponse,
  WithholdingRemitUrlParams,
} from "./definition";

export class WithholdingRemitRepository {
  static async remit(
    data: WithholdingRemitRequest,
    urlPathParams: WithholdingRemitUrlParams,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<WithholdingRemitResponse>> {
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
      const { record } = found.data;
      const [updated] = await db
        .update(taxWithholdingRecords)
        .set({
          status:
            record.direction === WithholdingDirection.SUFFERED
              ? WithholdingStatus.CREDITED
              : WithholdingStatus.REMITTED,
          settledOn: data.settledOn.toISOString().slice(0, 10),
          settlementRef: data.settlementRef,
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(taxWithholdingRecords.id, record.id),
            eq(taxWithholdingRecords.status, WithholdingStatus.OPEN),
          ),
        )
        .returning();
      if (!updated) {
        return intlFail(
          locale,
          "errors.alreadySettled",
          ErrorResponseTypes.CONFLICT,
        );
      }
      logger.info("Withholding record settled", { recordId: updated.id });
      return success({ record: toRecordView(updated) });
    } catch (error) {
      logger.error("Withholding settle failed", parseError(error));
      return intlFail(
        locale,
        "errors.server.description",
        ErrorResponseTypes.INTERNAL_ERROR,
      );
    }
  }
}
