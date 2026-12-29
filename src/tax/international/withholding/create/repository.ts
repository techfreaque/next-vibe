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

import { taxWithholdingRecords } from "../../db";
import {
  WithholdingBasis,
  WithholdingDirection,
  WithholdingStatus,
} from "../../enum";
import {
  calculateWithholding,
  withholdingDueDate,
} from "../../shared/calculator";
import { intlFail, loadIntlTaxCompany } from "../../shared/company";
import { getWithholdingRules } from "../../shared/country-rules";
import { INCOME_KEYS } from "../shared/income-keys";
import { loadWithholdingRecord } from "../shared/load-record";
import { toRecordView } from "../shared/record-view";
import { reverseWithholdingRecord } from "../shared/reverse";
import type {
  WithholdingCreateRequest,
  WithholdingCreateResponse,
} from "./definition";

const toPpm = (percent: number | undefined): number | null =>
  percent === undefined ? null : Math.round(percent * 10_000);

export class WithholdingCreateRepository {
  static async create(
    data: WithholdingCreateRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<WithholdingCreateResponse>> {
    try {
      const company = await loadIntlTaxCompany(
        userId,
        data.companyId,
        CompanyMemberRole.ACCOUNTANT,
        logger,
        locale,
      );
      if (!company.success) {
        return company;
      }
      const reason = data.correctionReason;
      if (data.correctsRecordId && !reason) {
        return intlFail(
          locale,
          "errors.reasonRequired",
          ErrorResponseTypes.VALIDATION_ERROR,
        );
      }
      const original = data.correctsRecordId
        ? await loadWithholdingRecord(
            data.correctsRecordId,
            userId,
            CompanyMemberRole.ACCOUNTANT,
            logger,
            locale,
          )
        : null;
      if (original && !original.success) {
        return original;
      }
      if (original && original.data.record.companyId !== data.companyId) {
        return intlFail(
          locale,
          "errors.notFound.description",
          ErrorResponseTypes.NOT_FOUND,
        );
      }
      const suffered = data.direction === WithholdingDirection.SUFFERED;
      const certificateRef = data.certificateRef?.trim() || null;
      if (
        !suffered &&
        (data.exempt || data.treatyRatePercent !== undefined) &&
        !certificateRef
      ) {
        return intlFail(
          locale,
          "errors.certificateRequired",
          ErrorResponseTypes.VALIDATION_ERROR,
        );
      }
      if (suffered && data.manualRatePercent === undefined) {
        return intlFail(
          locale,
          "errors.manualRateRequired",
          ErrorResponseTypes.VALIDATION_ERROR,
        );
      }
      // Tax withheld from us follows the payer's country: entered by hand.
      const rules = suffered ? null : getWithholdingRules(company.data.country);
      const grossCents = Math.round(data.gross * 100);
      const calculation = calculateWithholding(rules, {
        incomeType: INCOME_KEYS[data.incomeType],
        grossCents,
        treatyRatePpm: suffered ? null : toPpm(data.treatyRatePercent),
        exempt: !suffered && data.exempt,
        nonCooperative: data.nonCooperative,
        manualRatePpm: toPpm(data.manualRatePercent),
      });
      if (!calculation.ok) {
        return calculation.reason === "TREATY_ABOVE_STATUTORY"
          ? intlFail(
              locale,
              "errors.treatyAboveStatutory",
              ErrorResponseTypes.VALIDATION_ERROR,
            )
          : intlFail(
              locale,
              rules ? "errors.noRate" : "errors.notConfigured",
              ErrorResponseTypes.VALIDATION_ERROR,
              { country: company.data.country },
            );
      }
      const paymentDate = data.paymentDate.toISOString().slice(0, 10);
      const created = await db.transaction(async (tx) => {
        if (
          data.correctsRecordId &&
          reason &&
          !(await reverseWithholdingRecord(
            tx,
            data.correctsRecordId,
            reason,
            userId,
          ))
        ) {
          return null;
        }
        const [row] = await tx
          .insert(taxWithholdingRecords)
          .values({
            companyId: data.companyId,
            direction: data.direction,
            payeeName: data.payeeName,
            counterpartyCountry: data.counterpartyCountry,
            partnerId: original?.data.record.partnerId ?? null,
            sourceDocumentId:
              data.sourceDocumentId ??
              original?.data.record.sourceDocumentId ??
              null,
            correctsRecordId: data.correctsRecordId ?? null,
            incomeType: data.incomeType,
            paymentDate,
            currency: data.currency ?? company.data.currency,
            grossCents,
            basis: WithholdingBasis[calculation.basis],
            statutoryRatePpm: calculation.statutoryRatePpm,
            appliedRatePpm: calculation.appliedRatePpm,
            withheldCents: calculation.withheldCents,
            netCents: calculation.netCents,
            certificateRef,
            dueDate:
              rules && !suffered && calculation.withheldCents > 0
                ? withholdingDueDate(rules, paymentDate)
                : null,
            status: WithholdingStatus.OPEN,
            profileId: rules?.id ?? null,
            createdByUserId: userId,
          })
          .returning();
        return row;
      });
      if (created === null) {
        return intlFail(
          locale,
          "errors.alreadyReversed",
          ErrorResponseTypes.CONFLICT,
        );
      }
      if (!created) {
        return intlFail(
          locale,
          "errors.server.description",
          ErrorResponseTypes.INTERNAL_ERROR,
        );
      }
      logger.info("Withholding record created", { recordId: created.id });
      return success({
        record: toRecordView(created),
        legalBasis: rules?.legalBasis ?? null,
      });
    } catch (error) {
      logger.error("Withholding record create failed", parseError(error));
      return intlFail(
        locale,
        "errors.server.description",
        ErrorResponseTypes.INTERNAL_ERROR,
      );
    }
  }
}
